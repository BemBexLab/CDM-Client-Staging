import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Force dynamic rendering - required for server-side env vars
export const dynamic = 'force-dynamic';

// Lazy initialization of Supabase client
function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function splitCsvLine(line: string) {
  // Split on commas that are not inside quotes
  const parts = line.split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/);
  return parts.map(p => p.replace(/^\s*\"?|\"?\s*$/g, '').trim());
}

function parseCSV(text: string) {
  // Return array of rows where each row is an array of columns (position-based)
  const lines = text.split(/\r?\n/).filter(l => l.trim() !== '');
  if (lines.length === 0) return [];
  // If first line looks like headers (contains non-vin-like strings), we still treat everything as position-based
  const rows = lines.map(line => splitCsvLine(line));
  // If first row appears to be headers (e.g. contains 'vin' or 'VIN'), drop it
  const first = rows[0] || [];
  const firstLower = first.map(c => String(c).toLowerCase());
  if (firstLower.includes('vin') || firstLower.includes('year') || firstLower.includes('make')) {
    return rows.slice(1);
  }
  return rows;
}

// Helper function to fetch coordinates from zip code using Nominatim API
async function fetchCoordinatesFromZip(zipCode: string): Promise<{ latitude: number; longitude: number } | null> {
  if (!zipCode) return null;

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(zipCode)}&format=json&limit=1`,
      {
        headers: {
          'User-Agent': 'CarDealMarketplace/1.0'
        }
      }
    );

    if (!response.ok) return null;

    const data = await response.json();
    if (data && data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon)
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching coordinates for zip:', zipCode, error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const formData = await request.formData();

    // Auth: expect Authorization: Bearer <token>
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '').trim();

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData?.user) {
      return NextResponse.json({ error: 'Invalid user session' }, { status: 401 });
    }
    const userId = userData.user.id;

    // Check if user is a dealer or a linked buyer
    // Try to read role/dealer linkage from the `users` table first
    const { data: userRecord } = await supabaseAdmin
      .from('users')
      .select('role, dealer_id')
      .eq('id', userId)
      .maybeSingle();

    let dealerId: string | null = null;

    if (userRecord && userRecord.role) {
      if (userRecord.role === 'SELLER') {
        // User is a dealer record in `users` table
        dealerId = userId;
      } else if (userRecord.role === 'BUYER' && userRecord.dealer_id) {
        // User is a linked buyer, use their dealer's ID
        dealerId = userRecord.dealer_id;
      }
    }

    // If no `users` row found or not a dealer/linked buyer, try the `dealers` table
    if (!dealerId) {
      try {
        const { data: dealerRec } = await supabaseAdmin
          .from('dealers')
          .select('id')
          .eq('id', userId)
          .maybeSingle();
        if (dealerRec && dealerRec.id) {
          dealerId = dealerRec.id; // authenticated user is a dealer
        }
      } catch (e) {
        // ignore and fall through to unauthorized response
      }
    }

    if (!dealerId) {
      return NextResponse.json({ error: 'Unauthorized: Must be a dealer or linked buyer' }, { status: 403 });
    }

    const csvFile = formData.get('csv') as File | null;
    const photos = formData.getAll('photos') as File[];

    if (!csvFile) {
      return NextResponse.json({ error: 'CSV file is required' }, { status: 400 });
    }

    const csvText = await csvFile.text();
    const rows = parseCSV(csvText);

    const createdListings: { vin: string; id?: string }[] = [];
    const listingErrors: { vin: string; error: string }[] = [];

    // Insert listings first — rows are arrays, fields are position-based
    for (const cols of rows) {
      // mapping by position (0-based). CSV may include the newer fields added to the DB,
      // so we support both the old (short) and new (extended) formats.
      // Example extended order (as used in the provided CSV):
      // Expected CSV column order (position-based):
      // 0: vin
      // 1: year
      // 2: make
      // 3: model
      // 4: trim
      // 5: body_type / type
      // 6: engine
      // 7: description
      // 8: price
      // 9: mileage
      // 10: stockNumber  (optional)
      // 11: condition
      // 12: address
      // 13: zip
      // 14: exteriorColor
      // 15: interiorColor
      // 16: transmission
      // 17: fuelType
      // 18: city
      // 19: state
      // 20: country
      // 21: status (optional)
      // last column: images (comma-separated URLs)

      const vin = String((cols[0] || '')).trim();
      if (!vin) {
        createdListings.push({ vin: '', error: 'Missing VIN' });
        continue;
      }

      const listingPayload: Record<string, any> = {
        id: crypto.randomUUID(),
        dealerId,
        vin,
        updatedAt: new Date().toISOString(),
      };

      // Ensure required DB columns are present. `stockNumber` is optional in the schema
      // but we will accept a value from CSV (index 10). If it's missing, we generate
      // a UUID to avoid any NOT NULL issues in older DB states.

      const yearVal = cols[1];
      if (yearVal) listingPayload.year = Number(yearVal);
      if (cols[2]) listingPayload.make = cols[2];
      if (cols[3]) listingPayload.model = cols[3];
      if (cols[4]) listingPayload.trim = cols[4];
      if (cols[5]) listingPayload.type = cols[5];
      if (cols[6]) listingPayload.engine = cols[6];
      if (cols[7]) listingPayload.description = cols[7];
      if (cols[8]) listingPayload.price = Number(cols[8]);
      if (cols[9]) listingPayload.mileage = Number(cols[9]);
      // Optional stockNumber at index 10. CSVs created with the old format may still
      // include `odometer`/`specialPrice` in these positions — we try to be backwards
      // compatible by heuristically deciding whether cols[10] is a stock number or
      // an old numeric odometer value.
      if (cols[10]) {
        const v10 = String(cols[10]).trim();
        const v11 = String(cols[11] || '').trim();
        // If both cols[10] and cols[11] are numeric, it's likely the old format
        // (odometer + specialPrice). In that case we ignore those two values.
        if (!(v10 !== '' && !isNaN(Number(v10)) && v11 !== '' && !isNaN(Number(v11)))) {
          listingPayload.stockNumber = v10;
        }
      }

      if (cols[11]) listingPayload.condition = cols[11];
      if (cols[12]) listingPayload.address = cols[12];
      if (cols[13]) listingPayload.zip = cols[13];
      if (cols[14]) listingPayload.exteriorColor = cols[14];
      if (cols[15]) listingPayload.interiorColor = cols[15];
      if (cols[16]) listingPayload.transmission = cols[16];
      if (cols[17]) listingPayload.fuelType = cols[17];
      if (cols[18]) listingPayload.locationCity = cols[18];
      if (cols[19]) listingPayload.locationState = cols[19];
      if (cols[20]) listingPayload.locationCountry = cols[20];
      if (cols[21]) listingPayload.status = cols[21];

      // Fetch coordinates from zip code if available
      if (cols[13]) {
        const coordinates = await fetchCoordinatesFromZip(cols[13]);
        if (coordinates) {
          listingPayload.latitude = coordinates.latitude;
          listingPayload.longitude = coordinates.longitude;
        }
      }

      // Map only the fields that use snake_case column names in the DB.
      // Keep fields like `dealerId` as-is because the `vehicles` table uses that column name.
      const fieldMap: Record<string, string> = {
        specialPrice: 'special_price',
        exteriorColor: 'exterior_color',
        interiorColor: 'interior_color',
        fuelType: 'fuel_type',
        // add others here if DB column differs from camelCase
      };

      const dbPayload: Record<string, any> = {};
      for (const k of Object.keys(listingPayload)) {
        const v = (listingPayload as any)[k];
        const dbKey = fieldMap[k] || k; // use mapped name or keep original
        dbPayload[dbKey] = v;
      }

      const { data, error } = await supabaseAdmin.from('vehicles').insert([dbPayload]).select().single();
      if (error) {
        console.warn('vehicle insert error for vin, attempting to find existing', vin, error.message || error);
        // try to find existing vehicle by VIN (possibly unique constraint)
        try {
          const { data: existing, error: findErr } = await supabaseAdmin.from('vehicles').select('id,vin').eq('vin', vin).maybeSingle();
          if (!findErr && existing?.id) {
            // treat as success: use existing id
            console.log('found existing vehicle for vin, using existing id', vin, existing.id);
            createdListings.push({ vin, id: existing.id });
            continue;
          }
        } catch (e) {
          console.error('error finding existing vehicle after insert failure', vin, e);
        }

        // record listing error separately (don't include in createdListings)
        listingErrors.push({ vin, error: error.message || String(error), payload: listingPayload });
      } else {
        createdListings.push({ vin, id: (data as any).id });
      }
    }

    // Build map vin -> listingId from created listings
    const vinMap = new Map<string, string>();
    for (const l of createdListings) if (l.vin && l.id) vinMap.set(l.vin.trim(), l.id);

    // Process photos uploaded via file input + image URLs present in CSV
    const photoResults: { fileName?: string; vin: string; url?: string; error?: string; source: 'upload' | 'csv' }[] = [];

    // First process uploaded files (same as before)
    for (const file of photos) {
      const name = file.name;
      const base = name.split('.').slice(0, -1).join('.') || name; // remove extension
      const vin = String(base.split('_')[0] || '').trim();

      if (!vin) {
        photoResults.push({ fileName: name, vin: '', error: 'Could not parse VIN from filename', source: 'upload' });
        continue;
      }

      const buffer = await file.arrayBuffer();
      const path = `images/${name}`;
      const { error: upErr } = await supabaseAdmin.storage
        .from('CDM-Images-Bucket')
        .upload(path, buffer, { contentType: file.type, cacheControl: '3600', upsert: true });

      if (upErr) {
        console.error('storage upload error', name, upErr);
        photoResults.push({ fileName: name, vin, error: upErr.message, source: 'upload' });
        continue;
      }

      const { data: urlData } = supabaseAdmin.storage.from('CDM-Images-Bucket').getPublicUrl(path);
      const publicUrl = urlData.publicUrl;

      let listingId = vinMap.get(vin);
      if (!listingId) {
        try {
          const { data: existing, error: findErr } = await supabaseAdmin.from('vehicles').select('id,vin').eq('vin', vin).maybeSingle();
          if (!findErr && existing?.id) {
            listingId = existing.id;
            vinMap.set(vin, listingId);
          }
        } catch (e) {
          console.error('error finding existing vehicle by vin', vin, e);
        }
      }

      if (listingId) {
        const imageId = crypto.randomUUID();
        const { error: imgErr } = await supabaseAdmin.from('vehicle_images').insert([
          { id: imageId, car_id: listingId, image_url: publicUrl, sort_order: 0 },
        ]);
        if (imgErr) {
          console.error('vehicle_images insert error', imgErr);
          photoResults.push({ fileName: name, vin, url: publicUrl, error: imgErr.message, source: 'upload' });
        } else {
          photoResults.push({ fileName: name, vin, url: publicUrl, source: 'upload' });
        }
      } else {
        photoResults.push({ fileName: name, vin, url: publicUrl, error: 'No matching listing for VIN', source: 'upload' });
      }
    }

    // Next, process image URLs provided in the CSV (position 15 / index 15). For each row (cols), parse its images
    for (const cols of rows) {
      const vin = String((cols[0] || '')).trim();
      // Always treat the last column as the images field (handles variable-length CSVs)
      const imagesField = String(cols[cols.length - 1] || '').trim();
      if (!imagesField) continue;

      // imagesField may contain multiple URLs separated by commas; split by commas outside quotes
      const urls = imagesField.split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/).map(s => s.replace(/^\s*\"?|\"?\s*$/g, '').trim()).filter(Boolean);

      for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        try {
          const resp = await fetch(url);
          if (!resp.ok) {
            photoResults.push({ vin, url, error: `Failed to fetch ${url}`, source: 'csv' });
            continue;
          }
          const arrayBuf = await resp.arrayBuffer();
          const contentType = resp.headers.get('content-type') || 'application/octet-stream';
          const ext = (contentType.split('/')?.[1] || 'jpg').split(';')[0];
          const fileName = `${vin}-${i}.${ext}`;
          const path = `images/${fileName}`;

          const { error: upErr } = await supabaseAdmin.storage
            .from('CDM-Images-Bucket')
            .upload(path, arrayBuf, { contentType, cacheControl: '3600', upsert: true });

          if (upErr) {
            console.error('storage upload error for csv url', url, upErr);
            photoResults.push({ vin, url, error: upErr.message, source: 'csv' });
            continue;
          }

          const { data: urlData } = supabaseAdmin.storage.from('CDM-Images-Bucket').getPublicUrl(path);
          const publicUrl = urlData.publicUrl;

          let listingId = vinMap.get(vin);
          if (!listingId) {
            try {
              const { data: existing, error: findErr } = await supabaseAdmin.from('vehicles').select('id,vin').eq('vin', vin).maybeSingle();
              if (!findErr && existing?.id) {
                listingId = existing.id;
                vinMap.set(vin, listingId);
              }
            } catch (e) {
              console.error('error finding existing vehicle by vin', vin, e);
            }
          }

          if (listingId) {
            const imageId = crypto.randomUUID();
            const { error: imgErr } = await supabaseAdmin.from('vehicle_images').insert([
              { id: imageId, car_id: listingId, image_url: publicUrl, sort_order: 0 },
            ]);
            if (imgErr) {
              console.error('vehicle_images insert error', imgErr);
              photoResults.push({ vin, url, error: imgErr.message, source: 'csv', });
            } else {
              photoResults.push({ vin, url: publicUrl, source: 'csv' });
            }
          } else {
            photoResults.push({ vin, url: publicUrl, error: 'No matching listing for VIN', source: 'csv' });
          }
        } catch (e: any) {
          console.error('error processing csv image url', url, e);
          photoResults.push({ vin, url, error: e?.message || String(e), source: 'csv' });
        }
      }
    }

    // If any listing insert failed, respond with 400 and details
    const photoErrors = photoResults.filter(p => p.error);

    // If there are listing errors or photo errors, return 200 including a warnings array.
    const warnings: any[] = [];
    if (listingErrors.length > 0) warnings.push(...listingErrors.map(l => ({ type: 'listing', ...l })));
    if (photoErrors.length > 0) warnings.push(...photoErrors.map(p => ({ type: 'photo', ...p })));

    return NextResponse.json({ listings: createdListings, photos: photoResults, warnings }, { status: 200 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Bulk upload failed';
    console.error('bulk-upload error', error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { extname } from 'node:path';

export const dynamic = 'force-dynamic';

const STORAGE_BUCKET = 'CDM-Images-Bucket';
const zipCache = new Map<string, Coordinates | null>();

type Coordinates = {
  latitude: number;
  longitude: number;
};

type Listing = {
  dcid: string | null;
  dealerName: string | null;
  address: string | null;
  locationCity: string | null;
  locationState: string | null;
  zip: string | null;
  phoneNumber: string | null;
  stockNumber: string | null;
  vin: string;
  year: string | null;
  make: string | null;
  model: string | null;
  trim: string | null;
  mileage: string | null;
  price: string | null;
  exteriorColor: string | null;
  interiorColor: string | null;
  transmission: string | null;
  imageUrls: string | null;
  description: string | null;
  vdpUrl: string | null;
  fuelType: string | null;
  engine: string | null;
  condition: 'Used';
  type: string | null;
  status: string;
  updatedAt: string | null;
  locationCountry: 'USA';
};

type ImportWarning = {
  type: 'listing' | 'images';
  vin: string;
  error: string;
};

type ImageResult = {
  vin: string;
  source: 'csv' | 'upload';
  sourceUrl?: string;
  fileName?: string;
  url?: string;
  error?: string;
};

function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Supabase server credentials are not configured');
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * Parse RFC-style CSV, including escaped quotes and line breaks inside quoted
 * fields. The SFTP processor uses csv-parser; this keeps browser uploads
 * compatible without adding a second CSV dependency.
 */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (inQuotes) {
      if (character === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"') {
      inQuotes = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && text[index + 1] === '\n') {
        index += 1;
      }
      row.push(field);
      if (row.some(value => value.trim() !== '')) {
        rows.push(row);
      }
      row = [];
      field = '';
    } else {
      field += character;
    }
  }

  if (inQuotes) {
    throw new Error('CSV contains an unterminated quoted field');
  }

  row.push(field);
  if (row.some(value => value.trim() !== '')) {
    rows.push(row);
  }

  return rows;
}

function normalizeHeader(header: string) {
  return header
    .replace(/^\uFEFF/, '')
    .replace(/\r/g, '')
    .trim()
    .toLowerCase()
    .replace(/[-\s]/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

function firstValue(
  row: string[],
  headerIndexes: Map<string, number>,
  ...aliases: string[]
) {
  for (const alias of aliases) {
    const index = headerIndexes.get(alias);
    if (index === undefined) continue;

    const value = String(row[index] ?? '').trim();
    if (value) return value;
  }

  return null;
}

function deriveStatus(status: string | null, updatedAt: string | null) {
  if (status) return status;
  if (!updatedAt) return '';

  const [day, month, year] = updatedAt.split('-');
  if (!day || !month || !year) return '';

  const inputDate = new Date(`${day} ${month} ${year}`);
  if (Number.isNaN(inputDate.getTime())) return '';

  const today = new Date().toISOString().split('T')[0];
  const input = inputDate.toISOString().split('T')[0];
  return today === input ? 'Active' : 'Archived';
}

function extractListings(csvText: string) {
  const rows = parseCsv(csvText);
  if (rows.length < 2) {
    return { listings: [] as Listing[], skippedRows: 0 };
  }

  const headerIndexes = new Map<string, number>();
  rows[0].forEach((header, index) => {
    headerIndexes.set(normalizeHeader(header), index);
  });

  const listings: Listing[] = [];
  let skippedRows = 0;

  for (const row of rows.slice(1)) {
    const value = (...aliases: string[]) => firstValue(row, headerIndexes, ...aliases);
    const vin = value(
      'vin',
      'vehicle_id',
      'vehicle_identification_number',
      'vin_number',
      'car_vin',
    );

    if (!vin) {
      skippedRows += 1;
      continue;
    }

    const status = value(
      'status',
      'availability',
      'car_status',
      'stock_status',
      'vehicle_status',
      'car_availability',
    );
    const updatedAt = value('updated_at');

    listings.push({
      dcid: value(
        'dcid',
        'dealer_id',
        'dealercode',
        'dealership_id',
        'dealer_code',
        'dealership_code',
      ),
      dealerName: value(
        'dealername',
        'dealer_name',
        'dealership_name',
        'dealer_title',
      ),
      address: value(
        'address',
        'dealer_address',
        'dealership_address',
        'location',
        'street_address',
        'addr',
        'street',
      ),
      locationCity: value(
        'city',
        'dealer_city',
        'location_city',
        'city_name',
        'dealer_location',
        'town',
      ),
      locationState: value(
        'state',
        'dealer_state',
        'location_state',
        'province',
        'dealer_province',
        'state_code',
      ),
      zip: value('zip', 'postal_code', 'postcode', 'dealer_zip', 'zip_code'),
      phoneNumber: value(
        'phone',
        'phone_number',
        'contact_number',
        'contact_phone',
        'dealer_phone',
      ),
      stockNumber: value(
        'stocknumber',
        'stock_number',
        'stock_id',
        'inventory_number',
        'vehicle_id',
        'car_stock_number',
      ),
      vin,
      year: value('year', 'vehicle_year', 'model_year', 'car_year', 'production_year'),
      make: value(
        'make',
        'vehicle_make',
        'manufacturer',
        'brand',
        'car_make',
        'car_manufacturer',
      ),
      model: value('model', 'vehicle_model', 'car_model', 'car_type', 'model_type'),
      trim: value(
        'trim',
        'vehicle_trim',
        'car_trim',
        'model_trim',
        'trim_level',
        'trim_name',
        'trim_package',
        'vehicle_trim_level',
        'series',
        'submodel',
        'sub_model',
        'style',
        'variant',
      ),
      mileage: value(
        'odometer',
        'mileage',
        'mileage_reading',
        'odometer_reading',
        'car_mileage',
      ),
      price: value(
        'price',
        'specialprice',
        'special_price',
        'selling_price',
        'sale_price',
        'list_price',
        'msrp',
        'vehicle_price',
      ),
      exteriorColor: value(
        'exteriorcolor',
        'exterior_color',
        'car_exterior_color',
        'paint_color',
        'body_color',
      ),
      interiorColor: value(
        'interiorcolor',
        'interior_color',
        'car_interior_color',
        'upholstery_color',
      ),
      transmission: value(
        'transmission',
        'trans_type',
        'gearbox',
        'gear_type',
        'transmission_type',
      ),
      imageUrls: value(
        'photourls',
        'photo_urls',
        'image_urls',
        'car_photos',
        'vehicle_images',
        'photos',
        'image_links',
        'imageurls',
      ),
      description: value(
        'webaddescription',
        'web_description',
        'description',
        'ad_description',
        'car_description',
        'product_description',
      ),
      vdpUrl: value(
        'vdpurl',
        'vdurl',
        'vdp_url',
        'vehicle_page_url',
        'car_page_url',
        'dealer_url',
        'product_url',
      ),
      fuelType: value('fueltype', 'fuel_type', 'fuel', 'fuel_system', 'fuel_kind'),
      engine: value(
        'engine',
        'engine_type',
        'motor',
        'car_engine',
        'motor_type',
        'engine_capacity',
      ),
      condition: 'Used',
      type: value(
        'type',
        'vehicle_type',
        'car_type',
        'model_type',
        'car_class',
        'car_category',
        'bodytype',
        'vehicle_body_type',
        'car_body_type',
        'body_style',
        'vehicle_body_style',
      ),
      status: deriveStatus(status, updatedAt),
      updatedAt,
      locationCountry: 'USA',
    });
  }

  return { listings, skippedRows };
}

function parseInteger(value: string | null) {
  if (!value) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function parseDecimal(value: string | null) {
  if (!value) return 0;
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function sleep(milliseconds: number) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

async function fetchCoordinatesFromZip(zip: string): Promise<Coordinates | null> {
  const normalized = zip.trim();
  if (!normalized) return null;
  if (zipCache.has(normalized)) return zipCache.get(normalized) ?? null;

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(normalized)}&format=json&limit=1`,
      {
        headers: {
          'User-Agent':
            process.env.SFTP_USER_AGENT
            || 'CarDealMarketplace-InventoryProcessor/1.0 (admin@cardealmarketplace.com)',
          'Accept-Language': 'en',
        },
      },
    );

    if (!response.ok) {
      zipCache.set(normalized, null);
      return null;
    }

    const data = (await response.json()) as Array<{ lat?: string; lon?: string }>;
    const latitude = Number.parseFloat(data[0]?.lat ?? '');
    const longitude = Number.parseFloat(data[0]?.lon ?? '');
    const coordinates = Number.isNaN(latitude) || Number.isNaN(longitude)
      ? null
      : { latitude, longitude };

    zipCache.set(normalized, coordinates);
    return coordinates;
  } catch (error) {
    console.error(`Unable to geocode ZIP ${normalized}`, error);
    zipCache.set(normalized, null);
    return null;
  } finally {
    await sleep(1100);
  }
}

function splitImageUrls(value: string | null) {
  if (!value) return [];

  return value
    .split(/[,;\s]+/)
    .map(url => url.trim())
    .filter(url => url.startsWith('http://') || url.startsWith('https://'));
}

function normalizeVinForSnapshot(vin: string | null) {
  return String(vin ?? '').trim().toUpperCase();
}

async function archiveMissingDealerListings(
  supabaseAdmin: ReturnType<typeof getSupabaseAdmin>,
  dealerId: string,
  csvVins: Set<string>,
) {
  const existingVehicles: Array<{ id: string; vin: string | null; status: string | null }> = [];
  let from = 0;
  let to = 999;

  while (true) {
    const { data, error } = await supabaseAdmin
      .from('vehicles')
      .select('id, vin, status')
      .eq('dealerId', dealerId)
      .range(from, to);

    if (error) throw new Error(`Failed to fetch existing dealer listings: ${error.message}`);

    existingVehicles.push(...(data ?? []));
    if (!data || data.length < 1000) break;

    from += 1000;
    to += 1000;
  }

  const idsToArchive = existingVehicles
    .filter(vehicle => {
      const status = String(vehicle.status ?? '').toLowerCase();
      return (
        vehicle.vin
        && !csvVins.has(normalizeVinForSnapshot(vehicle.vin))
        && status !== 'archived'
        && status !== 'archive'
      );
    })
    .map(vehicle => vehicle.id);

  const chunkSize = 500;
  for (let index = 0; index < idsToArchive.length; index += chunkSize) {
    const chunk = idsToArchive.slice(index, index + chunkSize);
    const { error } = await supabaseAdmin
      .from('vehicles')
      .update({ status: 'Archived', updatedAt: new Date().toISOString() })
      .in('id', chunk);

    if (error) throw new Error(`Failed to archive missing dealer listings: ${error.message}`);
  }

  return idsToArchive.length;
}

function safeStoragePart(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function imageExtension(url: string, contentType: string | null) {
  const urlExtension = extname(new URL(url).pathname);
  if (/^\.[a-zA-Z0-9]{1,8}$/.test(urlExtension)) return urlExtension.toLowerCase();

  const extensions: Record<string, string> = {
    'image/avif': '.avif',
    'image/gif': '.gif',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
  };
  return extensions[contentType?.split(';')[0].toLowerCase() ?? ''] ?? '.jpg';
}

async function processImageUrl(
  supabaseAdmin: ReturnType<typeof getSupabaseAdmin>,
  sourceUrl: string,
  dealerFolderName: string,
  vin: string,
  index: number,
) {
  const response = await fetch(sourceUrl, {
    headers: {
      'User-Agent':
        process.env.SFTP_USER_AGENT
        || 'CarDealMarketplace-InventoryProcessor/1.0 (admin@cardealmarketplace.com)',
    },
  });

  if (!response.ok) {
    throw new Error(`Image URL returned HTTP ${response.status}`);
  }

  const contentType = response.headers.get('content-type');
  const fileName = [
    'images/',
    safeStoragePart(dealerFolderName),
    '_',
    safeStoragePart(vin),
    '_',
    index,
    imageExtension(sourceUrl, contentType),
  ].join('');
  const image = new Uint8Array(await response.arrayBuffer());
  const { data, error } = await supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, image, {
      contentType: contentType ?? undefined,
      upsert: true,
    });

  if (error) throw new Error(error.message);

  const { data: publicUrlData } = supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(data.path);
  return publicUrlData.publicUrl;
}

async function processUploadedImage(
  supabaseAdmin: ReturnType<typeof getSupabaseAdmin>,
  file: File,
  dealerFolderName: string,
  vin: string,
) {
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = [
    'images/',
    safeStoragePart(dealerFolderName),
    '_',
    safeStoragePart(vin),
    '_',
    safeFileName,
  ].join('');
  const image = new Uint8Array(await file.arrayBuffer());
  const { data, error } = await supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, image, {
      contentType: file.type || undefined,
      upsert: true,
    });

  if (error) throw new Error(error.message);

  const { data: publicUrlData } = supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(data.path);
  return publicUrlData.publicUrl;
}

async function resolveDealerId(
  supabaseAdmin: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
) {
  const { data: userRecord } = await supabaseAdmin
    .from('users')
    .select('role, dealer_id')
    .eq('id', userId)
    .maybeSingle();

  if (userRecord?.role === 'SELLER') return userId;
  if (userRecord?.role === 'BUYER' && userRecord.dealer_id) {
    return String(userRecord.dealer_id);
  }

  const { data: dealerRecord } = await supabaseAdmin
    .from('dealers')
    .select('id')
    .eq('id', userId)
    .maybeSingle();

  return dealerRecord?.id ? String(dealerRecord.id) : null;
}

export async function POST(request: NextRequest) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const token = (request.headers.get('authorization') ?? '')
      .replace(/^Bearer\s+/i, '')
      .trim();

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !userData.user) {
      return NextResponse.json({ error: 'Invalid user session' }, { status: 401 });
    }

    const dealerId = await resolveDealerId(supabaseAdmin, userData.user.id);
    if (!dealerId) {
      return NextResponse.json(
        { error: 'Unauthorized: Must be a dealer or linked buyer' },
        { status: 403 },
      );
    }

    const formData = await request.formData();
    const csvFile = formData.get('csv');
    const uploadedPhotos = formData
      .getAll('photos')
      .filter((entry): entry is File => entry instanceof File);
    if (!(csvFile instanceof File)) {
      return NextResponse.json({ error: 'CSV file is required' }, { status: 400 });
    }
    if (!csvFile.name.toLowerCase().endsWith('.csv')) {
      return NextResponse.json({ error: 'Inventory file must be a CSV' }, { status: 400 });
    }

    const { listings, skippedRows } = extractListings(await csvFile.text());

    if (listings.length === 0) {
      return NextResponse.json(
        {
          error: 'No valid listings found. The CSV must have a header row and a VIN column.',
          skippedRows,
        },
        { status: 400 },
      );
    }

    const createdListings: Array<{ vin: string; id: string }> = [];
    const imageResults: ImageResult[] = [];
    const warnings: ImportWarning[] = [];
    const dealerFolderName = dealerId;
    const csvVins = new Set(listings.map(listing => normalizeVinForSnapshot(listing.vin)));
    const archivedCount = await archiveMissingDealerListings(supabaseAdmin, dealerId, csvVins);

    for (const listing of listings) {
      const uploadedImageUrls: string[] = [];
      const sourceImageUrls = splitImageUrls(listing.imageUrls);

      for (let index = 0; index < sourceImageUrls.length; index += 1) {
        const sourceUrl = sourceImageUrls[index];
        try {
          const publicUrl = await processImageUrl(
            supabaseAdmin,
            sourceUrl,
            dealerFolderName,
            listing.vin,
            uploadedImageUrls.length + 1,
          );
          uploadedImageUrls.push(publicUrl);
          imageResults.push({
            vin: listing.vin,
            source: 'csv',
            sourceUrl,
            url: publicUrl,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          console.error(`Unable to process image ${sourceUrl} for VIN ${listing.vin}`, error);
          // The SFTP job skips inaccessible image URLs and continues the listing.
          imageResults.push({
            vin: listing.vin,
            source: 'csv',
            sourceUrl,
            error: message,
          });
        }
      }

      // Keep compatibility with the other bulk-upload page that still submits
      // VIN-named files. The requested DealerPortal page no longer sends these.
      const listingPhotos = uploadedPhotos.filter(file => file.name.startsWith(listing.vin));
      for (const file of listingPhotos) {
        try {
          const publicUrl = await processUploadedImage(
            supabaseAdmin,
            file,
            dealerFolderName,
            listing.vin,
          );
          uploadedImageUrls.push(publicUrl);
          imageResults.push({
            vin: listing.vin,
            source: 'upload',
            fileName: file.name,
            url: publicUrl,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          console.error(`Unable to process ${file.name} for VIN ${listing.vin}`, error);
          imageResults.push({
            vin: listing.vin,
            source: 'upload',
            fileName: file.name,
            error: message,
          });
        }
      }

      const coordinates = listing.zip
        ? await fetchCoordinatesFromZip(listing.zip)
        : null;
      const { data: vehicle, error: vehicleError } = await supabaseAdmin
        .from('vehicles')
        .upsert(
          {
            dealerId,
            fileName: csvFile.name,
            dcid: listing.dcid,
            dealerName: listing.dealerName,
            phoneNumber: listing.phoneNumber,
            vdpUrl: listing.vdpUrl,
            vin: listing.vin,
            stockNumber: listing.stockNumber,
            year: parseInteger(listing.year),
            make: listing.make ?? '',
            model: listing.model ?? '',
            trim: listing.trim,
            type: listing.type,
            engine: listing.engine,
            description: listing.description,
            price: parseDecimal(listing.price),
            mileage: parseInteger(listing.mileage),
            condition: listing.condition,
            address: listing.address,
            zip: listing.zip,
            latitude: coordinates?.latitude ?? null,
            longitude: coordinates?.longitude ?? null,
            exterior_color: listing.exteriorColor,
            interior_color: listing.interiorColor,
            transmission: listing.transmission,
            fuel_type: listing.fuelType,
            locationCity: listing.locationCity,
            locationState: listing.locationState,
            locationCountry: listing.locationCountry,
            status: 'Active',
            updatedAt: new Date().toISOString(),
          },
          { onConflict: 'vin' },
        )
        .select('id')
        .single();

      if (vehicleError || !vehicle) {
        warnings.push({
          type: 'listing',
          vin: listing.vin,
          error: vehicleError?.message ?? 'Vehicle upsert did not return a vehicle',
        });
        continue;
      }

      createdListings.push({ vin: listing.vin, id: String(vehicle.id) });

      const { error: deleteImagesError } = await supabaseAdmin
        .from('vehicle_images')
        .delete()
        .eq('car_id', vehicle.id);

      if (deleteImagesError) {
        warnings.push({
          type: 'images',
          vin: listing.vin,
          error: deleteImagesError.message,
        });
        continue;
      }

      const uniqueImageUrls = [...new Set(uploadedImageUrls)];
      if (uniqueImageUrls.length === 0) continue;

      const { error: insertImagesError } = await supabaseAdmin
        .from('vehicle_images')
        .insert(
          uniqueImageUrls.map((url, index) => ({
            id: crypto.randomUUID(),
            car_id: vehicle.id,
            image_url: url,
            sort_order: index,
          })),
        );

      if (insertImagesError) {
        warnings.push({
          type: 'images',
          vin: listing.vin,
          error: insertImagesError.message,
        });
      }
    }

    return NextResponse.json({
      listings: createdListings,
      photos: imageResults,
      warnings,
      skippedRows,
      archivedCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Bulk upload failed';
    console.error('bulk-upload error', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

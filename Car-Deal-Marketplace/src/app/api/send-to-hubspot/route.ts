import { NextResponse } from 'next/server';

const HUBSPOT_API_URL = 'https://api.hubapi.com/crm/v3/objects/contacts';

export async function POST(req: Request) {
    try {
        const HUBSPOT_ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

        console.log('[HubSpot] ========== HubSpot API Request Start ==========');
        console.log('[HubSpot] Token present:', !!HUBSPOT_ACCESS_TOKEN);
        console.log('[HubSpot] Token length:', HUBSPOT_ACCESS_TOKEN?.length || 0);
        console.log('[HubSpot] Token starts with:', HUBSPOT_ACCESS_TOKEN?.substring(0, 10) + '...' || 'NONE');

        if (!HUBSPOT_ACCESS_TOKEN) {
            console.error('[HubSpot] ❌ Access token NOT found in environment variables');
            console.error('[HubSpot] Available env keys:', Object.keys(process.env).filter(k => k.includes('HUBSPOT') || k.includes('hubspot')));
            return NextResponse.json(
                { ok: false, error: 'HubSpot access token is not configured on server' },
                { status: 500 }
            );
        }

        const body = await req.json();
        const { properties } = body;

        if (!properties) {
            console.error('[HubSpot] Missing properties in request body');
            return NextResponse.json(
                { ok: false, error: 'Missing properties in request body' },
                { status: 400 }
            );
        }

        // Filter out undefined values from properties
        const cleanProperties = Object.fromEntries(
            Object.entries(properties).filter(([_, value]) => value !== undefined && value !== null && value !== '')
        );

        // Ensure email is provided (HubSpot requires at least one unique field)
        if (!cleanProperties.email) {
            console.error('[HubSpot] Email required but not provided');
            return NextResponse.json(
                { ok: false, error: 'Email is required to create a contact in HubSpot' },
                { status: 400 }
            );
        }

        const payload = {
            properties: cleanProperties,
        };

        console.log('[HubSpot] Email:', cleanProperties.email);
        console.log('[HubSpot] Properties being sent:', Object.keys(cleanProperties).join(', '));
        console.log('[HubSpot] Full payload:', JSON.stringify(payload, null, 2));
        console.log('[HubSpot] Calling API endpoint:', HUBSPOT_API_URL);

        // Send request to HubSpot API
        const response = await fetch(HUBSPOT_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
            },
            body: JSON.stringify(payload),
        });

        console.log('[HubSpot] Response status:', response.status);
        console.log('[HubSpot] Response status text:', response.statusText);
        console.log('[HubSpot] Response headers:', Object.fromEntries(response.headers));

        const responseData = await response.json();

        if (!response.ok) {
            console.error('[HubSpot] ❌ API Request Failed');
            console.error('[HubSpot] Status:', response.status);
            console.error('[HubSpot] Error response:', JSON.stringify(responseData, null, 2));

            // If contact already exists, that's actually OK - we can silently succeed
            if (response.status === 409) {
                console.log('[HubSpot] ℹ️ Contact already exists (409 - Conflict)');
                return NextResponse.json({
                    ok: true,
                    message: 'Contact already exists in HubSpot',
                    contactId: responseData?.id,
                });
            }

            // Check for property validation errors
            if (responseData?.category === 'VALIDATION_ERROR') {
                console.error('[HubSpot] Validation error - invalid property names in request');
                console.error('[HubSpot] Invalid properties:', responseData?.errors?.map((e: any) => e.name)?.join(', '));
            }

            return NextResponse.json(
                {
                    ok: false,
                    error: responseData?.message || `HubSpot API error: ${response.statusText}`,
                    category: responseData?.category,
                    details: responseData,
                },
                { status: response.status }
            );
        }

        console.log('[HubSpot] ✅ Contact created/updated successfully');
        console.log('[HubSpot] Contact ID:', responseData.id);
        console.log('[HubSpot] ========== HubSpot API Request End ==========');

        return NextResponse.json({
            ok: true,
            message: 'Contact sent to HubSpot successfully',
            contactId: responseData.id,
        });
    } catch (error: any) {
        console.error('[HubSpot] ❌ Exception occurred:', error.message);
        console.error('[HubSpot] Stack trace:', error.stack);
        console.error('[HubSpot] ========== HubSpot API Request End (Error) ==========');

        return NextResponse.json(
            {
                ok: false,
                error: error?.message || 'An error occurred while sending data to HubSpot',
            },
            { status: 500 }
        );
    }
}

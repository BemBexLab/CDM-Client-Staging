import { NextResponse } from 'next/server';

const HUBSPOT_API_URL = 'https://api.hubapi.com/crm/v3/objects/contacts';

export async function POST(req: Request) {
    try {
        const HUBSPOT_ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

        if (!HUBSPOT_ACCESS_TOKEN) {
            console.error('[HubSpot] Access token not configured');
            return NextResponse.json(
                { ok: false, error: 'HubSpot access token is not configured' },
                { status: 500 }
            );
        }

        const body = await req.json();
        const { properties } = body;

        if (!properties) {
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
            return NextResponse.json(
                { ok: false, error: 'Email is required to create a contact in HubSpot' },
                { status: 400 }
            );
        }

        const payload = {
            properties: cleanProperties,
        };

        console.log('[HubSpot] Sending contact data:', JSON.stringify(payload, null, 2));

        // Send request to HubSpot API
        const response = await fetch(HUBSPOT_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
            },
            body: JSON.stringify(payload),
        });

        const responseData = await response.json();

        if (!response.ok) {
            console.error('[HubSpot] API Error:', {
                status: response.status,
                statusText: response.statusText,
                data: responseData,
            });

            // If contact already exists, that's actually OK - we can silently succeed
            if (response.status === 409 || responseData?.status === 'error') {
                // Contact likely already exists - this is fine, just log it
                console.log('[HubSpot] Contact already exists or duplicate request');
                return NextResponse.json({
                    ok: true,
                    message: 'Contact already exists in HubSpot',
                    contactId: responseData?.id,
                });
            }

            return NextResponse.json(
                {
                    ok: false,
                    error: responseData?.message || `HubSpot API error: ${response.statusText}`,
                    details: responseData,
                },
                { status: response.status }
            );
        }

        console.log('[HubSpot] Contact created/updated successfully:', responseData.id);

        return NextResponse.json({
            ok: true,
            message: 'Contact sent to HubSpot successfully',
            contactId: responseData.id,
        });
    } catch (error: any) {
        console.error('[HubSpot] Error sending contact:', error);

        return NextResponse.json(
            {
                ok: false,
                error: error?.message || 'An error occurred while sending data to HubSpot',
            },
            { status: 500 }
        );
    }
}

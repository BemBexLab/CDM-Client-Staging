import { NextRequest, NextResponse } from "next/server";

const HUBSPOT_OBJECT_ID = "2-268953457";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const {
            reservationId,
            customerName,
            customerEmail,
            customerPhone,
            customerAddress,
            customerCity,
            customerState,
            customerZip,

            dealerId,
            brokerId,
            leaseLeadId,
            leaseListingId,

            reservationStatus,
            contactStatus,
            contactNotes,

            currentMiles,
            mileagePerYear,
            monthlyPayment,
            dealsAvailable,

            vehicleYear,
            vehicleMake,
            vehicleModel,
            vehicleTrim,
            vehicleType,

            vehicleDescription,
            vehicleDisclaimer,
        } = body;

        if (!customerName || !customerEmail) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Customer name and email are required",
                },
                { status: 400 }
            );
        }

        const accessToken = process.env.HUBSPOT_ACCESS_TOKEN;

        if (!accessToken) {
            console.error("HUBSPOT_ACCESS_TOKEN is missing");

            return NextResponse.json(
                {
                    success: false,
                    error: "HubSpot access token is not configured",
                },
                { status: 500 }
            );
        }

        const properties: Record<string, string> = {};

        const addProperty = (
            key: string,
            value: unknown
        ) => {
            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {
                properties[key] = String(value);
            }
        };

        addProperty("reservation_id", reservationId);

        addProperty("customer_name", customerName);
        addProperty("customer_email", customerEmail);
        addProperty("customer_phone", customerPhone);
        addProperty("customer_address", customerAddress);
        addProperty("customer_city", customerCity);
        addProperty("customer_state", customerState);
        addProperty("customer_zip", customerZip);

        addProperty("dealer_id", dealerId);
        addProperty("broker_id", brokerId);
        addProperty("lease_lead_id", leaseLeadId);
        addProperty("lease_listing_id", leaseListingId);

        addProperty("reservation_status", reservationStatus);
        addProperty("contact_status", contactStatus);
        addProperty("contact_notes", contactNotes);

        addProperty("current_miles", currentMiles);
        addProperty("mileage_per_year", mileagePerYear);
        addProperty("monthly_payment", monthlyPayment);
        addProperty("deals_available", dealsAvailable);

        addProperty("vehicle_year", vehicleYear);
        addProperty("vehicle_make", vehicleMake);
        addProperty("vehicle_model", vehicleModel);
        addProperty("vehicle_trim", vehicleTrim);
        addProperty("vehicle_type", vehicleType);

        addProperty("vehicle_description", vehicleDescription);
        addProperty("vehicle_disclaimer", vehicleDisclaimer);

        const hubspotResponse = await fetch(
            `https://api.hubapi.com/crm/v3/objects/${HUBSPOT_OBJECT_ID}`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    properties,
                }),
            }
        );

        const hubspotData = await hubspotResponse.json();

        if (!hubspotResponse.ok) {
            console.error(
                "HubSpot API error:",
                hubspotResponse.status,
                hubspotData
            );

            return NextResponse.json(
                {
                    success: false,
                    error: "Failed to create reservation in HubSpot",
                    details: hubspotData,
                },
                { status: hubspotResponse.status }
            );
        }

        console.log(
            "Lease reservation successfully sent to HubSpot:",
            hubspotData.id
        );

        return NextResponse.json({
            success: true,
            hubspotRecordId: hubspotData.id,
            data: hubspotData,
        });
    } catch (error) {
        console.error(
            "Send lease reservation to HubSpot failed:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                error: "Unable to send reservation to HubSpot",
            },
            { status: 500 }
        );
    }
}

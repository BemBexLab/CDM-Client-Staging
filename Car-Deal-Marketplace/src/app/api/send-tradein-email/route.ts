import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const to: string = body?.to; // lead email
        const name: string | undefined = body?.name;
        const phone: string | undefined = body?.phone;
        const tradeInData: any = body?.tradeInData; // full trade-in submission data

        if (!to || typeof to !== 'string') {
            return NextResponse.json({ ok: false, error: 'Missing recipient email' }, { status: 400 });
        }

        const host = process.env.SMTP_HOST;
        const port = Number(process.env.SMTP_PORT || 465);
        const secure = String(process.env.SMTP_SECURE || 'true') === 'true';
        const user = process.env.SMTP_LEAD;
        const pass = process.env.SMTP_PASS;
        const from = process.env.SMTP_LEAD_FROM || user;

        if (!host || !user || !pass) {
            return NextResponse.json({ ok: false, error: 'SMTP is not configured on the server' }, { status: 500 });
        }

        const transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            auth: { user, pass },
        });

        // Send confirmation to the lead
        const carDetails = tradeInData
            ? `${tradeInData.year ?? ''} ${tradeInData.make ?? ''} ${tradeInData.model ?? ''}`.trim()
            : 'your vehicle';

        const subject = 'Your trade-in request has been received';
        const plain = `Hi${name ? ` ${name}` : ''},\n\nYour trade-in request for ${carDetails} has been successfully submitted. Our team will contact you shortly with an offer.\n\nThanks,\nCar Deal Marketplace`;
        const html = `<p>Hi${name ? ` ${name}` : ''},</p><p>Your trade-in request for <strong>${carDetails}</strong> has been successfully submitted. Our team will contact you shortly with an offer.</p><p>Thanks,<br/>Car Deal Marketplace</p>`;

        await transporter.sendMail({ from, to, subject, text: plain, html });

        // Notify admin with full trade-in submission details
        const adminEmail = process.env.ADMIN_USER_LEAD;
        if (adminEmail && tradeInData) {
            try {
                const adminSubject = `New Trade-In Request: ${carDetails}`;

                // Build comprehensive trade-in details HTML
                let tradeInDetailsHtml = '';

                if (tradeInData) {
                    tradeInDetailsHtml = `
                        <h3>Vehicle Information</h3>
                        <ul>
                            <li><strong>Year:</strong> ${tradeInData.year ?? ''}</li>
                            <li><strong>Make:</strong> ${tradeInData.make ?? ''}</li>
                            <li><strong>Model:</strong> ${tradeInData.model ?? ''}</li>
                            <li><strong>Trim:</strong> ${tradeInData.trim ?? ''}</li>
                            <li><strong>VIN:</strong> ${tradeInData.vin ?? ''}</li>
                            <li><strong>License Plate/VIN:</strong> ${tradeInData.licensePlateOrVin ?? ''}</li>
                            <li><strong>State of Registration:</strong> ${tradeInData.stateOfRegistration ?? ''}</li>
                            <li><strong>ZIP Code:</strong> ${tradeInData.zipCode ?? ''}</li>
                        </ul>

                        <h3>Vehicle Details</h3>
                        <ul>
                            <li><strong>Mileage:</strong> ${tradeInData.mileage ?? ''} mi</li>
                            <li><strong>Mileage Confirmed:</strong> ${tradeInData.mileageConfirmed ? 'Yes' : 'No'}</li>
                            <li><strong>Exterior Color:</strong> ${tradeInData.exteriorColor ?? ''}</li>
                            <li><strong>Options:</strong> ${Array.isArray(tradeInData.options) ? tradeInData.options.join(', ') : ''}</li>
                            <li><strong>Ownership Status:</strong> ${tradeInData.ownershipStatus ?? ''}</li>
                        </ul>

                        <h3>Condition & History</h3>
                        <ul>
                            <li><strong>Accident History:</strong> ${tradeInData.accidentHistory ?? ''}</li>
                            <li><strong>Car Condition:</strong> ${tradeInData.carCondition ?? ''}</li>
                            <li><strong>Tire Condition:</strong> ${tradeInData.tireCondition ?? ''}</li>
                            <li><strong>Wheel Damage:</strong> ${tradeInData.wheelDamage ? 'Yes' : 'No'}</li>
                            <li><strong>Mechanical Defects:</strong> ${tradeInData.mechanicalDefects ? 'Yes' : 'No'}</li>
                            <li><strong>Driving Issues:</strong> ${tradeInData.drivingIssues ? 'Yes' : 'No'}</li>
                            <li><strong>Exterior Damage:</strong> ${tradeInData.exteriorDamage ? 'Yes' : 'No'}</li>
                            <li><strong>Windshield Issues:</strong> ${tradeInData.windshieldIssues ? 'Yes' : 'No'}</li>
                            <li><strong>Aftermarket Parts:</strong> ${tradeInData.aftermarketParts ? 'Yes' : 'No'}</li>
                            <li><strong>Smoked In:</strong> ${tradeInData.smokedIn ? 'Yes' : 'No'}</li>
                            <li><strong>Number of Keys:</strong> ${tradeInData.numberOfKeys ?? ''}</li>
                        </ul>

                        <h3>Trade-In Interest</h3>
                        <ul>
                            <li><strong>Consider Trade-In:</strong> ${tradeInData.considerTradeIn ? 'Yes' : 'No'}</li>
                            ${tradeInData.considerTradeIn && Array.isArray(tradeInData.interestedIn) && tradeInData.interestedIn.length > 0 ? `<li><strong>Interested In:</strong> ${tradeInData.interestedIn.join(', ')}</li>` : ''}
                            ${tradeInData.considerTradeIn && tradeInData.lookingFor ? `<li><strong>Looking For:</strong> ${tradeInData.lookingFor}</li>` : ''}
                        </ul>
                    `;
                }

                const adminHtml = `
                    <h2>New Trade-In Request</h2>
                    
                    <h3>Contact Information</h3>
                    <ul>
                        <li><strong>Name:</strong> ${name ?? ''}</li>
                        <li><strong>Email:</strong> ${to}</li>
                        <li><strong>Phone:</strong> ${phone ?? ''}</li>
                    </ul>

                    ${tradeInDetailsHtml}

                    <p><strong>Reply to customer:</strong> <a href="mailto:${to}">${to}</a></p>
                `;

                // Generate XML attachment for admin
                const adminXml = `<?xml version="1.0" encoding="UTF-8"?>
<tradeInRequest>
    <timestamp>${new Date().toISOString()}</timestamp>
    <contactInformation>
        <name>${name ?? ''}</name>
        <email>${to}</email>
        <phone>${phone ?? ''}</phone>
    </contactInformation>
    <vehicleInformation>
        <year>${tradeInData?.year ?? ''}</year>
        <make>${tradeInData?.make ?? ''}</make>
        <model>${tradeInData?.model ?? ''}</model>
        <trim>${tradeInData?.trim ?? ''}</trim>
        <vin>${tradeInData?.vin ?? ''}</vin>
        <licensePlateOrVin>${tradeInData?.licensePlateOrVin ?? ''}</licensePlateOrVin>
        <stateOfRegistration>${tradeInData?.stateOfRegistration ?? ''}</stateOfRegistration>
        <zipCode>${tradeInData?.zipCode ?? ''}</zipCode>
    </vehicleInformation>
    <vehicleDetails>
        <mileage>${tradeInData?.mileage ?? ''}</mileage>
        <mileageConfirmed>${tradeInData?.mileageConfirmed ? 'Yes' : 'No'}</mileageConfirmed>
        <exteriorColor>${tradeInData?.exteriorColor ?? ''}</exteriorColor>
        <options>${Array.isArray(tradeInData?.options) ? tradeInData.options.join(', ') : ''}</options>
        <ownershipStatus>${tradeInData?.ownershipStatus ?? ''}</ownershipStatus>
    </vehicleDetails>
    <conditionAndHistory>
        <accidentHistory>${tradeInData?.accidentHistory ?? ''}</accidentHistory>
        <carCondition>${tradeInData?.carCondition ?? ''}</carCondition>
        <tireCondition>${tradeInData?.tireCondition ?? ''}</tireCondition>
        <wheelDamage>${tradeInData?.wheelDamage ? 'Yes' : 'No'}</wheelDamage>
        <mechanicalDefects>${tradeInData?.mechanicalDefects ? 'Yes' : 'No'}</mechanicalDefects>
        <drivingIssues>${tradeInData?.drivingIssues ? 'Yes' : 'No'}</drivingIssues>
        <exteriorDamage>${tradeInData?.exteriorDamage ? 'Yes' : 'No'}</exteriorDamage>
        <windshieldIssues>${tradeInData?.windshieldIssues ? 'Yes' : 'No'}</windshieldIssues>
        <aftermarketParts>${tradeInData?.aftermarketParts ? 'Yes' : 'No'}</aftermarketParts>
        <smokedIn>${tradeInData?.smokedIn ? 'Yes' : 'No'}</smokedIn>
        <numberOfKeys>${tradeInData?.numberOfKeys ?? ''}</numberOfKeys>
    </conditionAndHistory>
    <tradeInInterest>
        <considerTradeIn>${tradeInData?.considerTradeIn ? 'Yes' : 'No'}</considerTradeIn>
        ${tradeInData?.considerTradeIn && Array.isArray(tradeInData?.interestedIn) ? `<interestedIn>${tradeInData.interestedIn.join(', ')}</interestedIn>` : ''}
        ${tradeInData?.considerTradeIn && tradeInData?.lookingFor ? `<lookingFor>${tradeInData.lookingFor}</lookingFor>` : ''}
    </tradeInInterest>
</tradeInRequest>`;

                await transporter.sendMail({
                    from,
                    to: adminEmail,
                    subject: adminSubject,
                    html: adminHtml,
                    replyTo: to,
                    attachments: [
                        {
                            filename: `tradein-${tradeInData?.vin || Date.now()}.xml`,
                            content: adminXml,
                            contentType: 'application/xml'
                        }
                    ]
                });
            } catch (e) {
                console.warn('Failed to send admin notification for trade-in', e);
            }
        }

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        console.error('send-tradein-email error', err);
        return NextResponse.json({ ok: false, error: err?.message || 'Failed to send email' }, { status: 500 });
    }
}

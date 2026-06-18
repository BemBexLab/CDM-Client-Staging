import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { fetchLeaseListingById } from '@/lib/api';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const lead: any = body?.lead || body;

        if (!lead) return NextResponse.json({ ok: false, error: 'Missing lead payload' }, { status: 400 });

        let listing: any = null;
        if (lead.leaseListingId) {
            try {
                listing = await fetchLeaseListingById(lead.leaseListingId);
            } catch (error) {
                console.error('Failed to fetch lease listing by ID:', error);
                // Continue with null listing if fetching fails
            }
        }


        const recipientSet = new Set<string>();

        // Prefer top-level dealer/broker profile leadEmail (admin list should include these)
        if (lead.dealer?.leadEmail) recipientSet.add(lead.dealer.leadEmail);
        else if (lead.dealer?.email) recipientSet.add(lead.dealer.email);

        if (lead.broker?.leadEmail) recipientSet.add(lead.broker.leadEmail);
        else if (lead.broker?.email) recipientSet.add(lead.broker.email);

        // Also consider nested listing relations if present
        if (listing?.dealer?.leadEmail) recipientSet.add(listing.dealer.leadEmail);
        else if (listing?.dealer?.email) recipientSet.add(listing.dealer.email);

        if (listing?.broker?.leadEmail) recipientSet.add(listing.broker.leadEmail);
        else if (listing?.broker?.email) recipientSet.add(listing.broker.email);

        const recipients = Array.from(recipientSet).filter(Boolean);

        if (recipients.length === 0) {
            return NextResponse.json({ ok: false, error: 'No recipient email found for this lead/listing' }, { status: 400 });
        }

        if (recipients.length === 0) {
            return NextResponse.json({ ok: false, error: 'No recipient email found for this lead/listing' }, { status: 400 });
        }

        const host = process.env.SMTP_HOST;
        const port = Number(process.env.SMTP_PORT || 465);
        const secure = String(process.env.SMTP_SECURE || (port === 465 ? 'true' : 'false')) === 'true';
        const user = process.env.SMTP_LEAD || process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const from = process.env.SMTP_LEAD_FROM || process.env.SMTP_FROM || user;

        if (!host || !user || !pass) {
            return NextResponse.json({ ok: false, error: 'SMTP is not configured on the server' }, { status: 500 });
        }

        const transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            auth: { user, pass },
        });

        const listingDetails = listing ? `${listing.year ?? ''} ${listing.make ?? ''} ${listing.model ?? ''} ${listing.trim ?? ''}`.trim() : 'N/A';
        const buyerName = lead.name ?? 'Valued Customer';
        const brokerName = lead.dealer?.name ?? lead.broker?.name ?? lead.dealerId ?? lead.brokerId ?? 'Car Deal Marketplace Partner';
        
        const subject = `Deal Reservation: ${listingDetails} - ${buyerName}`;

        const plain = `Hello,

A new deal reservation has been submitted through Car Deal Marketplace.

Buyer: ${buyerName}
Broker: ${brokerName}

Reserved Deal Information
Vehicle: ${listingDetails}
Monthly Payment: $${listing?.monthlyPayment ?? 'XXX'}/month
Term: ${listing?.leaseTermMonths ?? 'XX'} months
Due at Signing: $${listing?.dueAtSigning ?? 'XXXX'}
Mileage Allowance: ${listing?.mileagePerYear ?? 'XX,XXX'} miles/year
Deal Location: ${listing?.location ?? listing?.city ?? 'City, State'}

The buyer has successfully paid the $200 reservation fee required to reserve this deal and initiate the transaction process. This reservation fee is separate from the vehicle price, down payment, taxes, fees, shipping costs, and any other amounts due at signing. The reservation fee does not contribute toward the purchase or lease of the vehicle.

The reservation fee will be refunded if the deal is not completed.

We are connecting both parties through this email so that all communication regarding this transaction can take place within a single email thread.

Broker Action Required
Please confirm vehicle availability and provide the buyer with the final deal details, including all applicable taxes, registration fees, dealer fees, shipping costs, and any other amounts required to complete the transaction.

Buyer Information
The deal terms listed above reflect the information provided at the time of reservation. Final pricing may vary based on taxes, registration, state requirements, shipping, credit approval, incentives, and other applicable fees.

If either party has questions regarding the reservation process, please contact Car Deal Marketplace directly.

Thank you,
Car Deal Marketplace`;

        const html = `
            <p>Hello,</p>
            <p>A new deal reservation has been submitted through Car Deal Marketplace.</p>
            <p><strong>Buyer:</strong> ${buyerName}<br>
            <strong>Broker:</strong> ${brokerName}</p>
            
            <h3>Reserved Deal Information</h3>
            <p><strong>Vehicle:</strong> ${listingDetails}<br>
            <strong>Monthly Payment:</strong> $${listing?.monthlyPayment ?? 'XXX'}/month<br>
            <strong>Term:</strong> ${listing?.leaseTermMonths ?? 'XX'} months<br>
            <strong>Due at Signing:</strong> $${listing?.dueAtSigning ?? 'XXXX'}<br>
            <strong>Mileage Allowance:</strong> ${listing?.mileagePerYear ?? 'XX,XXX'} miles/year<br>
            <strong>Deal Location:</strong> ${listing?.location ?? listing?.city ?? 'City, State'}</p>

            <p>The buyer has successfully paid the $200 reservation fee required to reserve this deal and initiate the transaction process. This reservation fee is separate from the vehicle price, down payment, taxes, fees, shipping costs, and any other amounts due at signing. The reservation fee does not contribute toward the purchase or lease of the vehicle.</p>
            
            <p>The reservation fee will be refunded if the deal is not completed.</p>
            
            <p>We are connecting both parties through this email so that all communication regarding this transaction can take place within a single email thread.</p>

            <h3>Broker Action Required</h3>
            <p>Please confirm vehicle availability and provide the buyer with the final deal details, including all applicable taxes, registration fees, dealer fees, shipping costs, and any other amounts required to complete the transaction.</p>

            <h3>Buyer Information</h3>
            <p>The deal terms listed above reflect the information provided at the time of reservation. Final pricing may vary based on taxes, registration, state requirements, shipping, credit approval, incentives, and other applicable fees.</p>

            <p>If either party has questions regarding the reservation process, please contact Car Deal Marketplace directly.</p>

            <p>Thank you,<br>
            Car Deal Marketplace</p>
        `;

        const adminEmail = process.env.ADMIN_USER_LEAD || process.env.ADMIN_USER;
        const leadEmail = lead.email;
        const ccRecipients = [adminEmail, leadEmail].filter(Boolean).join(',');

        // Send to broker/dealer
        await transporter.sendMail({ 
            from, 
            to: recipients.join(','), 
            cc: ccRecipients || undefined,
            subject, 
            text: plain, 
            html 
        });

        // Notify admin with an XML attachment (if configured)
        if (adminEmail) {
            try {
                const adminSubject = `Lease Lead: ${listingDetails}`;
                const adminHtml = `<h2>Lease Lead</h2><p>Listing: <strong>${listingDetails}</strong></p><p>Lead: <strong>${lead.name ?? ''}</strong> (${lead.email ?? ''})</p>`;

                const adminXml = `<?xml version="1.0" encoding="UTF-8"?>\n<leaseLead>\n  <timestamp>${new Date().toISOString()}</timestamp>\n  <contact>\n    <name>${lead.name ?? ''}</name>\n    <email>${lead.email ?? ''}</email>\n    <phone>${lead.phone ?? ''}</phone>\n    <postcode>${lead.postcode ?? lead.postCode ?? lead.address ?? ''}</postcode>\n    <message>${(lead.message ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</message>\n  </contact>\n  <listing>\n    <id>${listing?.id ?? lead.leaseListingId ?? ''}</id>\n    <make>${listing?.make ?? ''}</make>\n    <model>${listing?.model ?? ''}</model>\n    <year>${listing?.year ?? ''}</year>\n    <trim>${listing?.trim ?? ''}</trim>\n  </listing>\n</leaseLead>`;

                await transporter.sendMail({
                    from,
                    to: adminEmail,
                    subject: adminSubject,
                    html: adminHtml,
                    replyTo: lead.email || undefined,
                    attachments: [
                        {
                            filename: `lease-lead-${listing?.id ?? Date.now()}.xml`,
                            content: adminXml,
                            contentType: 'application/xml',
                        },
                    ],
                });
            } catch (e) {
                console.warn('Failed to send admin lease-lead notification', e);
            }
        }

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        console.error('push-lease-lead error', err);
        return NextResponse.json({ ok: false, error: err?.message || 'Failed to send push email' }, { status: 500 });
    }
}

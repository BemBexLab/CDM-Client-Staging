import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const lead: any = body?.lead || body;

        if (!lead) return NextResponse.json({ ok: false, error: 'Missing lead payload' }, { status: 400 });

        // Determine recipients prioritizing configured leadEmail (dealer/broker profile)
        const listing = lead.leaseListing || lead.listing || null;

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
        const subject = `New lease lead for listing: ${listingDetails}`;

        const plain = `New lease lead received\n\nName: ${lead.name ?? ''}\nEmail: ${lead.email ?? ''}\nPhone: ${lead.phone ?? ''}\nPostcode: ${lead.postcode ?? lead.postCode ?? lead.address ?? ''}\nMessage: ${lead.message ?? ''}\n\nListing ID: ${listing?.id ?? lead.leaseListingId ?? ''}\nListing: ${listingDetails}\n\nReply to this lead at: ${lead.email ?? ''}`;

        const html = `
            <h2>New Lease Lead</h2>
            <h3>Contact</h3>
            <ul>
                <li><strong>Name:</strong> ${lead.name ?? ''}</li>
                <li><strong>Email:</strong> ${lead.email ?? ''}</li>
                <li><strong>Phone:</strong> ${lead.phone ?? ''}</li>
                <li><strong>Postcode / Address:</strong> ${lead.postcode ?? lead.postCode ?? lead.address ?? ''}</li>
            </ul>
            <h3>Message</h3>
            <p>${lead.message ?? ''}</p>
            <h3>Listing</h3>
            <ul>
                <li><strong>ID:</strong> ${listing?.id ?? lead.leaseListingId ?? ''}</li>
                <li><strong>Details:</strong> ${listingDetails}</li>
                <li><strong>Trim:</strong> ${listing?.trim ?? ''}</li>
                <li><strong>Mileage:</strong> ${listing?.mileage ?? ''}</li>
            </ul>
            <p><strong>Reply to lead:</strong> <a href="mailto:${lead.email ?? ''}">${lead.email ?? ''}</a></p>
        `;

        // Send to broker/dealer
        await transporter.sendMail({ from, to: recipients.join(','), subject, text: plain, html });

        // Notify admin with an XML attachment (if configured)
        const adminEmail = process.env.ADMIN_USER_LEAD || process.env.ADMIN_USER;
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

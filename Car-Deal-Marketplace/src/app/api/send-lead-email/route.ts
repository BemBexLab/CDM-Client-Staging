import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { fetchListingById, fetchLeaseListingById, fetchDealerPublicProfile, fetchBrokerPublicProfile } from '@/lib/api';

async function fetchLeadListing(listingId: string) {
    try {
        return await fetchLeaseListingById(listingId);
    } catch (leaseErr) {
        try {
            return await fetchListingById(listingId);
        } catch (listingErr) {
            throw leaseErr;
        }
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const to: string = body?.to; // lead email
        const name: string | undefined = body?.name;
        const phone: string | undefined = body?.phone;
        const postcode: string | undefined = body?.postcode;
        const message: string | undefined = body?.message;
        const listingId: string | undefined = body?.listingId;
        const dealerId: string | undefined = body?.dealerId;
        const finance: any = body?.finance; // optional finance estimate details

        if (!to || typeof to !== 'string') {
            return NextResponse.json({ ok: false, error: 'Missing recipient email' }, { status: 400 });
        }

        const host = process.env.SMTP_HOST;
        const port = Number(process.env.SMTP_PORT || 465);
        const secure = String(process.env.SMTP_SECURE || 'true') === 'true';
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const from = process.env.SMTP_FROM || user;

        if (!host || !user || !pass) {
            return NextResponse.json({ ok: false, error: 'SMTP is not configured on the server' }, { status: 500 });
        }

        const transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            auth: { user, pass },
        });

        // Attempt to fetch listing early so we can include its title in the lead confirmation
        let listing: any = null;
        if (listingId) {
            try {
                listing = await fetchLeadListing(String(listingId));
            } catch (e) {
                console.warn('Failed to fetch listing for lead confirmation', e);
            }
        }

        const listingTitle = listing ? `${listing.year ?? ''} ${listing.make ?? ''} ${listing.model ?? ''}`.trim() : '';

        // Send confirmation to the lead
        const subject = 'Your request has been received';
        const plain = `Hi${name ? ` ${name}` : ''},\n\nYour form was successfully sent${listingTitle ? ` for ${listingTitle}` : ''}. Our team will get back to you shortly.\n\nThanks,\nCar Deal Marketplace`;
        const html = `<p>Hi${name ? ` ${name}` : ''},</p><p>Your form was <strong>successfully sent</strong>${listingTitle ? ` for <strong>${listingTitle}</strong>` : ''}. Our team will get back to you shortly.</p><p>Thanks,<br/>Car Deal Marketplace</p>`;

        await transporter.sendMail({ from, to, subject, text: plain, html });

        // Notify seller/dealer with lead details
        try {
            // Determine listing info
            let listing: any = null;
            if (listingId) {
                try {
                    listing = await fetchLeadListing(String(listingId));
                } catch (e) {
                    console.warn('Failed to fetch listing for email notification', e);
                }
            }

            // Determine dealer/seller email
            let sellerEmail: string | undefined = body?.sellerEmail;
            if (!sellerEmail && listing?.brokerId) {
                try {
                    const broker = await fetchBrokerPublicProfile(String(listing.brokerId));
                    sellerEmail = broker?.leadEmail || broker?.lead_email || broker?.email;
                } catch (e) {
                    console.warn('Failed to fetch broker profile for email notification', e);
                }
            }
            if (!sellerEmail && dealerId) {
                try {
                    const dealer = await fetchDealerPublicProfile(String(dealerId));
                    // try common fields
                    sellerEmail = dealer?.leadEmail || dealer?.contactEmail || dealer?.profile?.email || dealer?.profileEmail;
                } catch (e) {
                    console.warn('Failed to fetch dealer profile for email notification', e);
                }
            }

            if (sellerEmail) {
                const listingTitle = listing ? `${listing.year ?? ''} ${listing.make ?? ''} ${listing.model ?? ''}`.trim() : '';
                const sellerSubject = `New lead for your listing ${listingTitle || (listingId ? `(${listingId})` : '')}`;
                // build optional finance html block when finance details provided
                let financeHtml = '';
                if (finance && typeof finance === 'object') {
                    financeHtml = `
                <h3>Finance details</h3>
                <ul>
                    <li><strong>Car price:</strong> ${finance.carPrice ?? ''}</li>
                    <li><strong>Down payment:</strong> ${finance.downPaymentAmount ?? ''} (${finance.downPaymentType ?? ''})</li>
                    <li><strong>Trade-in value:</strong> ${finance.tradeInValue ?? ''}</li>
                    <li><strong>Amount owed on trade-in:</strong> ${finance.amountOwed ?? ''}</li>
                    <li><strong>Loan term (months):</strong> ${finance.loanTermMonths ?? ''}</li>
                    <li><strong>Estimated APR:</strong> ${finance.estimatedApr ?? ''}</li>
                    <li><strong>Estimated monthly payment:</strong> ${finance.monthlyPayment ?? ''}</li>
                    <li><strong>Credit score:</strong> ${finance.creditScoreLabel ?? ''}</li>
                </ul>
                `;
                }

                const sellerHtml = `
                        <p>You have received a new lead for your listing ${listingTitle || (listingId ? `ID: ${listingId}` : '')}.</p>
                        <h3>Lead details</h3>
                        <ul>
                            <li><strong>Name:</strong> ${name ?? ''}</li>
                            <li><strong>Email:</strong> ${to}</li>
                            <li><strong>Phone:</strong> ${phone ?? ''}</li>
                            <li><strong>Postcode:</strong> ${postcode ?? ''}</li>
                            <li><strong>Message:</strong> ${message ?? ''}</li>
                        </ul>
                        ${financeHtml}
                        <h3>Listing</h3>
                        <ul>
                            <li><strong>Title:</strong> ${listingTitle}</li>
                            <li><strong>ID:</strong> ${listingId ?? ''}</li>
                        </ul>
                        <p>Reply to the lead at <a href="mailto:${to}">${to}</a>.</p>
                    `;

                // Generate XML attachment for dealer
                const dealerXml = `<?xml version="1.0" encoding="UTF-8"?>
<lead>
    <timestamp>${new Date().toISOString()}</timestamp>
    <leadDetails>
        <name>${name ?? ''}</name>
        <email>${to}</email>
        <phone>${phone ?? ''}</phone>
        <postcode>${postcode ?? ''}</postcode>
        <message>${message ?? ''}</message>
    </leadDetails>
    ${finance ? `<financeDetails>
        <carPrice>${finance.carPrice ?? ''}</carPrice>
        <downPaymentAmount>${finance.downPaymentAmount ?? ''}</downPaymentAmount>
        <downPaymentType>${finance.downPaymentType ?? ''}</downPaymentType>
        <tradeInValue>${finance.tradeInValue ?? ''}</tradeInValue>
        <amountOwed>${finance.amountOwed ?? ''}</amountOwed>
        <loanTermMonths>${finance.loanTermMonths ?? ''}</loanTermMonths>
        <estimatedApr>${finance.estimatedApr ?? ''}</estimatedApr>
        <monthlyPayment>${finance.monthlyPayment ?? ''}</monthlyPayment>
        <creditScoreLabel>${finance.creditScoreLabel ?? ''}</creditScoreLabel>
    </financeDetails>` : ''}
    <listing>
        <title>${listingTitle}</title>
        <id>${listingId ?? ''}</id>
    </listing>
</lead>`;

                await transporter.sendMail({
                    from,
                    to: sellerEmail,
                    subject: sellerSubject,
                    html: sellerHtml,
                    replyTo: to,
                    attachments: [
                        {
                            filename: `lead-${listingId || 'no-id'}-${Date.now()}.xml`,
                            content: dealerXml,
                            contentType: 'application/xml'
                        }
                    ]
                });

                // Also notify admin (if configured) with lead + seller + listing details
                const adminEmail = process.env.ADMIN_USER;
                if (adminEmail) {
                    try {
                        // attempt to extract seller name
                        let sellerName = undefined;
                        if (dealerId) {
                            try {
                                const dealer = await fetchDealerPublicProfile(String(dealerId));
                                sellerName = dealer?.name || dealer?.dealerName || dealer?.profile?.name || dealer?.displayName;
                            } catch (e) {
                                // ignore
                            }
                        }

                        const adminSubject = `New lead received for listing ${listingTitle || (listingId ? listingId : '')}`;
                        // include finance details in admin email as well
                        let adminFinanceHtml = '';
                        if (finance && typeof finance === 'object') {
                            adminFinanceHtml = `
                                <h3>Finance details</h3>
                                <ul>
                                    <li><strong>Car price:</strong> ${finance.carPrice ?? ''}</li>
                                    <li><strong>Down payment:</strong> ${finance.downPaymentAmount ?? ''} (${finance.downPaymentType ?? ''})</li>
                                    <li><strong>Trade-in value:</strong> ${finance.tradeInValue ?? ''}</li>
                                    <li><strong>Amount owed on trade-in:</strong> ${finance.amountOwed ?? ''}</li>
                                    <li><strong>Loan term (months):</strong> ${finance.loanTermMonths ?? ''}</li>
                                    <li><strong>Estimated APR:</strong> ${finance.estimatedApr ?? ''}</li>
                                    <li><strong>Estimated monthly payment:</strong> ${finance.monthlyPayment ?? ''}</li>
                                    <li><strong>Credit score:</strong> ${finance.creditScoreLabel ?? ''}</li>
                                </ul>
                            `;
                        }

                        const adminHtml = `
                                            <h2>New Lead</h2>
                                            <h3>Lead details</h3>
                                            <ul>
                                                <li><strong>Name:</strong> ${name ?? ''}</li>
                                                <li><strong>Email:</strong> ${to}</li>
                                                <li><strong>Phone:</strong> ${phone ?? ''}</li>
                                                <li><strong>Postcode:</strong> ${postcode ?? ''}</li>
                                                <li><strong>Message:</strong> ${message ?? ''}</li>
                                            </ul>
                                            ${adminFinanceHtml}
                                            <h3>Seller (listing owner)</h3>
                                            <ul>
                                                <li><strong>Name:</strong> ${sellerName ?? ''}</li>
                                                <li><strong>ID:</strong> ${dealerId ?? ''}</li>
                                                <li><strong>Email:</strong> ${sellerEmail ?? ''}</li>
                                            </ul>
                                            <h3>Listing</h3>
                                            <ul>
                                                <li><strong>Title:</strong> ${listingTitle}</li>
                                                <li><strong>ID:</strong> ${listingId ?? ''}</li>
                                            </ul>
                                        `;

                        // Generate XML attachment for admin
                        const adminXml = `<?xml version="1.0" encoding="UTF-8"?>
<lead>
    <timestamp>${new Date().toISOString()}</timestamp>
    <leadDetails>
        <name>${name ?? ''}</name>
        <email>${to}</email>
        <phone>${phone ?? ''}</phone>
        <postcode>${postcode ?? ''}</postcode>
        <message>${message ?? ''}</message>
    </leadDetails>
    ${finance ? `<financeDetails>
        <carPrice>${finance.carPrice ?? ''}</carPrice>
        <downPaymentAmount>${finance.downPaymentAmount ?? ''}</downPaymentAmount>
        <downPaymentType>${finance.downPaymentType ?? ''}</downPaymentType>
        <tradeInValue>${finance.tradeInValue ?? ''}</tradeInValue>
        <amountOwed>${finance.amountOwed ?? ''}</amountOwed>
        <loanTermMonths>${finance.loanTermMonths ?? ''}</loanTermMonths>
        <estimatedApr>${finance.estimatedApr ?? ''}</estimatedApr>
        <monthlyPayment>${finance.monthlyPayment ?? ''}</monthlyPayment>
        <creditScoreLabel>${finance.creditScoreLabel ?? ''}</creditScoreLabel>
    </financeDetails>` : ''}
    <seller>
        <name>${sellerName ?? ''}</name>
        <id>${dealerId ?? ''}</id>
        <email>${sellerEmail ?? ''}</email>
    </seller>
    <listing>
        <title>${listingTitle}</title>
        <id>${listingId ?? ''}</id>
    </listing>
</lead>`;

                        await transporter.sendMail({
                            from,
                            to: adminEmail,
                            subject: adminSubject,
                            html: adminHtml,
                            attachments: [
                                {
                                    filename: `lead-${listingId || 'no-id'}-${Date.now()}.xml`,
                                    content: adminXml,
                                    contentType: 'application/xml'
                                }
                            ]
                        });
                    } catch (e) {
                        console.warn('Failed to send admin notification', e);
                    }
                }
            } else {
                console.warn('No seller email found; skipping seller notification');
                // Still try to notify admin about the lead even if seller email missing
                const adminEmail = process.env.ADMIN_USER;
                if (adminEmail) {
                    try {
                        const listingTitle = listing ? `${listing.year ?? ''} ${listing.make ?? ''} ${listing.model ?? ''}`.trim() : '';
                        const adminSubject = `New lead received for listing ${listingTitle || (listingId ? listingId : '')}`;
                        const adminHtml = `
                                            <h2>New Lead</h2>
                                            <h3>Lead details</h3>
                                            <ul>
                                                <li><strong>Name:</strong> ${name ?? ''}</li>
                                                <li><strong>Email:</strong> ${to}</li>
                                                <li><strong>Phone:</strong> ${phone ?? ''}</li>
                                                <li><strong>Postcode:</strong> ${postcode ?? ''}</li>
                                                <li><strong>Message:</strong> ${message ?? ''}</li>
                                            </ul>
                                            <h3>Seller (listing owner)</h3>
                                            <ul>
                                                <li><strong>Name:</strong> ${''}</li>
                                                <li><strong>ID:</strong> ${dealerId ?? ''}</li>
                                                <li><strong>Email:</strong> ${''}</li>
                                            </ul>
                                            <h3>Listing</h3>
                                            <ul>
                                                <li><strong>Title:</strong> ${listingTitle}</li>
                                                <li><strong>ID:</strong> ${listingId ?? ''}</li>
                                            </ul>
                                        `;

                        // Generate XML attachment for admin (no seller case)
                        const adminXml = `<?xml version="1.0" encoding="UTF-8"?>
<lead>
    <timestamp>${new Date().toISOString()}</timestamp>
    <leadDetails>
        <name>${name ?? ''}</name>
        <email>${to}</email>
        <phone>${phone ?? ''}</phone>
        <postcode>${postcode ?? ''}</postcode>
        <message>${message ?? ''}</message>
    </leadDetails>
    <seller>
        <name></name>
        <id>${dealerId ?? ''}</id>
        <email></email>
    </seller>
    <listing>
        <title>${listingTitle}</title>
        <id>${listingId ?? ''}</id>
    </listing>
</lead>`;

                        await transporter.sendMail({
                            from,
                            to: adminEmail,
                            subject: adminSubject,
                            html: adminHtml,
                            attachments: [
                                {
                                    filename: `lead-${listingId || 'no-id'}-${Date.now()}.xml`,
                                    content: adminXml,
                                    contentType: 'application/xml'
                                }
                            ]
                        });
                    } catch (e) {
                        console.warn('Failed to send admin notification', e);
                    }
                }
            }
        } catch (e) {
            console.error('Failed to send seller notification email', e);
        }

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        console.error('send-lead-email error', err);
        return NextResponse.json({ ok: false, error: err?.message || 'Failed to send email' }, { status: 500 });
    }
}

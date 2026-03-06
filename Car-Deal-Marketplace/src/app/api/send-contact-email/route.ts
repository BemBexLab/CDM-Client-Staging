import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const to: string = body?.to; // user's email
        const name: string | undefined = body?.name;
        const phone: string | undefined = body?.phone;
        const message: string | undefined = body?.message;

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

        // Confirmation to the user
        const userSubject = 'We received your message';
        const userPlain = `Hi${name ? ` ${name}` : ''},\n\nThanks for contacting us. We received your message and will respond shortly.\n\nMessage:\n${message ?? ''}\n\nThanks,\nCar Deal Marketplace`;
        const userHtml = `<p>Hi${name ? ` ${name}` : ''},</p><p>Thanks for contacting us. We received your message and will respond shortly.</p><h3>Your message</h3><p>${message ?? ''}</p><p>Thanks,<br/>Car Deal Marketplace</p>`;

        await transporter.sendMail({ from, to, subject: userSubject, text: userPlain, html: userHtml });

        // Notify admin with a focused "New Contact" email
        const adminEmail = process.env.ADMIN_USER;
        if (adminEmail) {
            try {
                const adminSubject = `New Contact: ${name ?? 'Website Enquiry'}`;
                const adminHtml = `
                    <h2>New Contact / Website Query</h2>
                    <h3>Contact details</h3>
                    <ul>
                        <li><strong>Name:</strong> ${name ?? ''}</li>
                        <li><strong>Email:</strong> ${to}</li>
                        <li><strong>Phone:</strong> ${phone ?? ''}</li>
                        <li><strong>Message:</strong><br/>${message ?? ''}</li>
                    </ul>
                `;

                // Generate XML attachment for admin
                const adminXml = `<?xml version="1.0" encoding="UTF-8"?>
<contact>
    <timestamp>${new Date().toISOString()}</timestamp>
    <contactDetails>
        <name>${name ?? ''}</name>
        <email>${to}</email>
        <phone>${phone ?? ''}</phone>
        <message>${message ?? ''}</message>
    </contactDetails>
</contact>`;

                await transporter.sendMail({
                    from,
                    to: adminEmail,
                    subject: adminSubject,
                    html: adminHtml,
                    attachments: [
                        {
                            filename: `contact-${Date.now()}.xml`,
                            content: adminXml,
                            contentType: 'application/xml'
                        }
                    ]
                });
            } catch (e) {
                console.warn('Failed to send admin contact notification', e);
            }
        }

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        console.error('send-contact-email error', err);
        return NextResponse.json({ ok: false, error: err?.message || 'Failed to send email' }, { status: 500 });
    }
}

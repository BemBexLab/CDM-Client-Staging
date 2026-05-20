import { NextResponse } from 'next/server';
import crypto from 'crypto';

const COOKIE_PREFIX = 'cdm_remember_';

function encrypt(text: string) {
    const key = crypto.createHash('sha256').update(process.env.SUPABASE_SERVICE_ROLE_KEY || '').digest();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export async function POST(req: Request) {
    try {
        const url = new URL(req.url);
        const email = url.searchParams.get('email');
        if (!email) return NextResponse.json({ error: 'email required' }, { status: 400 });

        const body = await req.json();
        const refreshToken = body?.refreshToken;
        if (!refreshToken) return NextResponse.json({ error: 'refreshToken required' }, { status: 400 });

        console.log(`[remember/store] received refresh token`, {
            email,
            refreshTokenLength: refreshToken.length,
            refreshTokenStart: refreshToken.substring(0, 50),
            refreshTokenEnd: refreshToken.substring(refreshToken.length - 20),
        });

        const encrypted = encrypt(refreshToken);
        console.log(`[remember/store] encrypted`, {
            encryptedLength: encrypted.length,
            encryptedStart: encrypted.substring(0, 50),
        });

        const name = COOKIE_PREFIX + Buffer.from(email).toString('base64url');

        const res = NextResponse.json({ ok: true });
        res.cookies.set({ name, value: encrypted, httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 });
        return res;
    } catch (err) {
        return NextResponse.json({ error: String(err) }, { status: 500 });
    }
}

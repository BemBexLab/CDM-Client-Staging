import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const COOKIE_PREFIX = 'cdm_remember_';

function decrypt(payload: string) {
    const buf = Buffer.from(payload, 'base64');
    const key = crypto.createHash('sha256').update(process.env.SUPABASE_SERVICE_ROLE_KEY || '').digest();
    const iv = buf.slice(0, 12);
    const tag = buf.slice(12, 28);
    const encrypted = buf.slice(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString('utf8');
}

export async function GET(req: Request) {
    try {
        const url = new URL(req.url);
        const email = url.searchParams.get('email');
        if (!email) return NextResponse.json({ error: 'email required' }, { status: 400 });

        const name = COOKIE_PREFIX + Buffer.from(email).toString('base64url');
        const cookieHeader = req.headers.get('cookie') || '';

        let match: string | undefined;
        if (cookieHeader) {
            const cookies = cookieHeader.split(';').map(s => s.trim());
            match = cookies.find(s => s.startsWith(name + '='));
        }

        if (!match) {
            console.warn(`[remember/restore] no cookie found for email=${email}, cookieName=${name}, cookieHeader=${cookieHeader.substring(0, 100)}`);
            return NextResponse.json({ error: 'no remember cookie found', email, name }, { status: 404 });
        }

        const parts = match.split('=');
        if (parts.length < 2) {
            return NextResponse.json({ error: 'malformed cookie' }, { status: 400 });
        }
        const value = decodeURIComponent(parts.slice(1).join('='));
        console.log(`[remember/restore] cookie found`, {
            email,
            cookieValueLength: value.length,
            cookieValueStart: value.substring(0, 50),
            serviceRoleKeyAvailable: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
            serviceRoleKeyLength: process.env.SUPABASE_SERVICE_ROLE_KEY?.length || 0,
        });
        let refreshToken: string;
        try {
            refreshToken = decrypt(value);
            console.log(`[remember/restore] decrypt success`, {
                refreshTokenLength: refreshToken.length,
                refreshTokenStart: refreshToken.substring(0, 50),
            });
        } catch (e) {
            console.error(`[remember/restore] decrypt failed`, e);
            return NextResponse.json({ error: 'decrypt failed', detail: String(e) }, { status: 400 });
        }

        // Exchange refresh token for new session tokens via Supabase SDK
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        if (!supabaseUrl || !anonKey) return NextResponse.json({ error: 'supabase config missing' }, { status: 500 });

        console.log(`[remember/restore] about to exchange`, {
            refreshTokenLength: refreshToken.length,
            refreshTokenStart: refreshToken.substring(0, 30),
            supabaseUrlHost: (() => {
                try { return new URL(supabaseUrl).host; } catch { return 'invalid-url'; }
            })(),
        });

        const supabase = createClient(supabaseUrl, anonKey, {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
            },
        });

        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession({
            refresh_token: refreshToken,
        });

        if (refreshError || !refreshData?.session) {
            console.error(`[remember/restore] token exchange failed`, {
                status: 400,
                data: {
                    code: 400,
                    error_code: (refreshError as any)?.code || 'refresh_failed',
                    msg: refreshError?.message || 'No session returned',
                },
                email,
            });

            // If Supabase says refresh token is invalid/revoked, clear stale remember cookie.
            const errorCode = (refreshError as any)?.code;
            if (errorCode === 'refresh_token_not_found' || errorCode === 'invalid_grant') {
                const res = NextResponse.json({ error: 'token exchange failed', detail: { code: errorCode, msg: refreshError?.message } }, { status: 400 });
                res.cookies.set({ name, value: '', httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/', sameSite: 'lax', maxAge: 0 });
                return res;
            }

            return NextResponse.json({ error: 'token exchange failed', detail: { code: errorCode, msg: refreshError?.message } }, { status: 400 });
        }

        // rotate cookie with new refresh token if present
        const session = refreshData.session;
        if (session.refresh_token) {
            const encrypted = ((): string => {
                const key = crypto.createHash('sha256').update(process.env.SUPABASE_SERVICE_ROLE_KEY || '').digest();
                const iv = crypto.randomBytes(12);
                const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
                const encrypted = Buffer.concat([cipher.update(session.refresh_token, 'utf8'), cipher.final()]);
                const tag = cipher.getAuthTag();
                return Buffer.concat([iv, tag, encrypted]).toString('base64');
            })();
            const res = NextResponse.json({ ok: true, session });
            res.cookies.set({ name, value: encrypted, httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 });
            return res;
        }

        return NextResponse.json({ ok: true, session });
    } catch (err) {
        console.error(`[remember/restore] error`, err);
        return NextResponse.json({ error: 'server error', detail: String(err) }, { status: 500 });
    }
}

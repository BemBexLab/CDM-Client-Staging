import { NextResponse } from 'next/server';

const COOKIE_PREFIX = 'cdm_remember_';

export async function POST(req: Request) {
    try {
        const url = new URL(req.url);
        const email = url.searchParams.get('email');
        if (!email) return NextResponse.json({ error: 'email required' }, { status: 400 });

        const name = COOKIE_PREFIX + Buffer.from(email).toString('base64url');
        const res = NextResponse.json({ ok: true });
        res.cookies.set({ name, value: '', httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/', sameSite: 'lax', maxAge: 0 });
        return res;
    } catch (err) {
        return NextResponse.json({ error: String(err) }, { status: 500 });
    }
}

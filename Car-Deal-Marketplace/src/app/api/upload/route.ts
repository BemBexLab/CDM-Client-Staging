// src/app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Force dynamic rendering - required for server-side env vars
export const dynamic = 'force-dynamic';

// Lazy initialization of Supabase client
function getSupabaseAdmin() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    return createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
}

export async function POST(request: NextRequest) {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        const fileName = `${Date.now()}_${file.name}`;
        const fileBuffer = await file.arrayBuffer();

        // Upload using service role (bypasses RLS)
        const { error } = await supabaseAdmin.storage
            .from('CDM-Images-Bucket')
            .upload(`images/${fileName}`, fileBuffer, {
                contentType: file.type,
                cacheControl: '3600',
                upsert: false,
            });

        if (error) {
            console.error('Upload error:', error);
            return NextResponse.json(
                { error: `Failed to upload: ${error.message}` },
                { status: 500 }
            );
        }

        // Get public URL
        const { data: urlData } = supabaseAdmin.storage
            .from('CDM-Images-Bucket')
            .getPublicUrl(`images/${fileName}`);

        return NextResponse.json({ url: urlData.publicUrl });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Upload failed';
        console.error('Upload error:', error);
        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        );
    }
}

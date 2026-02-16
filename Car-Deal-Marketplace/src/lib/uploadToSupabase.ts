// src/lib/uploadToSupabase.ts (or wherever you keep this)

export async function uploadToSupabase(file: File) {
  // Use Next.js API route with service role key (bypasses RLS)
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to upload image');
  }

  const { url } = await response.json();
  return url;
}
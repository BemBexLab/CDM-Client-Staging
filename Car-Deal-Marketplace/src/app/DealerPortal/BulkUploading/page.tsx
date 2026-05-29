"use client";
// pages/dealer/bulk-upload.tsx
import { useState, useRef, ChangeEvent } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function BulkUploadPage() {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCsvChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        setCsvFile(file);
      } else {
        alert('Please upload a valid CSV file.');
      }
    }
  };

  const handlePhotosChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      // Optional: Validate image types
      const validImages = files.filter(file =>
        file.type.startsWith('image/') &&
        (file.name.endsWith('.jpg') || file.name.endsWith('.jpeg') || file.name.endsWith('.png'))
      );
      setPhotos(prev => [...prev, ...validImages]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!csvFile) {
      alert('Please upload a CSV file.');
      return;
    }

    setIsUploading(true);
    setUploadStatus('idle');

    try {
      // 👇 Replace this with your actual API call
      const formData = new FormData();
      formData.append('csv', csvFile);
      photos.forEach(photo => formData.append('photos', photo));

      // attach current user's access token so the server can identify dealerId
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;

      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/dealer/bulk-upload', {
        method: 'POST',
        body: formData,
        headers,
      });

      const result = await res.json().catch(() => ({}));

      // Always log full response for debugging
      console.log('bulk upload result', result);

      // If server returned warnings or no listings were created, treat as error/warning
      const warnings = Array.isArray(result?.warnings) ? result.warnings : [];
      const createdCount = Array.isArray(result?.listings) ? result.listings.length : 0;

      if (!res.ok) {
        setUploadStatus('error');
        alert(`Upload failed (see console). Response:\n${JSON.stringify(result, null, 2)}`);
      } else if (warnings.length > 0 || createdCount === 0) {
        // show warnings to the user for action — do not clear files automatically
        setUploadStatus('error');
        console.warn('Bulk upload warnings:', warnings);
        alert(`Upload completed with warnings. Check console for details.\nWarnings:\n${JSON.stringify(warnings, null, 2)}`);
      } else {
        setUploadStatus('success');
        setCsvFile(null);
        setPhotos([]);
        alert('Upload succeeded');
      }
    } catch (error) {
      console.error(error);
      setUploadStatus('error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-gray-50 p-5 rounded-xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Bulk Upload Listings</h1>
          <p className="text-gray-600 text-base">
            Upload Your Inventory CSV — Photos Are Optional. If Provided, Name Photos By VIN.
          </p>
        </div>

        <div className="space-y-8">
          {/* CSV Upload Section */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 text-center">Inventory CSV File</h2>
            <input
              type="file"
              accept=".csv"
              onChange={handleCsvChange}
              className="hidden"
              id="csv-upload"
            />
            <label htmlFor="csv-upload">
              <div className="flex items-center justify-between px-6 py-6 border-2 border-dashed border-[#7800B0] rounded-2xl cursor-pointer hover:border-pink-400 transition-colors bg-[#7800B0]/5">
                <div className="flex items-center gap-4">
                  {/* Purple Circle Icon */}
                  <div className="w-12 h-12 bg-[#7800B0] rounded-full flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 2C7.9 2 7 2.9 7 4v16c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V8l-6-6zm0 2h5v4h4v10H9V4z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Choose CSV File</p>
                    <p className="text-xs text-gray-500">Click To Browse Or Drag And Drop</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="px-6 py-2 bg-[#7800B0] text-white text-sm font-medium rounded-lg hover:bg-[#5a0080] transition-colors flex-shrink-0"
                >
                  Browse
                </button>
              </div>
              {csvFile && (
                <p className="mt-2 text-sm text-green-600 font-medium">✅ {csvFile.name}</p>
              )}
            </label>
          </div>

          {/* Photos Upload Section */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 text-center">
              Vehicle Photos <span className="text-gray-500 font-normal text-md">(Named By VIN) — Optional</span>
            </h2>
            <div
              onClick={triggerFileSelect}
              className="flex flex-col items-center justify-center px-6 py-12 border-2 border-dashed border-[#7800B0] rounded-2xl cursor-pointer hover:border-pink-400 transition-colors bg-[#7800B0]/5"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-[#7800B0] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <p className="text-gray-700 font-medium mb-1">Click To Upload Or Drag And Drop</p>
              <p className="text-sm text-gray-600">JPG, JPEG, PNG (Max 10MB Each)</p>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                multiple
                onChange={handlePhotosChange}
                className="hidden"
              />
            </div>

            {/* Selected Photos Preview */}
            {photos.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-3">
                  Selected Photos ({photos.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {photos.map((photo, index) => (
                    <div key={index} className="bg-gray-100 border border-gray-300 rounded-md px-3 py-2 text-sm flex items-center gap-2">
                      <span className="truncate max-w-[150px]">{photo.name}</span>
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="text-red-500 hover:text-red-700 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Upload Status Messages */}
          {uploadStatus === 'success' && (
            <div className="p-4 bg-green-50 text-green-700 rounded-lg text-center font-medium">
              ✅ Listings uploaded successfully!
            </div>
          )}
          {uploadStatus === 'error' && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg text-center font-medium">
              ❌ Upload failed. Please try again.
            </div>
          )}

          {/* Submit Button */}
          <form onSubmit={handleSubmit}>
            <button
              type="submit"
              disabled={isUploading || !csvFile}
              className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-colors text-lg ${isUploading || !csvFile
                ? 'bg-[#7800B0] cursor-not-allowed'
                : 'bg-[#7800B0] hover:bg-[#5a0080]'
                }`}
            >
              {isUploading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Upload Listings
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
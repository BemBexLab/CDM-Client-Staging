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
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Bulk Upload Listings</h1>
          <p className="text-gray-600">
            Upload your inventory CSV — photos are optional. If provided, name photos by VIN.
          </p>
          {/* <p className="text-sm text-gray-500 mt-2">
            Expected CSV columns (position-based):
            <br />
            <code>vin,year,make,model,trim,type,engine,description,price,mileage,stockNumber,condition,address,zip,exteriorColor,interiorColor,transmission,fuelType,locationCity,locationState,locationCountry,status,images</code>
          </p> */}
        </div>

        <div className="bg-gray-50 rounded-xl shadow-md p-6 border border-gray-200">
          <form onSubmit={handleSubmit}>
            {/* CSV Upload */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Inventory CSV File
              </label>
              <div className="flex items-center">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleCsvChange}
                  className="hidden"
                  id="csv-upload"
                />
                <label
                  htmlFor="csv-upload"
                  className="flex-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 transition-colors">
                    {csvFile ? (
                      <span className="text-green-600 font-medium truncate">
                        ✅ {csvFile.name}
                      </span>
                    ) : (
                      <span className="text-gray-500">Choose CSV file</span>
                    )}
                  </div>
                </label>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                File must be in CSV format with VIN column
              </p>
            </div>

            {/* Photos Upload */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vehicle Photos (named by VIN) — optional
              </label>
              <div
                onClick={triggerFileSelect}
                className="flex items-center justify-center px-6 py-8 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 cursor-pointer transition-colors"
              >
                <div className="text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <p className="mt-2 text-sm text-gray-600">
                    <span className="font-medium text-[#7800B0]">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    JPG, JPEG, PNG (max 10MB each)
                  </p>
                </div>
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
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Selected Photos ({photos.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {photos.map((photo, index) => (
                      <div key={index} className="relative">
                        <div className="bg-gray-100 border border-gray-300 rounded-md px-3 py-1.5 text-sm flex items-center">
                          <span className="truncate max-w-[120px]">{photo.name}</span>
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Upload Status Messages */}
            {uploadStatus === 'success' && (
              <div className="mb-6 p-3 bg-green-50 text-green-700 rounded-lg text-center">
                ✅ Listings uploaded successfully!
              </div>
            )}
            {uploadStatus === 'error' && (
              <div className="mb-6 p-3 bg-red-50 text-red-700 rounded-lg text-center">
                ❌ Upload failed. Please try again.
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isUploading || !csvFile}
              className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-colors ${isUploading || !csvFile
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-[#7800B0] hover:bg-[#6a00a0]'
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
                'Upload Listings'
              )}
            </button>
          </form>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Photos must be named with the vehicle's VIN (e.g., 1HGBH41JXMN109186.jpg)</p>
        </div>
      </div>
    </div>
  );
}
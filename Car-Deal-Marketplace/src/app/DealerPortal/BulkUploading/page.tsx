"use client";

import { ChangeEvent, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function BulkUploadPage() {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [csvInputKey, setCsvInputKey] = useState(0);

  const handleCsvChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'text/csv' || file.name.toLowerCase().endsWith('.csv')) {
        setCsvFile(file);
        setUploadStatus('idle');
        setStatusMessage('');
      } else {
        alert('Please upload a valid CSV file.');
        e.target.value = '';
      }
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
    setStatusMessage('');

    try {
      const formData = new FormData();
      formData.append('csv', csvFile);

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

      console.log('bulk upload result', result);

      const warnings = Array.isArray(result?.warnings) ? result.warnings : [];
      const createdCount = Array.isArray(result?.listings) ? result.listings.length : 0;
      const archivedCount = Number.isFinite(Number(result?.archivedCount))
        ? Number(result.archivedCount)
        : 0;

      if (!res.ok) {
        setUploadStatus('error');
        setStatusMessage(result?.error || 'Upload failed. Please check the CSV and try again.');
      } else if (warnings.length > 0 || createdCount === 0) {
        setUploadStatus('error');
        console.warn('Bulk upload warnings:', warnings);
        setStatusMessage(
          `Activated ${createdCount} listing${createdCount === 1 ? '' : 's'} and archived ${archivedCount} missing listing${archivedCount === 1 ? '' : 's'} with ${warnings.length} warning${warnings.length === 1 ? '' : 's'}.`,
        );
      } else {
        setUploadStatus('success');
        setStatusMessage(
          `${createdCount} listing${createdCount === 1 ? '' : 's'} activated and ${archivedCount} missing listing${archivedCount === 1 ? '' : 's'} archived successfully.`,
        );
        setCsvFile(null);
        setCsvInputKey(current => current + 1);
      }
    } catch (error) {
      console.error(error);
      setUploadStatus('error');
      setStatusMessage('A network error occurred while processing the CSV.');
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
            Upload the same inventory CSV format used by your SFTP feed.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Vehicle photos are downloaded from the URLs in the CSV and uploaded automatically.
          </p>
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
                  key={csvInputKey}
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
                A VIN column is required. Photo URL headers can be PhotoUrls, photo_urls,
                image_urls, photos, vehicle_images, image_links, or imageurls.
                Listings in the CSV will be activated; existing dealer listings missing from the CSV will be archived.
              </p>
            </div>

            {/* Upload Status Messages */}
            {uploadStatus === 'success' && (
              <div className="mb-6 p-3 bg-green-50 text-green-700 rounded-lg text-center">
                ✅ {statusMessage}
              </div>
            )}
            {uploadStatus === 'error' && (
              <div className="mb-6 p-3 bg-red-50 text-red-700 rounded-lg text-center">
                ❌ {statusMessage}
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
          <p>Multiple image URLs can be separated with commas, semicolons, or spaces.</p>
        </div>
      </div>
    </div>
  );
}

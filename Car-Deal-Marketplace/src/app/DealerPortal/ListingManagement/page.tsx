"use client";
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  Upload,
  X,
  Plus,
  Car,
  Camera,
  FileText,
  Edit,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { uploadToSupabase } from "@/lib/uploadToSupabase";
import {
  submitListing,
  deleteListing,
  deleteAllMyListings,
  updateListing,
  activateListing,
  archiveListing,
  markListingAsSold,
  fetchMyListings,
} from "@/lib/api";

const LISTINGS_PER_PAGE = 12;

type ListingFormProps = {
  mode: "create" | "edit";
  initialListing?: any | null;
  onCancel: () => void;
  onSaved: () => Promise<void>;
  hideHeader?: boolean;
  compact?: boolean;
};

function ListingForm({
  mode,
  initialListing,
  onCancel,
  onSaved,
  hideHeader,
  compact,
}: ListingFormProps) {
  const isEdit = mode === "edit";
  const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

  // -------------------- STATE --------------------
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingMainImageUrl, setExistingMainImageUrl] = useState<string | null>(null);
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [existingSubImages, setExistingSubImages] = useState<string[]>([]);
  const [newSubImageFiles, setNewSubImageFiles] = useState<File[]>([]);
  const [newSubImagePreviews, setNewSubImagePreviews] = useState<string[]>([]);

  // ✅ NEW: Toggle between manual and VIN mode
  const [entryMode, setEntryMode] = useState<"manual" | "vin">("manual");

  const [formData, setFormData] = useState({
    year: "",
    make: "",
    model: "",
    trim: "",
    type: "",
    engine: "",
    description: "",
    price: "",
    mileage: "",
    address: "",
    zip: "",
    stockNumber: "",
    exteriorColor: "",
    interiorColor: "",
    transmission: "",
    fuelType: "",
    condition: "Used",
    vin: "",
    locationCity: "",
    locationState: "",
    locationCountry: "USA", // ✅ added country
  });

  // ✅ NEW: Loading & Error state for VIN lookup
  const [vinLoading, setVinLoading] = useState(false);
  const [vinError, setVinError] = useState<string | null>(null);

  // Prefill in edit mode
  useEffect(() => {
    if (!isEdit || !initialListing) return;
    const L = initialListing;

    setFormData({
      year: L.year?.toString() || "",
      make: L.make || "",
      model: L.model || "",
      trim: L.trim || "",
      type: L.type || "",
      engine: L.engine || "",
      description: L.description || "",
      price: L.price?.toString() || "",
      mileage: L.mileage?.toString() || "",
      address: L.address || "",
      zip: L.zip || L.postcode || "",
      stockNumber: L.stockNumber || "",
      exteriorColor: L.exteriorColor || "",
      interiorColor: L.interiorColor || "",
      transmission: L.transmission || "",
      fuelType: L.fuelType || L.fuel_type || "",
      condition: L.condition || "Used",
      vin: L.vin || "",
      locationCity: L.locationCity || "",
      locationState: L.locationState || "",
      locationCountry: L.locationCountry || "USA", // ✅ added
    });

    let mainImg: string | null = L.mainImage || null;
    let subImgs: string[] = Array.isArray(L.subImages) ? L.subImages : [];

    // ✅ NEW: Handle new image structure from backend
    if (!mainImg && Array.isArray(L.images) && L.images.length > 0) {
      // Extract imageUrl from image objects
      const imageUrls = L.images.map((img: any) =>
        typeof img === 'string' ? img : img.imageUrl
      );
      mainImg = imageUrls[0] || null;
      subImgs = imageUrls.slice(1);
    }

    setExistingMainImageUrl(mainImg ?? null);
    setMainImagePreview(mainImg ?? null);
    setExistingSubImages(subImgs);
    setMainImageFile(null);
    setNewSubImageFiles([]);
    setNewSubImagePreviews([]);
  }, [isEdit, initialListing]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  // -------- Images
  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_IMAGE_SIZE) {
      alert("File too large! Maximum size is 2MB.");
      return;
    }
    setMainImageFile(f);
    setMainImagePreview(URL.createObjectURL(f));
  };

  const removeMainImage = () => {
    setMainImageFile(null);
    setMainImagePreview(null);
    setExistingMainImageUrl(null);
  };

  const handleSubImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_IMAGE_SIZE) {
      alert("File too large! Maximum size is 2MB.");
      return;
    }
    setNewSubImageFiles((p) => [...p, f]);
    setNewSubImagePreviews((p) => [...p, URL.createObjectURL(f)]);
  };

  const removeExistingSubImage = (idx: number) => {
    setExistingSubImages((p) => p.filter((_, i) => i !== idx));
  };

  const removeNewSubImage = (idx: number) => {
    setNewSubImageFiles((p) => p.filter((_, i) => i !== idx));
    setNewSubImagePreviews((p) => p.filter((_, i) => i !== idx));
  };

  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const yearOptions = useMemo(
    () => Array.from({ length: 40 }, (_, i) => currentYear - i),
    [currentYear]
  );

  // Helper function to fetch coordinates from zip code
  const fetchCoordinatesFromZip = async (zipCode: string): Promise<{ latitude: number; longitude: number } | null> => {
    if (!zipCode) return null;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(zipCode)}&format=json&limit=1`,
        {
          headers: {
            'User-Agent': 'CarDealMarketplace/1.0'
          }
        }
      );

      if (!response.ok) return null;

      const data = await response.json();
      if (data && data.length > 0) {
        return {
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon)
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching coordinates:', error);
      return null;
    }
  };

  // Fetch VIN with production-friendly base URL (falls back to relative /api)
  const fetchVinData = async () => {
    if (!formData.vin || formData.vin.length !== 17) {
      setVinError("VIN must be exactly 17 characters.");
      return;
    }

    setVinLoading(true);
    setVinError(null);

    try {
      const frontendBase = (process.env.NEXT_PUBLIC_FRONTEND_API_URL || "").replace(/\/$/, "");
      const endpoint = frontendBase
        ? `${frontendBase}/api/vin?vin=${encodeURIComponent(formData.vin)}`
        : `/api/vin?vin=${encodeURIComponent(formData.vin)}`;

      const res = await fetch(endpoint, { credentials: "same-origin" });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({ error: "Failed to decode VIN" }));
        throw new Error(errBody.error || "Failed to decode VIN");
      }

      const data = await res.json();

      setFormData((prev) => ({
        ...prev,
        year: data.vehicle?.year?.toString() || prev.year,
        make: data.make || prev.make,
        model: data.model || prev.model,
        trim: data.trim || prev.trim,
        type: data.style || prev.type,
        engine: data.engine || prev.engine,
        condition:
          data.vehicle?.year && parseInt(data.vehicle.year, 10) >= new Date().getFullYear() - 1
            ? "New"
            : "Used",
      }));

      const firstPhoto = Array.isArray(data.photos) && data.photos.length > 0 ? data.photos[0] : null;
      if (firstPhoto) {
        setMainImagePreview(firstPhoto);
        setExistingMainImageUrl(firstPhoto);
      }

      setEntryMode("manual");
    } catch (err: any) {
      setVinError(err.message || "Failed to decode VIN. Please check the VIN and try again.");
    } finally {
      setVinLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // --- FETCH COORDINATES FROM ZIP CODE ---
      let latitude: number | null = null;
      let longitude: number | null = null;

      if (formData.zip) {
        const coords = await fetchCoordinatesFromZip(formData.zip);
        if (coords) {
          latitude = coords.latitude;
          longitude = coords.longitude;
          console.log('✅ Fetched coordinates for zip', formData.zip, ':', coords);
        } else {
          console.warn('⚠️ Could not fetch coordinates for zip:', formData.zip);
        }
      }

      // --- IMAGE UPLOAD ---
      let mainImageUrl = existingMainImageUrl || "";
      let subImageUrls: string[] = [...existingSubImages];

      if (mainImageFile) {
        mainImageUrl = await uploadToSupabase(mainImageFile);
      } else if (!mainImagePreview && isEdit) {
        mainImageUrl = "";
      }

      const uploadedNewSubUrls: string[] = [];
      for (const file of newSubImageFiles) {
        const url = await uploadToSupabase(file);
        uploadedNewSubUrls.push(url);
      }

      const combinedSub = [...subImageUrls, ...uploadedNewSubUrls];
      const dedupedSub = Array.from(new Set(combinedSub.filter(Boolean)));
      const imagesArray = [mainImageUrl, ...dedupedSub].filter(Boolean);

      const payload = {
        year: formData.year ? parseInt(formData.year, 10) : 0,
        make: formData.make,
        model: formData.model,
        trim: formData.trim || null,
        type: formData.type || null,
        engine: formData.engine || null,
        description: formData.description || null,
        price: formData.price ? parseFloat(formData.price) : 0,
        mileage: formData.mileage ? parseInt(formData.mileage, 10) : null,
        stockNumber: formData.stockNumber || null,
        address: formData.address || null,
        zip: formData.zip || null,
        latitude: latitude,
        longitude: longitude,
        exteriorColor: formData.exteriorColor || null,
        interiorColor: formData.interiorColor || null,
        transmission: formData.transmission || null,
        fuelType: formData.fuelType || null,
        condition: formData.condition || null,
        vin: formData.vin || null,
        locationCity: formData.locationCity || null,
        locationState: formData.locationState || null,
        locationCountry: formData.locationCountry || "USA",
        images: imagesArray,
        status: "Active",
      };

      console.log('📤 Submitting listing payload with coordinates:', {
        zip: payload.zip,
        latitude: payload.latitude,
        longitude: payload.longitude
      });

      if (isEdit && initialListing?.id) {
        await updateListing(String(initialListing.id), payload);
        alert("Listing updated!");
      } else {
        await submitListing(payload);
        alert("Listing submitted!");
      }
      await onSaved();
    } catch (err: any) {
      // Normalize message from Error or raw response text
      const raw = (err && (err.message || err.toString() || err.response || '')) as string;
      const msg = raw.toLowerCase();

      // Detect unique constraint / duplicate errors coming from Prisma/Nest backend
      if (msg.includes('stock') && (msg.includes('unique') || msg.includes('duplicate') || msg.includes('already') || msg.includes('exists'))) {
        alert('This stock number is already in use. Please choose a different stock number or leave it blank.');
      } else if (
        msg.includes('vin') &&
        (msg.includes('unique') || msg.includes('duplicate') || msg.includes('unique constraint') || msg.includes('p2002') || msg.includes('already listed'))
      ) {
        alert('This VIN is already listed.');
      } else if (msg.includes('unauthorized')) {
        alert('Your session expired. Please log in again.');
        if (typeof window !== 'undefined') window.location.href = '/Auth/login';
      } else {
        alert('Error: ' + (err?.message || String(err)));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`${compact ? "rounded-xl border border-slate-200" : "rounded-2xl border border-slate-200"
        } overflow-hidden bg-white`}
    >
      {!hideHeader && (
        <div className="bg-[#7800B0] px-8 py-6">
          <div className="flex items-center gap-3">
            <Car className="w-6 h-6 text-white" />
            <h2 className="text-2xl font-bold text-white">
              {isEdit ? "Edit Listing" : "Create New Listing"}
            </h2>
          </div>
          <p className="text-purple-100 mt-2">
            {isEdit
              ? "Update your vehicle listing"
              : "Fill in the details to create your vehicle listing"}
          </p>
        </div>
      )}
      <form onSubmit={handleSubmit} className={`${compact ? "p-6 space-y-6" : "p-8 space-y-8"}`}>
        {/* Images */}
        <div className="bg-slate-50 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Camera className="w-5 h-5 text-[#7800B0]" />
            <h3 className="text-lg font-semibold text-slate-900">Vehicle Images</h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Main image */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-700">Main Image *</label>
              <div className="border-2 border-dashed border-purple-300 rounded-xl bg-white hover:bg-purple-50 min-h-[280px] flex flex-col items-center justify-center p-6">
                {mainImagePreview ? (
                  <div className="w-full space-y-4">
                    <div className="relative w-full h-48 rounded-lg overflow-hidden">
                      <Image
                        src={mainImagePreview}
                        alt="Main Vehicle"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={removeMainImage}
                      className="w-full text-sm text-red-600 hover:text-red-700 font-medium flex items-center justify-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div className="text-center space-y-4">
                    <Upload className="w-12 h-12 text-purple-400 mx-auto" />
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-1">Upload Main Image</h4>
                      <p className="text-sm text-slate-500 mb-4">JPG, PNG, WebP up to 2MB</p>
                    </div>
                    <label className="inline-block">
                      <span className="bg-[#7800B0] hover:bg-purple-700 text-white font-medium py-2 px-6 rounded-lg cursor-pointer">
                        Choose File
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleMainImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>
            {/* Additional images */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-700">Additional Images</label>
              <div className="grid grid-cols-3 gap-3">
                {existingSubImages.map((img, idx) => (
                  <div
                    key={`existing-${idx}`}
                    className="relative aspect-square rounded-lg overflow-hidden border-2 border-slate-200"
                  >
                    <Image src={img} alt={`Existing ${idx + 1}`} fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingSubImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {newSubImagePreviews.map((img, idx) => (
                  <div
                    key={`new-${idx}`}
                    className="relative aspect-square rounded-lg overflow-hidden border-2 border-slate-200"
                  >
                    <Image src={img} alt={`New ${idx + 1}`} fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => removeNewSubImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <label className="aspect-square border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-purple-400 hover:bg-purple-50">
                  <Plus className="w-6 h-6 text-slate-400" />
                  <input type="file" accept="image/*" onChange={handleSubImageChange} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ✅ TOGGLE TABS - Only in CREATE mode */}
        {!isEdit && (
          <div className="flex border-b border-slate-200 mb-6 px-6">
            <button
              type="button"
              className={`px-4 py-2 font-medium text-sm ${entryMode === "manual"
                ? "text-[#7800B0] border-b-2 border-[#7800B0]"
                : "text-slate-500 hover:text-slate-700"
                }`}
              onClick={() => setEntryMode("manual")}
            >
              Manual Entry
            </button>
            <button
              type="button"
              className={`px-4 py-2 font-medium text-sm ${entryMode === "vin"
                ? "text-[#7800B0] border-b-2 border-[#7800B0]"
                : "text-slate-500 hover:text-slate-700"
                }`}
              onClick={() => setEntryMode("vin")}
            >
              VIN Auto-Fill
            </button>
          </div>
        )}

        {/* Basic Info */}
        <div className="bg-slate-50 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-5 h-5 text-[#7800B0]" />
            <h3 className="text-lg font-semibold text-slate-900">
              {entryMode === "manual" ? "Basic Information" : "VIN Auto-Fill"}
            </h3>
          </div>

          {entryMode === "manual" ? (
            // === UPDATED FORM ===
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label htmlFor="year" className="text-sm font-medium text-slate-700">Year *</label>
                <select
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 text-black rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select Year</option>
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="make" className="text-sm font-medium text-slate-700">Make *</label>
                <input
                  id="make"
                  name="make"
                  value={formData.make}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="model" className="text-sm font-medium text-slate-700">Model *</label>
                <input
                  id="model"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="trim" className="text-sm font-medium text-slate-700">Trim</label>
                <input
                  id="trim"
                  name="trim"
                  value={formData.trim}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              {/* ✅ Body Type → now a text input */}
              <div className="space-y-2">
                <label htmlFor="type" className="text-sm font-medium text-slate-700">Body Type</label>
                <input
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                  placeholder="e.g. SUV, Sedan"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="engine" className="text-sm font-medium text-slate-700">Engine</label>
                <input
                  id="engine"
                  name="engine"
                  value={formData.engine}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="price" className="text-sm font-medium text-slate-700">Price *</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="mileage" className="text-sm font-medium text-slate-700">Mileage</label>
                <input
                  id="mileage"
                  name="mileage"
                  type="number"
                  value={formData.mileage}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="stockNumber" className="text-sm font-medium text-slate-700">Stock Number</label>
                <input
                  id="stockNumber"
                  name="stockNumber"
                  value={formData.stockNumber}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="vin" className="text-sm font-medium text-slate-700">VIN</label>
                <input
                  id="vin"
                  name="vin"
                  value={formData.vin}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="address" className="text-sm font-medium text-slate-700">Address</label>
                <input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="zip" className="text-sm font-medium text-slate-700">Zip</label>
                <input
                  id="zip"
                  name="zip"
                  value={formData.zip}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="exteriorColor" className="text-sm font-medium text-slate-700">Exterior Color</label>
                <input
                  id="exteriorColor"
                  name="exteriorColor"
                  value={formData.exteriorColor}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="interiorColor" className="text-sm font-medium text-slate-700">Interior Color</label>
                <input
                  id="interiorColor"
                  name="interiorColor"
                  value={formData.interiorColor}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="transmission" className="text-sm font-medium text-slate-700">Transmission</label>
                <input
                  id="transmission"
                  name="transmission"
                  value={formData.transmission}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="fuelType" className="text-sm font-medium text-slate-700">Fuel Type</label>
                <input
                  id="fuelType"
                  name="fuelType"
                  value={formData.fuelType}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>

              {/* Condition */}
              <div className="mt-6 pt-6 border-t border-slate-200 col-span-full">
                <label className="text-sm font-medium text-slate-700 mb-3 block">Condition</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="condition"
                      value="New"
                      checked={formData.condition === "New"}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-purple-600"
                    />
                    <span className="text-sm font-medium text-slate-700">New</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="condition"
                      value="Used"
                      checked={formData.condition === "Used"}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-purple-600"
                    />
                    <span className="text-sm font-medium text-slate-700">Used</span>
                  </label>
                </div>
              </div>

              {/* Location — now 3 columns: City, State, Country */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 col-span-full">
                <div className="space-y-2">
                  <label htmlFor="locationCity" className="text-sm font-medium text-slate-700">City</label>
                  <input
                    id="locationCity"
                    name="locationCity"
                    value={formData.locationCity}
                    onChange={handleInputChange}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="locationState" className="text-sm font-medium text-slate-700">State</label>
                  <input
                    id="locationState"
                    name="locationState"
                    value={formData.locationState}
                    onChange={handleInputChange}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                  />
                </div>
                {/* ✅ Country */}
                <div className="space-y-2">
                  <label htmlFor="locationCountry" className="text-sm font-medium text-slate-700">Country</label>
                  <input
                    id="locationCountry"
                    name="locationCountry"
                    value={formData.locationCountry}
                    onChange={handleInputChange}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="mt-6 space-y-2 col-span-full">
                <label htmlFor="description" className="text-sm font-medium text-slate-700">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                />
              </div>
            </div>
          ) : (
            // === VIN MODE ===
            <div className="max-w-md">
              <p className="text-slate-600 mb-4">
                Enter a valid 17-digit VIN to auto-fill vehicle details.
              </p>
              <input
                type="text"
                placeholder="Enter VIN (e.g. 1HGCM82633A123456)"
                value={formData.vin}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, vin: e.target.value.toUpperCase() }))
                }
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 text-black"
                maxLength={17}
              />
              <button
                type="button"
                onClick={fetchVinData}
                disabled={vinLoading}
                className="mt-4 bg-[#7800B0] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50"
              >
                {vinLoading ? "Fetching..." : "Fetch Details"}
              </button>
              {/* Small VIN photo preview (if returned) */}
              {(mainImagePreview || existingMainImageUrl) && (
                <div className="inline-block ml-4 w-28 h-16 rounded overflow-hidden border border-slate-200">
                  <Image
                    src={mainImagePreview || existingMainImageUrl || ""}
                    alt="VIN photo"
                    width={112}
                    height={64}
                    className="object-cover w-full h-full"
                  />
                </div>
              )}
              {vinError && (
                <p className="mt-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded">
                  {vinError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 pt-6 border-t border-slate-200 px-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#7800B0] hover:bg-transparent border-2 border-[#7800B0] hover:text-[#7800B0] text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? isEdit
                ? "Updating Listing..."
                : "Creating Listing..."
              : isEdit
                ? "Update Listing"
                : "Create Listing"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ================================
// DealerListingTable + Page unchanged
// ================================

function FragmentRow({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function DealerListingTable({
  listings,
  loadingListings,
  onDelete,
  onReload,
}: {
  listings: any[];
  loadingListings: boolean;
  onDelete: (id: string) => void;
  onReload: () => Promise<void>;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (loadingListings) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="text-center py-12">
        <Car className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No listings yet</h3>
        <p className="text-slate-500">Create your first vehicle listing to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-3 px-4 font-semibold text-slate-900">Vehicle</th>
            <th className="text-left py-3 px-4 font-semibold text-slate-900">Price</th>
            <th className="text-left py-3 px-4 font-semibold text-slate-900">Mileage</th>
            <th className="text-left py-3 px-4 font-semibold text-slate-900">Condition</th>
            <th className="text-left py-3 px-4 font-semibold text-slate-900">Status</th>
            <th className="text-right py-3 px-4 font-semibold text-slate-900">Actions</th>
          </tr>
        </thead>
        <tbody>
          {listings.map((listing) => {
            const id = String(listing.id);
            const isOpen = expandedId === id;

            // ✅ NEW: Extract imageUrl from image object if needed
            let mainImageToShow = listing.mainImage || "/placeholder.svg";
            if (!listing.mainImage && Array.isArray(listing.images) && listing.images.length > 0) {
              const firstImage = listing.images[0];
              mainImageToShow = typeof firstImage === 'string' ? firstImage : firstImage.imageUrl;
            }

            return (
              <FragmentRow key={id}>
                <tr className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-100">
                        <Image
                          src={mainImageToShow}
                          alt={listing.title || "Vehicle"}
                          width={64}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">
                          {listing.title || `${listing.year} ${listing.make} ${listing.model}`}
                        </h4>
                        <p className="text-sm text-slate-500">
                          {listing.year} {listing.make} {listing.model}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="font-semibold text-slate-900">
                      {typeof listing.price === "number"
                        ? `$${listing.price.toLocaleString()}`
                        : listing.price}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-slate-700">
                      {listing.mileage ? `${listing.mileage} miles` : "—"}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${listing.condition === "New"
                        ? "bg-green-100 text-green-800"
                        : "bg-blue-100 text-blue-800"
                        }`}
                    >
                      {listing.condition || "Used"}
                    </span>
                  </td>
                  {/* Status Toggle - Responsive */}
<td className="py-3 px-2 sm:px-4 min-w-[120px]">
  <div className="relative w-full">
    <select
      value={
        listing.status === "Active"
          ? "Active"
          : listing.status === "Sold"
            ? "Sold"
            : "Archived"
      }
      onChange={async (e) => {
        const selected = e.target.value;
        try {
          if (selected === "Active") {
            await activateListing(listing.id);
          } else if (selected === "Sold") {
            await markListingAsSold(listing.id);
          } else {
            await archiveListing(listing.id);
          }
          await onReload();
        } catch (err: any) {
          alert("Failed to update status: " + (err.message || "Unknown error"));
        }
      }}
      className="
        w-full appearance-none 
        bg-white border border-slate-300 rounded-lg 
        px-3 py-2 pr-8 
        text-sm text-slate-700 
        focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500
        min-h-[40px] sm:min-h-[44px]
        touch-manipulation
        truncate
      "
    >
      <option value="Active">Active</option>
      <option value="Archived">Archived</option>
      <option value="Sold">Sold</option>
    </select>
    <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:pr-3 pointer-events-none">
      <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 flex-shrink-0" />
    </div>
  </div>
</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setExpandedId((cur) => (cur === id ? null : id))}
                        className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                {isOpen && (
                  <tr className="border-b border-slate-200">
                    <td colSpan={5} className="bg-slate-50">
                      <div className="p-4">
                        <ListingForm
                          mode="edit"
                          initialListing={listing}
                          onCancel={() => setExpandedId(null)}
                          onSaved={async () => {
                            await onReload();
                            setExpandedId(null);
                          }}
                          hideHeader
                          compact
                        />
                      </div>
                    </td>
                  </tr>
                )}
              </FragmentRow>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function ListingManagement() {
  const [listings, setListings] = useState<any[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalListings, setTotalListings] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"new" | "old">("new");
  const [statusFilter, setStatusFilter] = useState<"" | "Active" | "Archived" | "Sold">("");
  const [deletingAll, setDeletingAll] = useState(false);

  const loadListings = async (page = currentPage) => {
    setLoadingListings(true);
    try {
      const res = await fetchMyListings(page, LISTINGS_PER_PAGE, {
        search: searchQuery,
        sort: sortOrder,
        status: statusFilter || undefined,
      });
      const nextListings = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      const meta = res?.meta;

      setListings(nextListings);
      setTotalListings(meta?.total ?? nextListings.length);
      setTotalPages(Math.max(1, meta?.totalPages ?? 1));

      if (meta?.page && meta.page !== currentPage) {
        setCurrentPage(meta.page);
      }
    } catch (e: any) {
      if (typeof window !== "undefined" && e.message?.toLowerCase().includes("unauthorized")) {
        window.location.href = "/Auth/login";
        return;
      }
      alert("Failed to fetch listings: " + (e.message || "Unknown error"));
    } finally {
      setLoadingListings(false);
    }
  };

  useEffect(() => {
    loadListings(currentPage);
  }, [currentPage, searchQuery, sortOrder, statusFilter]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setCurrentPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const handleDeleteListing = async (listingId: string) => {
    // ✅ Show confirmation popup
    const confirmed = window.confirm("Are you sure you want to delete this listing?");
    if (!confirmed) return; // User clicked "Cancel" or "No"

    try {
      await deleteListing(String(listingId));
      if (listings.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        await loadListings(currentPage);
      }
      alert("Listing deleted!");
    } catch (err: any) {
      if (err?.message?.toLowerCase().includes("unauthorized")) {
        if (typeof window !== "undefined") window.location.href = "/Auth/login";
      } else {
        alert("Failed to delete listing: " + err.message);
      }
    }
  };

  const handleDeleteAllListings = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete ALL of your listings? This cannot be undone."
    );
    if (!confirmed) return;

    setDeletingAll(true);
    try {
      const result = await deleteAllMyListings();
      const deletedCount = Number(result?.count ?? result?.deletedCount ?? 0);

      setCurrentPage(1);
      await loadListings(1);
      alert(
        deletedCount > 0
          ? `Deleted ${deletedCount} listing${deletedCount === 1 ? "" : "s"}.`
          : "No listings were found to delete."
      );
    } catch (err: any) {
      if (err?.message?.toLowerCase().includes("unauthorized")) {
        if (typeof window !== "undefined") window.location.href = "/Auth/login";
      } else {
        alert("Failed to delete all listings: " + (err.message || "Unknown error"));
      }
    } finally {
      setDeletingAll(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Vehicle Listings</h1>
            <p className="text-slate-600">Manage your inventory and create new listings</p>
          </div>
          <button
            onClick={() => {
              setShowCreateForm(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="bg-[#7800B0] text-white border-2 border-[#7800B0] font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl hover:bg-transparent hover:text-[#7800B0] flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add New Listing
          </button>
        </div>

        {showCreateForm && (
          <ListingForm
            mode="create"
            onCancel={() => setShowCreateForm(false)}
            onSaved={async () => {
              if (currentPage === 1) {
                await loadListings(1);
              } else {
                setCurrentPage(1);
              }
              setShowCreateForm(false);
            }}
          />
        )}

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Your Listings</h2>
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search listings..."
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="relative">
                <select
                  value={sortOrder}
                  onChange={(e) => {
                    setSortOrder(e.target.value as "new" | "old");
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-4 pr-10 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="new">New</option>
                  <option value="old">Used</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as "" | "Active" | "Archived" | "Sold");
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-4 pr-10 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                  <option value="Sold">Sold</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              <button
                type="button"
                onClick={handleDeleteAllListings}
                disabled={loadingListings || deletingAll || listings.length === 0}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                {deletingAll ? "Deleting..." : "Delete All"}
              </button>
            </div>
          </div>
          <div className="p-6">
            <DealerListingTable
              listings={listings}
              loadingListings={loadingListings}
              onDelete={handleDeleteListing}
              onReload={loadListings}
            />
            <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-600">
                Showing {totalListings === 0 ? 0 : (currentPage - 1) * LISTINGS_PER_PAGE + 1}
                {"-"}
                {Math.min(currentPage * LISTINGS_PER_PAGE, totalListings)} of {totalListings} listings
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={loadingListings || currentPage <= 1}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={loadingListings || currentPage >= totalPages}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

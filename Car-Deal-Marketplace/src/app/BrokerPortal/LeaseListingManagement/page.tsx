"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Car, Camera, FileText, Plus, Upload, Edit, Trash2, X } from "lucide-react";
// Renamed Next.js Image to NextImage to avoid conflict with native window.Image
import NextImage from "next/image"; 
import Cropper, { Area } from 'react-easy-crop';
import { uploadToSupabase } from "@/lib/uploadToSupabase";
import { useAuth } from "@/components/AuthProvider";
import { removeBackground } from "@imgly/background-removal";
import {
    getBrokerProfile,
    submitLeaseListing,
    fetchMyLeaseListings,
    updateLeaseListing,
    deleteLeaseListing,
} from "@/lib/api";

type LeaseFormFields = {
    year: string;
    make: string;
    model: string;
    trim: string;
    vehicleType: string;
    monthlyPayment: string;
    dueAtSigning: string;
    leaseTermMonths: string;
    mileagePerYear: string;
    currentMiles: string;
    dealsAvailable: string;
    description: string;
    disclaimer: string;
};

const MILES_PER_YEAR_PLACEHOLDER = "{miles per year}";
// const DEFAULT_DESCRIPTION = `State taxes, fees, and shipping are not included. A $200 reservation fee is required to lock in this deal and is separate from the vehicle price and down payment. The fee is refundable only if the deal is not completed.`;

const initialForm: LeaseFormFields = {
    year: "",
    make: "",
    model: "",
    trim: "",
    vehicleType: "New",
    monthlyPayment: "",
    dueAtSigning: "",
    leaseTermMonths: "",
    mileagePerYear: "",
    currentMiles: "0",
    dealsAvailable: "",
    description: "",
    disclaimer: "",
};

const CHECKERBOARD_BG = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'20\' height=\'20\'%3E%3Crect width=\'10\' height=\'10\' fill=\'%23e5e7eb\'/%3E%3Crect x=\'10\' y=\'10\' width=\'10\' height=\'10\' fill=\'%23e5e7eb\'/%3E%3Crect x=\'10\' width=\'10\' height=\'10\' fill=\'%23ffffff\'/%3E%3Crect y=\'10\' width=\'10\' height=\'10\' fill=\'%23ffffff\'/%3E%3C/svg%3E")';
const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const VEHICLE_TYPE_OPTIONS = [
    { value: "New", label: "New" },
    { value: "DemoLoaner", label: "Demo/Loaner" },
] as const;

const formatVehicleType = (vehicleType?: string | null) =>
    vehicleType === "DemoLoaner" ? "Demo/Loaner" : "New";

const renderDescription = (description: string, mileagePerYear: string) => {
    const mileage = mileagePerYear.trim();
    return description.replace(
        new RegExp(escapeRegExp(MILES_PER_YEAR_PLACEHOLDER), "g"),
        mileage ? `${mileage} miles/year` : MILES_PER_YEAR_PLACEHOLDER
    );
};

// --- Helper functions for cropping ---
const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    // Now this correctly uses the native browser Image constructor
    const image = new Image(); 
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

const getCroppedCanvas = async (imageSrc: string, pixelCrop: Area): Promise<HTMLCanvasElement> => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2d context');

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return canvas;
};

function LeaseForm({
    mode,
    initialListing,
    onCancel,
    onSaved,
    hideHeader,
    compact,
}: {
    mode: "create" | "edit";
    initialListing?: any | null;
    onCancel: () => void;
    onSaved: () => Promise<void>;
    hideHeader?: boolean;
    compact?: boolean;
}) {
    const isEdit = mode === "edit";
    const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [existingMainImageUrl, setExistingMainImageUrl] = useState<string | null>(null);
    const [mainImageFile, setMainImageFile] = useState<File | null>(null);
    const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
    const [existingSubImages, setExistingSubImages] = useState<string[]>([]);
    const [newSubImageFiles, setNewSubImageFiles] = useState<File[]>([]);
    const [newSubImagePreviews, setNewSubImagePreviews] = useState<string[]>([]);

    // Crop Modal States
    const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
    const [cropTarget, setCropTarget] = useState<'main' | 'sub'>('main');
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [isProcessingImage, setIsProcessingImage] = useState(false);

    const [formData, setFormData] = useState<LeaseFormFields>({ ...initialForm });

    useEffect(() => {
        if (!isEdit || !initialListing) return;
        const L = initialListing;
        const initialMileage = L.mileagePerYear?.toString() || "";
        const initialDescription = initialMileage
            ? (L.description || DEFAULT_DESCRIPTION).replace(
                  new RegExp(`\\b${escapeRegExp(initialMileage)}\\s*miles\\/year\\b`, "i"),
                  MILES_PER_YEAR_PLACEHOLDER
              )
            : (L.description || DEFAULT_DESCRIPTION);

        setFormData({
            year: L.year?.toString() || "",
            make: L.make || "",
            model: L.model || "",
            trim: L.trim || "",
            vehicleType: L.vehicleType === "DemoLoaner" ? "DemoLoaner" : "New",
            monthlyPayment: L.monthlyPayment?.toString() || "",
            dueAtSigning: L.dueAtSigning?.toString() || "",
            leaseTermMonths: L.leaseTermMonths?.toString() || "",
            mileagePerYear: initialMileage,
            currentMiles: L.currentMiles?.toString() ?? "0",
            dealsAvailable: L.dealsAvailable || "",
            description: initialDescription,
            disclaimer: L.disclaimer || "",
        });

        let mainImg: string | null = null;
        let subImgs: string[] = [];
        if (L.photos && Array.isArray(L.photos) && L.photos.length > 0) {
            mainImg = L.photos[0];
            subImgs = L.photos.slice(1);
        }

        setExistingMainImageUrl(mainImg);
        setMainImagePreview(mainImg);
        setExistingSubImages(subImgs);
        setMainImageFile(null);
        setNewSubImageFiles([]);
        setNewSubImagePreviews([]);
    }, [isEdit, initialListing]);

    const currentYear = useMemo(() => new Date().getFullYear(), []);
const yearOptions = useMemo(
    () => Array.from(
        { length: 2030 - (currentYear - 39) + 1 },
        (_, i) => String(2030 - i)
    ),
    [currentYear]
);

    const allowIntegerInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const allowed = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'];
        if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
        if (!/^[0-9]$/.test(e.key)) e.preventDefault();
    };

    const allowDecimalInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const allowed = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'];
        if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
        if (e.key === '.') {
            if ((e.currentTarget as HTMLInputElement).value.includes('.')) {
                e.preventDefault();
            }
            return;
        }
        if (!/^[0-9]$/.test(e.key)) e.preventDefault();
    };

    const handlePasteInteger = (e: React.ClipboardEvent<HTMLInputElement>) => {
        const paste = e.clipboardData.getData('text');
        if (!/^\d+$/.test(paste)) e.preventDefault();
    };

    const handlePasteDecimal = (e: React.ClipboardEvent<HTMLInputElement>) => {
        const paste = e.clipboardData.getData('text');
        if (!/^\d*(\.\d*)?$/.test(paste)) e.preventDefault();
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        if (name === "description") {
            const mileage = formData.mileagePerYear.trim();
            const normalizedDescription = mileage
                ? value.replace(
                      new RegExp(`\\b${escapeRegExp(mileage)}\\s*miles\\/year\\b`, "gi"),
                      `${MILES_PER_YEAR_PLACEHOLDER} miles/year`
                  )
                : value;
            setFormData((p) => ({ ...p, description: normalizedDescription }));
            return;
        }
        setFormData((p) => ({ ...p, [name]: value }));
    };

    const safeRevoke = (url: string | null) => {
        if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
    };

    const closeCropModal = () => {
        if (cropImageSrc && cropImageSrc.startsWith('blob:')) {
            URL.revokeObjectURL(cropImageSrc);
        }
        setCropImageSrc(null);
    };

    const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (f.size > MAX_IMAGE_SIZE) {
            alert("File too large! Maximum size is 2MB.");
            return;
        }
        
        const objectUrl = URL.createObjectURL(f);
        setCropImageSrc(objectUrl);
        setCropTarget('main');
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        
        e.target.value = ''; // Reset input
    };

    const handleSubImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (f.size > MAX_IMAGE_SIZE) {
            alert("File too large! Maximum size is 2MB.");
            return;
        }
        
        const objectUrl = URL.createObjectURL(f);
        setCropImageSrc(objectUrl);
        setCropTarget('sub');
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        
        e.target.value = ''; // Reset input
    };

    const handleCropConfirm = async () => {
        if (!cropImageSrc || !croppedAreaPixels) return;
        setIsProcessingImage(true);
        
        try {
            // 1. Crop the image
            const canvas = await getCroppedCanvas(cropImageSrc, croppedAreaPixels);
            const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob((b) => {
                    if (b) resolve(b);
                    else reject(new Error('Canvas is empty'));
                }, 'image/png');
            });
            
            const croppedFile = new File([blob], `cropped_${Date.now()}.png`, { type: 'image/png' });
            
            // 2. Remove background
            const bgRemovedBlob = await removeBackground(croppedFile);
            const finalFile = new File([bgRemovedBlob], `nobg_${Date.now()}.png`, { type: 'image/png' });
            const previewUrl = URL.createObjectURL(finalFile);
            
            // 3. Update state
            if (cropTarget === 'main') {
                safeRevoke(mainImagePreview);
                setMainImageFile(finalFile);
                setMainImagePreview(previewUrl);
            } else {
                setNewSubImageFiles((p) => [...p, finalFile]);
                setNewSubImagePreviews((p) => [...p, previewUrl]);
            }
            
            closeCropModal();
        } catch (error) {
            console.error(error);
            alert("Failed to process image. Please try again.");
        } finally {
            setIsProcessingImage(false);
        }
    };

    const removeExistingSubImage = (idx: number) => setExistingSubImages((p) => p.filter((_, i) => i !== idx));
    
    const removeNewSubImage = (idx: number) => {
        safeRevoke(newSubImagePreviews[idx]);
        setNewSubImageFiles((p) => p.filter((_, i) => i !== idx));
        setNewSubImagePreviews((p) => p.filter((_, i) => i !== idx));
    };

    const removeMainImage = () => {
        setMainImageFile(null);
        safeRevoke(mainImagePreview);
        setMainImagePreview(null);
        setExistingMainImageUrl(null);
    };

    const uploadFile = async (file: File) => {
        return uploadToSupabase(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!mainImagePreview) {
            alert("Main image is required");
            return;
        }
        if (!formData.year) {
            alert("Year is required");
            return;
        }
        if (!formData.make.trim()) {
            alert("Make is required");
            return;
        }
        if (!formData.model.trim()) {
            alert("Model is required");
            return;
        }
        if (!formData.trim.trim()) {
            alert("Trim is required");
            return;
        }
        if (!formData.monthlyPayment) {
            alert("Monthly Payment is required");
            return;
        }

        setIsSubmitting(true);
        try {
            let mainUrl = existingMainImageUrl || "";
            if (mainImageFile) mainUrl = await uploadFile(mainImageFile);

            const uploadedNewSub: string[] = [];
            for (const f of newSubImageFiles) {
                const url = await uploadFile(f);
                uploadedNewSub.push(url);
            }

            const combined = [...existingSubImages, ...uploadedNewSub].filter(Boolean);
            const photos = mainUrl ? [mainUrl, ...combined] : combined;

            const payload: any = {
                year: formData.year ? parseInt(formData.year, 10) : 0,
                make: formData.make,
                model: formData.model,
                trim: formData.trim || null,
                vehicleType: formData.vehicleType || "New",
                monthlyPayment: formData.monthlyPayment ? parseFloat(formData.monthlyPayment) : 0,
                dueAtSigning: formData.dueAtSigning ? parseFloat(formData.dueAtSigning) : 0,
                leaseTermMonths: formData.leaseTermMonths ? parseInt(formData.leaseTermMonths, 10) : 0,
                mileagePerYear: formData.mileagePerYear ? parseInt(formData.mileagePerYear, 10) : 0,
                currentMiles: formData.currentMiles ? parseInt(formData.currentMiles, 10) : 0,
                dealsAvailable: formData.dealsAvailable || null,
                description: renderDescription(formData.description || "", formData.mileagePerYear) || null,
                photos,
                disclaimer: formData.disclaimer || null,
            };

            if (!isEdit) {
                payload.status = 'Pending';
            }

            if (isEdit && initialListing?.id) {
                await updateLeaseListing(String(initialListing.id), payload);
                alert("Lease listing updated");
            } else {
                await submitLeaseListing(payload);
                alert("Lease listing created");
            }

            await onSaved();
        } catch (err: any) {
            const msg = String(err?.message || err || "").toLowerCase();
            if (msg.includes("unauthorized")) {
                alert("Your session expired. Please log in again.");
                if (typeof window !== "undefined") window.location.href = "/Auth/login";
            } else {
                alert("Error: " + (err?.message || String(err)));
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={`${compact ? "rounded-xl border border-slate-200" : "rounded-2xl border border-slate-200"} overflow-hidden bg-white`}>
            {!hideHeader && (
                <div className="bg-[#7800B0] px-8 py-6">
                    <div className="flex items-center gap-3">
                        <Car className="w-6 h-6 text-white" />
                        <h2 className="text-2xl font-bold text-white">{isEdit ? "Edit Lease" : "Create Lease Listing"}</h2>
                    </div>
                    <p className="text-purple-100 mt-2">{isEdit ? "Update your lease listing" : "Fill in details to create a lease listing"}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className={`${compact ? "p-6 space-y-6" : "p-8 space-y-8"}`}>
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
                                        <div 
                                            className="relative w-full h-48 rounded-lg overflow-hidden" 
                                            style={{ backgroundImage: CHECKERBOARD_BG }}
                                        >
                                            <NextImage src={mainImagePreview} alt="Main Vehicle" fill className="object-contain" />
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
                                        style={{ backgroundImage: CHECKERBOARD_BG }}
                                    >
                                        <NextImage src={img} alt={`Existing ${idx + 1}`} fill className="object-contain" />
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
                                        style={{ backgroundImage: CHECKERBOARD_BG }}
                                    >
                                        <NextImage src={img} alt={`New ${idx + 1}`} fill className="object-contain" />
                                        <button
                                            type="button"
                                            onClick={() => removeNewSubImage(idx)}
                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                                <label className="aspect-square border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-purple-400 hover:bg-purple-50">
                                    <Plus className="w-6 h-6 text-slate-400" />
                                    <input type="file" accept="image/*" onChange={handleSubImageChange} className="hidden" />
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <FileText className="w-5 h-5 text-[#7800B0]" />
                        <h3 className="text-lg font-semibold text-slate-900">Lease Details</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-800">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Year *</label>
                            <select name="year" value={formData.year} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                <option value="">Select year</option>
                                {yearOptions.map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Make *</label>
                            <input name="make" value={formData.make} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Model *</label>
                            <input name="model" value={formData.model} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Trim *</label>
                            <input name="trim" value={formData.trim} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Vehicle Type *</label>
                            <select
                                name="vehicleType"
                                value={formData.vehicleType}
                                onChange={handleInputChange}
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            >
                                {VEHICLE_TYPE_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Monthly Payment *</label>
                            <input
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0"
                                name="monthlyPayment"
                                value={formData.monthlyPayment}
                                onChange={handleInputChange}
                                onKeyDown={allowDecimalInput}
                                onPaste={handlePasteDecimal}
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Total Due at Signing *</label>
                            <input
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0"
                                name="dueAtSigning"
                                value={formData.dueAtSigning}
                                onChange={handleInputChange}
                                onKeyDown={allowDecimalInput}
                                onPaste={handlePasteDecimal}
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font medium">Lease Term (months) *</label>
                            <input
                                type="number"
                                inputMode="numeric"
                                step="1"
                                min="0"
                                name="leaseTermMonths"
                                value={formData.leaseTermMonths}
                                onChange={handleInputChange}
                                onKeyDown={allowIntegerInput}
                                onPaste={handlePasteInteger}
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Mileage / year *</label>
                            <input
                                type="number"
                                inputMode="numeric"
                                step="1"
                                min="0"
                                name="mileagePerYear"
                                value={formData.mileagePerYear}
                                onChange={handleInputChange}
                                onKeyDown={allowIntegerInput}
                                onPaste={handlePasteInteger}
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Current Miles</label>
                            <input
                                type="number"
                                inputMode="numeric"
                                step="1"
                                min="0"
                                name="currentMiles"
                                value={formData.currentMiles}
                                onChange={handleInputChange}
                                onKeyDown={allowIntegerInput}
                                onPaste={handlePasteInteger}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Deals Available</label>
                            <input name="dealsAvailable" value={formData.dealsAvailable} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                        </div>

                        <div className="md:col-span-3">
                            <label className="text-sm font-medium">Description</label>
                            <textarea
                                name="description"
                                value={renderDescription(formData.description, formData.mileagePerYear)}
                                onChange={handleInputChange}
                                rows={3}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="md:col-span-3">
                            <label className="text-sm font-medium">Disclaimer</label>
                            <input name="disclaimer" value={formData.disclaimer} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4 pt-6 border-t border-slate-200">
                    <button type="button" onClick={onCancel} className="px-6 py-3 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50">Cancel</button>
                    <button 
                        type="submit" 
                        disabled={isSubmitting || isProcessingImage} 
                        className="bg-[#7800B0] hover:bg-transparent border-2 border-[#7800B0] hover:text-[#7800B0] text-white font-semibold px-8 py-3 rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (isEdit ? "Updating..." : "Creating...") : (isEdit ? "Update Lease" : "Create Lease")}
                    </button>
                </div>
            </form>

            {/* --- CROP MODAL --- */}
            {cropImageSrc && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden">
                        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-slate-900">Crop Image</h3>
                            <button 
                                onClick={() => !isProcessingImage && closeCropModal()} 
                                className="text-slate-400 hover:text-slate-600 disabled:opacity-50" 
                                disabled={isProcessingImage}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="relative w-full h-80 md:h-96 bg-slate-900 rounded-lg overflow-hidden mb-4">
                                {isProcessingImage ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-10">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
                                        <p className="text-white font-medium">Processing Image...</p>
                                    </div>
                                ) : null}
                                <Cropper
                                    image={cropImageSrc}
                                    crop={crop}
                                    zoom={zoom}
                                    aspect={1.5} // 2 width : 1 height (1h 2w)
                                    onCropChange={setCrop}
                                    onZoomChange={setZoom}
                                    onCropComplete={(croppedArea, croppedAreaPixels) => setCroppedAreaPixels(croppedAreaPixels)}
                                />
                            </div>
                            <div className="flex items-center gap-4 mb-6">
                                <span className="text-sm font-medium text-slate-600 min-w-[40px]">Zoom</span>
                                <input 
                                    type="range" 
                                    min={1} 
                                    max={3} 
                                    step={0.05} 
                                    value={zoom} 
                                    onChange={(e) => setZoom(Number(e.target.value))} 
                                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#7800B0]"
                                    disabled={isProcessingImage}
                                />
                            </div>
                            <div className="flex justify-end gap-3">
                                <button 
                                    type="button"
                                    onClick={closeCropModal} 
                                    disabled={isProcessingImage}
                                    className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="button"
                                    onClick={handleCropConfirm} 
                                    disabled={isProcessingImage} 
                                    className="px-5 py-2.5 bg-[#7800B0] text-white font-medium rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isProcessingImage ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            Processing...
                                        </>
                                    ) : (
                                        'Save'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function LeaseListingManagement() {
    const { profile, loading: authLoading } = useAuth();
    const [listings, setListings] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [brokerListingLimit, setBrokerListingLimit] = useState<number | null>(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingListing, setEditingListing] = useState<any | null>(null);

    const profileBrokerListingLimitRaw = profile?.brokerListingLimit ?? profile?.broker_listing_limit;
    const profileBrokerListingLimit =
        profileBrokerListingLimitRaw === undefined || profileBrokerListingLimitRaw === null
            ? null
            : Number(profileBrokerListingLimitRaw);
    const brokerLimitFromProfile = Number.isFinite(profileBrokerListingLimit) ? profileBrokerListingLimit : null;
    const effectiveBrokerListingLimit = brokerLimitFromProfile ?? brokerListingLimit;
    const isLeaseListingLimitExceeded =
        effectiveBrokerListingLimit !== null && listings.length >= effectiveBrokerListingLimit;

    useEffect(() => {
        if (isLeaseListingLimitExceeded) {
            setShowCreateForm(false);
            setEditingListing(null);
        }
    }, [isLeaseListingLimitExceeded]);

    useEffect(() => {
        if (brokerLimitFromProfile !== null) {
            setBrokerListingLimit(brokerLimitFromProfile);
            return;
        }

        if (authLoading) return;

        (async () => {
            try {
                const brokerProfile = await getBrokerProfile();
                const rawLimit = brokerProfile?.brokerListingLimit ?? brokerProfile?.broker_listing_limit;
                if (rawLimit === undefined || rawLimit === null) {
                    setBrokerListingLimit(null);
                    return;
                }
                const parsedLimit = Number(rawLimit);
                setBrokerListingLimit(Number.isFinite(parsedLimit) ? parsedLimit : null);
            } catch {
                setBrokerListingLimit(null);
            }
        })();
    }, [authLoading, brokerLimitFromProfile]);

    const loadListings = async () => {
        setLoading(true);
        try {
            const listingsData = await fetchMyLeaseListings();
            setListings(Array.isArray(listingsData) ? listingsData : []);
        } catch (e: any) {
            if (typeof window !== "undefined" && String(e?.message || "").toLowerCase().includes("unauthorized")) {
                window.location.href = "/Auth/login";
                return;
            }
            alert("Failed to load lease listings: " + (e?.message || "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadListings();
    }, []);

    const handleDeleteListing = async (listingId: string) => {
        const confirmed = window.confirm("Are you sure you want to delete this lease listing?");
        if (!confirmed) return;
        try {
            await deleteLeaseListing(String(listingId));
            await loadListings();
            alert("Lease deleted!");
        } catch (err: any) {
            if (String(err?.message || "").toLowerCase().includes("unauthorized")) {
                if (typeof window !== "undefined") window.location.href = "/Auth/login";
            } else {
                alert("Failed to delete lease: " + (err?.message || String(err)));
            }
        }
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Lease Listings</h1>
                        <p className="text-slate-600">Manage your lease inventory and create new lease offers</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        {isLeaseListingLimitExceeded && (
                            <p className="max-w-sm text-right text-sm font-medium text-red-600">
                                Your limit of lease listings is exceeded.
                            </p>
                        )}
                        {brokerListingLimit !== null && (
                            <p className="text-right text-xs text-slate-500">
                                {listings.length} of {brokerListingLimit} lease listings used
                            </p>
                        )}
                        <button
                            onClick={() => {
                                if (isLeaseListingLimitExceeded) return;
                                setEditingListing(null);
                                setShowCreateForm(true);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            disabled={isLeaseListingLimitExceeded}
                            title={isLeaseListingLimitExceeded ? "Your limit of lease listings is exceeded." : undefined}
                            aria-disabled={isLeaseListingLimitExceeded}
                            className={`bg-[#7800B0] text-white border-2 border-[#7800B0] font-semibold px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 ${isLeaseListingLimitExceeded ? "cursor-not-allowed opacity-50 pointer-events-none" : "hover:shadow-xl hover:bg-transparent hover:text-[#7800B0]"}`}
                        >
                            <Plus className="w-5 h-5" />
                            Add Lease Listing
                        </button>
                    </div>
                </div>

                {showCreateForm && (
                    <LeaseForm
                        mode={editingListing ? "edit" : "create"}
                        initialListing={editingListing}
                        onCancel={() => setShowCreateForm(false)}
                        onSaved={async () => {
                            await loadListings();
                            setShowCreateForm(false);
                        }}
                    />
                )}

                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-200">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">Your Lease Listings</h2>
                    </div>
                    <div className="p-6">
                        {loading ? (
                            <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div></div>
                        ) : listings.length === 0 ? (
                            <div className="text-center py-12">
                                <Car className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">No lease listings yet</h3>
                                <p className="text-slate-500">Create your first lease listing to get started.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-200">
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Vehicle</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Payment</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Term</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Mileage / Year</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Current Miles</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Status</th>
                                            <th className="text-right py-3 px-4 font-semibold text-slate-900">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {listings.map((l) => {
                                            const id = String(l.id);
                                            const mainImg = Array.isArray(l.photos) && l.photos.length > 0 ? l.photos[0] : "/placeholder.svg";
                                            return (
                                                <tr key={id} className="border-b border-gray-300 hover:bg-slate-50 text-gray-800">
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-20 h-14 rounded overflow-hidden">
                                                                <img src={mainImg} alt="vehicle" className="object-cover w-full h-full" />
                                                            </div>
                                                            <div>
                                                                <div className="font-semibold text-slate-900">{l.year} {l.make} {l.model} {l.trim || ""}</div>
                                                                <div className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                                                    {formatVehicleType(l.vehicleType)}
                                                                </div>
                                                                <div className="text-sm text-slate-500">{l.dealsAvailable || ""}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4">${Number(l.monthlyPayment || 0).toLocaleString()}</td>
                                                    <td className="py-3 px-4">{l.leaseTermMonths} mo</td>
                                                    <td className="py-3 px-4">{l.mileagePerYear || "—"}</td>
                                                    <td className="py-3 px-4">{Number(l.currentMiles ?? 0).toLocaleString()}</td>
                                                    <td className="py-3 px-4">
                                                        {l.status ? (
                                                            <span
                                                                className={`px-3 py-1 rounded-full text-sm font-medium ${l.status === "Active"
                                                                    ? "bg-green-100 text-green-800"
                                                                    : l.status === "Pending"
                                                                        ? "bg-yellow-100 text-yellow-800"
                                                                        : l.status === "Archived"
                                                                            ? "bg-red-100 text-red-800"
                                                                            : "bg-slate-100 text-slate-800"
                                                                    }`}
                                                            >
                                                                {l.status}
                                                            </span>
                                                        ) : (
                                                            <span className="text-slate-400">—</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-right">
                                                        <div className="inline-flex gap-2">
                                                            <button onClick={() => { setEditingListing(l); setShowCreateForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-2" title="Edit">
                                                                <Edit className="w-4 h-4" />
                                                            </button>
                                                            <button onClick={() => handleDeleteListing(id)} className="p-2" title="Delete">
                                                                <Trash2 className="w-4 h-4 text-red-600" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

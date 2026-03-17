"use client";

import { useEffect, useState } from "react";
import {
  FaStar,
  FaMapMarkerAlt,
  FaEnvelope,
  FaPhone,
  FaHeart,
  FaCommentDots,
  FaShareAlt,
  FaTimes, // close icon
} from "react-icons/fa";

interface ProfileSectionProps {
  name?: string;
  profile_picture?: string;
  // some pages use camelCase `profileImage` — accept either
  profileImage?: string;
  phone?: string;
  // public/display fields
  fakePhone?: string;
  fake_phone?: string;
  address?: string;
  description?: string;
  email?: string;
  isLoading?: boolean;
  error?: string | null;
}

export default function ProfileSection({
  name,
  profile_picture,
  profileImage,
  phone,
  email,
  description,
  fakePhone,
  fake_phone,
  address,
  isLoading = false,
  error = null,
}: ProfileSectionProps) {
  // Debug: log incoming props to ensure data is passed correctly
  if (typeof window !== 'undefined') {
    // only log in browser to avoid server noise
    // eslint-disable-next-line no-console
    console.log('ProfileSection props:', { name, phone, fakePhone, fake_phone, description, address, email });
  }
  const [liked, setLiked] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  // Static placeholders (used as fallbacks)
  const location = address || "Street 3, Arizona";
  const rating = 5.0;
  const bio =
    "Creative designer passionate about user experience and modern aesthetics. Always exploring new design trends.";

  const renderStars = (r: number) =>
    Array.from({ length: 5 }, (_, i) => (
      <FaStar
        key={i}
        className={`w-4 h-4 ${i < Math.floor(r) ? "text-amber-400 fill-amber-400" : "text-gray-300 fill-gray-300"
          }`}
      />
    ));

  const skeletonText = " ";
  const showData = !isLoading && !error;

  // Close modal on ESC
  useEffect(() => {
    if (!showImageModal) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowImageModal(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showImageModal]);

  return (
    <div className="w-full mx-auto bg-[#EFE3F5]">
      <div className="max-w-7xl mx-auto overflow-hidden">
        {/* Header */}
        <div className="h-24">
          <div className=""></div>
        </div>

        <div className="relative px-6 pb-6 -mt-12">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0 self-center md:self-start">
              <div className="relative group">
                <div
                  onClick={() => showData && setShowImageModal(true)}
                  className={`w-34 h-34 rounded-full  border-[#7800B0] shadow-lg overflow-hidden bg-gray-100 transition-transform duration-300 ${isLoading ? "animate-pulse cursor-default" : "cursor-pointer"
                    }`}
                >
                  {showData ? (
                    <img
                      src={(profileImage || profile_picture) ?? "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp"}
                      alt={`${name ?? "Dealer"}'s profile picture`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200" />
                  )}
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 space-y-4">
              {/* Name & actions */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  {showData ? (
                    <h2 className="text-2xl font-bold text-gray-900">{name}</h2>
                  ) : (
                    <div className="h-7 w-56 rounded-md bg-gray-200 animate-pulse" aria-hidden>
                      {skeletonText}
                    </div>
                  )}
                </div>

                {/* <div className="flex items-center gap-2">
                  <button
                    disabled={!showData}
                    onClick={() => setLiked((v) => !v)}
                    className={`p-2 border border-gray-300 rounded-lg transition-all duration-200 ${!showData ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"
                      }`}
                  >
                    <FaHeart
                      className={`w-4 h-4 ${liked ? "text-red-600 fill-red-600" : "text-gray-600"}`}
                    />
                  </button>

                  <button
                    disabled={!showData}
                    className={`p-2 border border-gray-300 rounded-lg transition-all duration-200 ${!showData ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"
                      }`}
                  >
                    <FaCommentDots className="w-4 h-4 text-gray-600" />
                  </button>

                  <button
                    disabled={!showData}
                    className={`p-2 border border-gray-300 rounded-lg transition-all duration-200 ${!showData ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"
                      }`}
                  >
                    <FaShareAlt className="w-4 h-4 text-gray-600" />
                  </button>
                </div> */}
              </div>

              {/* Error banner (non-blocking) */}
              {error && !isLoading && (
                <div className="rounded-md bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
                  {error}
                </div>
              )}

              {/* Bio */}
              {showData ? (
                <>
                  <p className="text-gray-600 leading-relaxed">{description ?? bio}</p>

                  {/* Debug helper: show raw incoming props when key fields are missing */}
                  {(!description || !(fakePhone || fake_phone || phone)) && (
                    <details className="mt-3 bg-gray-50 border border-gray-100 p-3 rounded text-xs text-gray-600">
                      <summary className="cursor-pointer font-medium text-gray-700">Debug: show received dealer data</summary>
                      <pre className="mt-2 whitespace-pre-wrap">{JSON.stringify({ name, phone, fakePhone, fake_phone, description, address, email, profileImage, profile_picture }, null, 2)}</pre>
                    </details>
                  )}
                </>
              ) : (
                <div className="space-y-2">
                  <div className="h-4 w-full max-w-[38rem] rounded bg-gray-200 animate-pulse">
                    {skeletonText}
                  </div>
                  <div className="h-4 w-5/6 rounded bg-gray-200 animate-pulse">
                    {skeletonText}
                  </div>
                  <div className="h-4 w-4/6 rounded bg-gray-200 animate-pulse">
                    {skeletonText}
                  </div>
                </div>
              )}

              {/* Contact */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FaMapMarkerAlt className="w-4 h-4 text-[#7800B0]" />
                  {showData ? (
                    <span>{location}</span>
                  ) : (
                    <span className="h-4 w-40 rounded bg-gray-200 animate-pulse inline-block">
                      {skeletonText}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FaEnvelope className="w-4 h-4 text-[#7800B0]" />
                  {showData ? (
                    <span>{email || "—"}</span>
                  ) : (
                    <span className="h-4 w-52 rounded bg-gray-200 animate-pulse inline-block">
                      {skeletonText}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FaPhone className="w-4 h-4 text-[#7800B0]" />
                  {showData ? (
                    <span>{(fakePhone || fake_phone || phone) || "—"}</span>
                  ) : (
                    <span className="h-4 w-32 rounded bg-gray-200 animate-pulse inline-block">
                      {skeletonText}
                    </span>
                  )}
                </div>
              </div>

              {/* Rating */}
              {/* <div className="flex items-center gap-3 pt-2">
                {showData ? (
                  <>
                    <div className="flex items-center gap-1">{renderStars(rating)}</div>
                    <span className="text-sm font-medium text-gray-900">{rating.toFixed(1)}</span>
                    <span className="px-2 py-1 text-xs font-medium bg-[#7800B0] text-white rounded-full">
                      Verified
                    </span>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-28 rounded bg-gray-200 animate-pulse">{skeletonText}</div>
                    <div className="h-5 w-20 rounded-full bg-gray-200 animate-pulse">{skeletonText}</div>
                  </div>
                )}
              </div> */}
            </div>
          </div>

          {/* Optional: thin loading bar at top while fetching */}
          {isLoading && (
            <div className="absolute left-0 right-0 top-0 h-0.5">
              <div className="h-full w-1/3 bg-[#7800B0] animate-[loadingbar_1.2s_ease-in-out_infinite] rounded-full" />
              <style jsx>{`
                @keyframes loadingbar {
                  0% {
                    transform: translateX(-100%);
                  }
                  50% {
                    transform: translateX(100%);
                  }
                  100% {
                    transform: translateX(300%);
                  }
                }
              `}</style>
            </div>
          )}
        </div>
      </div>

      {/* --- Image Modal (circular, small) --- */}
      {showImageModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowImageModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative"
          >
            {/* Close button */}
            <button
              aria-label="Close"
              onClick={() => setShowImageModal(false)}
              className="absolute -top-3 -right-3 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
            >
              <FaTimes className="w-4 h-4 text-gray-700" />
            </button>

            {/* Circular image */}
            <div className="w-44 h-44 md:w-72 md:h-72 rounded-full overflow-hidden shadow-2xl animate-[zoomIn_.18s_ease]">
              <img
                src={(profileImage || profile_picture) ?? "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp"}
                alt={`${name ?? "Dealer"}'s profile enlarged`}
                className="w-full h-full object-cover"
              />
            </div>

            {/* tiny keyframe for pop-in */}
            <style jsx>{`
              @keyframes zoomIn {
                0% { transform: scale(0.9); opacity: 0; }
                100% { transform: scale(1); opacity: 1; }
              }
            `}</style>
          </div>
        </div>
      )}
    </div>
  );
}

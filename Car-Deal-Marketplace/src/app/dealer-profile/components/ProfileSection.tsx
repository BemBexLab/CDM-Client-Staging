// "use client";

// import { useEffect, useState, useRef } from "react";
// import {
//   FaStar,
//   FaMapMarkerAlt,
//   FaEnvelope,
//   FaPhone,
//   FaHeart,
//   FaCommentDots,
//   FaShareAlt,
//   FaTimes, // close icon
// } from "react-icons/fa";

// interface ProfileSectionProps {
//   name?: string;
//   profile_picture?: string;
//   // some pages use camelCase `profileImage` — accept either
//   profileImage?: string;
//   phone?: string;
//   // public/display fields
//   fakePhone?: string;
//   fake_phone?: string;
//   address?: string;
//   description?: string;
//   email?: string;
//   isLoading?: boolean;
//   error?: string | null;
// }

// export default function ProfileSection({
//   name,
//   profile_picture,
//   profileImage,
//   phone,
//   email,
//   description,
//   fakePhone,
//   fake_phone,
//   address,
//   isLoading = false,
//   error = null,
// }: ProfileSectionProps) {
//   // Debug: log incoming props to ensure data is passed correctly
//   if (typeof window !== 'undefined') {
//     // only log in browser to avoid server noise
//     // eslint-disable-next-line no-console
//     console.log('ProfileSection props:', { name, phone, fakePhone, fake_phone, description, address, email });
//   }
//   const [liked, setLiked] = useState(false);
//   const [showImageModal, setShowImageModal] = useState(false);
//   const [readMore, setReadMore] = useState(false);
//   const [copied, setCopied] = useState(false);
//   const [showShareDialog, setShowShareDialog] = useState(false);
//   const shareButtonRef = useRef<HTMLButtonElement | null>(null);
//   const shareDialogRef = useRef<HTMLDivElement | null>(null);
//   const [pageUrl, setPageUrl] = useState("");

//   // Static placeholders (used as fallbacks)
//   const location = address || "Street 3, Arizona";
//   const rating = 5.0;
//   const bio =
//     "Creative designer passionate about user experience and modern aesthetics. Always exploring new design trends.";

//   const currentPhone = (fakePhone || fake_phone || phone) || "";

//   const handleCopyPhone = async () => {
//     if (!currentPhone || typeof navigator === "undefined" || !navigator.clipboard) return;
//     try {
//       await navigator.clipboard.writeText(currentPhone);
//       setCopied(true);
//       setTimeout(() => setCopied(false), 1800);
//     } catch (e) {
//       // ignore
//     }
//   };

//   const handleShare = async () => {
//     if (typeof window === "undefined") return;
//     const shareData = {
//       title: name || "Dealer",
//       text: `${name || "Dealer"} on Car Deal Marketplace`,
//       url: window.location.href,
//     };
//     try {
//       // prefer native share
//       // @ts-ignore
//       if (navigator && (navigator as any).share) {
//         // @ts-ignore
//         await navigator.share(shareData);
//         return;
//       }
//       if (navigator && navigator.clipboard) {
//         await navigator.clipboard.writeText(shareData.url || "");
//         setCopied(true);
//         setTimeout(() => setCopied(false), 1800);
//       }
//     } catch (e) {
//       // ignore
//     }
//   };

//   const handleCopyPageLink = async () => {
//     if (!pageUrl || typeof navigator === "undefined" || !navigator.clipboard) return;
//     try {
//       await navigator.clipboard.writeText(pageUrl);
//       setCopied(true);
//       // show quick alert to the user
//       if (typeof window !== "undefined") window.alert("Link copied to clipboard");
//       setTimeout(() => setCopied(false), 1800);
//     } catch (e) {
//       // ignore
//     }
//   };

//   // set page url after mount to avoid hydration mismatch and provide stable value
//   useEffect(() => {
//     if (typeof window !== "undefined") setPageUrl(window.location.href);
//   }, []);

//   // close share dialog on outside click or ESC
//   useEffect(() => {
//     if (!showShareDialog) return;
//     const onDocClick = (e: MouseEvent) => {
//       const target = e.target as Node | null;
//       if (
//         shareDialogRef.current &&
//         !shareDialogRef.current.contains(target) &&
//         shareButtonRef.current &&
//         !shareButtonRef.current.contains(target)
//       ) {
//         setShowShareDialog(false);
//       }
//     };
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") setShowShareDialog(false);
//     };
//     document.addEventListener("click", onDocClick);
//     document.addEventListener("keydown", onKey);
//     return () => {
//       document.removeEventListener("click", onDocClick);
//       document.removeEventListener("keydown", onKey);
//     };
//   }, [showShareDialog]);

//   const renderStars = (r: number) =>
//     Array.from({ length: 5 }, (_, i) => (
//       <FaStar
//         key={i}
//         className={`w-4 h-4 ${i < Math.floor(r) ? "text-amber-400 fill-amber-400" : "text-gray-300 fill-gray-300"
//           }`}
//       />
//     ));

//   const skeletonText = " ";
//   const showData = !isLoading && !error;

//   // Close modal on ESC
//   useEffect(() => {
//     if (!showImageModal) return;
//     const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowImageModal(false);
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [showImageModal]);

//   return (
//     <div className="w-full mx-auto bg-[#EFE3F5]">
//       <div className="max-w-7xl mx-auto overflow-hidden">
//         {/* Header */}
//         <div className="h-24">
//           <div className=""></div>
//         </div>

//         <div className="relative px-6 pb-6 -mt-12">
//           <div className="flex flex-col md:flex-row gap-6">
//             {/* Avatar */}
//             <div className="flex-shrink-0 self-center md:self-start">
//               <div className="relative group">
//                 <div
//                   onClick={() => showData && setShowImageModal(true)}
//                   className={`w-36 h-36 md:w-40 md:h-40 rounded-full overflow-hidden bg-gray-100 shadow-lg transition-transform duration-300 ${isLoading ? "animate-pulse cursor-default" : "cursor-pointer hover:scale-105"
//                     } ring-4 ring-offset-2 ring-white`}
//                 >
//                   {showData ? (
//                     <img
//                       src={(profileImage || profile_picture) ?? "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp"}
//                       alt={`${name ?? "Dealer"}'s profile picture`}
//                       className="w-full h-full object-cover"
//                     />
//                   ) : (
//                     <div className="w-full h-full bg-gray-200" />
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Info */}
//             <div className="flex-1 space-y-4">
//               {/* Name & actions */}
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//                 <div>
//                   {showData ? (
//                     <h2 className="text-2xl font-bold text-gray-900">{name}</h2>
//                   ) : (
//                     <div className="h-7 w-56 rounded-md bg-gray-200 animate-pulse" aria-hidden>
//                       {skeletonText}
//                     </div>
//                   )}
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <div className="relative">
//                     <button
//                       onClick={handleCopyPageLink}
//                       disabled={!showData}
//                       aria-label="Copy page link"
//                       className={`p-2 border border-gray-200 rounded-lg transition-all duration-150 ${!showData ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"
//                         }`}
//                     >
//                       <FaShareAlt className="w-4 h-4 text-gray-600" />
//                     </button>

//                     {showShareDialog && (
//                       <div className="absolute mt-2 bg-white rounded-md shadow-lg p-3 z-50 left-2 right-2 sm:right-0 sm:left-auto sm:w-64">
//                         <div className="text-xs text-gray-600 mb-2">Page link</div>
//                         <div className="flex items-center gap-2">
//                           <input
//                             readOnly
//                             value={typeof window !== 'undefined' ? window.location.href : ''}
//                             className="flex-1 text-xs text-gray-800 bg-gray-50 border border-gray-200 rounded px-2 py-1"
//                           />
//                           <button
//                             onClick={handleCopyPageLink}
//                             className="px-2 py-1 bg-[#7800B0] text-white text-xs rounded"
//                           >
//                             Copy
//                           </button>
//                         </div>
//                         {copied && <div className="mt-2 text-xs text-green-600">Copied</div>}
//                       </div>
//                     )}
//                   </div>

//                   <button
//                     onClick={() => {
//                       if (!showData) return;
//                       if (email) window.location.href = `mailto:${email}`;
//                     }}
//                     disabled={!showData || !email}
//                     aria-label="Email dealer"
//                     className={`p-2 border border-gray-200 rounded-lg transition-all duration-150 ${!showData ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"
//                       }`}
//                   >
//                     <FaEnvelope className="w-4 h-4 text-gray-600" />
//                   </button>



//                   <button
//                     onClick={() => {
//                       if (!showData || !currentPhone) return;
//                       // open phone dialer if available
//                       window.location.href = `tel:${currentPhone}`;
//                     }}
//                     disabled={!showData || !currentPhone}
//                     aria-label="Call dealer"
//                     className={`p-2 border border-gray-200 rounded-lg transition-all duration-150 ${!showData ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"
//                       }`}
//                   >
//                     <FaPhone className="w-4 h-4 text-gray-600" />
//                   </button>
//                 </div>
//               </div>

//               {/* Error banner (non-blocking) */}
//               {error && !isLoading && (
//                 <div className="rounded-md bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
//                   {error}
//                 </div>
//               )}

//               {/* Bio */}
//               <div>
//                 {showData ? (
//                   <p className="text-sm text-gray-700 max-w-2xl">
//                     {description
//                       ? readMore || description.length < 180
//                         ? description
//                         : `${description.slice(0, 180)}...`
//                       : bio}
//                   </p>
//                 ) : (
//                   <div className="h-4 w-96 rounded bg-gray-200 animate-pulse" />
//                 )}

//                 {showData && description && description.length > 180 && (
//                   <button
//                     onClick={() => setReadMore((v) => !v)}
//                     className="mt-2 text-xs text-[#7800B0] font-medium"
//                   >
//                     {readMore ? "Show less" : "Read more"}
//                   </button>
//                 )}
//               </div>


//               {/* Contact */}
//               <div className="space-y-2">
//                 <div className="flex items-center gap-2 text-sm text-gray-600">
//                   <FaMapMarkerAlt className="w-4 h-4 text-[#7800B0]" />
//                   {showData ? (
//                     <span>{location}</span>
//                   ) : (
//                     <span className="h-4 w-40 rounded bg-gray-200 animate-pulse inline-block">
//                       {skeletonText}
//                     </span>
//                   )}
//                 </div>
//                 <div className="flex items-center gap-2 text-sm text-gray-600">
//                   <FaEnvelope className="w-4 h-4 text-[#7800B0]" />
//                   {showData ? (
//                     <span>{email || "—"}</span>
//                   ) : (
//                     <span className="h-4 w-52 rounded bg-gray-200 animate-pulse inline-block">
//                       {skeletonText}
//                     </span>
//                   )}
//                 </div>
//                 <div className="flex items-center gap-2 text-sm text-gray-600">
//                   <FaPhone className="w-4 h-4 text-[#7800B0]" />
//                   {showData ? (
//                     <div className="flex items-center gap-2">
//                       <button
//                         onClick={handleCopyPhone}
//                         className="text-sm text-gray-800 hover:underline"
//                         aria-label="Copy phone number"
//                       >
//                         {(fakePhone || fake_phone || phone) || "—"}
//                       </button>
//                       {copied && (
//                         <span className="text-xs text-green-600">Copied</span>
//                       )}
//                     </div>
//                   ) : (
//                     <span className="h-4 w-32 rounded bg-gray-200 animate-pulse inline-block">
//                       {skeletonText}
//                     </span>
//                   )}
//                 </div>
//               </div>

//               {/* <div className="flex items-center gap-3 pt-2">
//                 {showData ? (
//                   <>
//                     <div className="flex items-center gap-1">{renderStars(rating)}</div>
//                     <span className="text-sm font-medium text-gray-900">{rating.toFixed(1)}</span>
//                     <span className="px-2 py-1 text-xs font-medium bg-[#7800B0] text-white rounded-full">
//                       Verified
//                     </span>
//                   </>
//                 ) : (
//                   <div className="flex items-center gap-2">
//                     <div className="h-4 w-28 rounded bg-gray-200 animate-pulse">{skeletonText}</div>
//                     <div className="h-5 w-20 rounded-full bg-gray-200 animate-pulse">{skeletonText}</div>
//                   </div>
//                 )}
//               </div> */}
//             </div>
//           </div>

//           {/* Optional: thin loading bar at top while fetching */}
//           {isLoading && (
//             <div className="absolute left-0 right-0 top-0 h-0.5">
//               <div className="h-full w-1/3 bg-[#7800B0] animate-[loadingbar_1.2s_ease-in-out_infinite] rounded-full" />
//               <style jsx>{`
//                 @keyframes loadingbar {
//                   0% {
//                     transform: translateX(-100%);
//                   }
//                   50% {
//                     transform: translateX(100%);
//                   }
//                   100% {
//                     transform: translateX(300%);
//                   }
//                 }
//               `}</style>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* --- Image Modal (circular, small) --- */}
//       {showImageModal && (
//         <div
//           role="dialog"
//           aria-modal="true"
//           onClick={() => setShowImageModal(false)}
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="relative"
//           >
//             {/* Close button */}
//             <button
//               aria-label="Close"
//               onClick={() => setShowImageModal(false)}
//               className="absolute -top-3 -right-3 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
//             >
//               <FaTimes className="w-4 h-4 text-gray-700" />
//             </button>

//             {/* Circular image */}
//             <div className="w-44 h-44 md:w-72 md:h-72 rounded-full overflow-hidden shadow-2xl animate-[zoomIn_.18s_ease]">
//               <img
//                 src={(profileImage || profile_picture) ?? "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp"}
//                 alt={`${name ?? "Dealer"}'s profile enlarged`}
//                 className="w-full h-full object-cover"
//               />
//             </div>

//             {/* tiny keyframe for pop-in */}
//             <style jsx>{`
//               @keyframes zoomIn {
//                 0% { transform: scale(0.9); opacity: 0; }
//                 100% { transform: scale(1); opacity: 1; }
//               }
//             `}</style>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


"use client";

import Image from "next/image";
import { useState } from "react";
import { FaMapMarkerAlt, FaPhone } from "react-icons/fa";

interface ProfileSectionProps {
  name?: string;
  profile_picture?: string;
  profileImage?: string;
  phone?: string;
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
  fakePhone,
  fake_phone,
  address,
  description,
  isLoading = false,
  error = null,
}: ProfileSectionProps) {
  const [showFullDescription, setShowFullDescription] = useState(false);

  const dealerName = name || "Dealer Center";
  const dealerPhone = fakePhone || fake_phone || phone || "(0) 123-4567";
  const dealerAddress =
    address ||
    "Lorem Ipsum is simply dummy text. Lorem Ipsum is simply dummy text";
  const dealerDescription =
    description ||
    "Lorem Ipsum Is Simply Dummy Text Of The Printing And Typesetting Industry.";
  const isLongDescription = dealerDescription.length > 200;
  const visibleDescription = showFullDescription
    ? dealerDescription
    : `${dealerDescription.slice(0, 200)}${isLongDescription ? "..." : ""}`;
  const profileSrc =
    profileImage ||
    profile_picture ||
    "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp";

  return (
    <section
      className="relative w-full overflow-hidden bg-[#f3e7fb] bg-cover bg-center bg-no-repeat px-4 py-7 sm:px-6 sm:py-8 lg:px-10 lg:py-9"
      style={{ backgroundImage: "url('/DealerPortal/Rectangle 68.png')" }}
    >

      <div className="relative mx-auto max-w-[1180px]">
        <div className="grid min-h-[330px] items-center gap-10 lg:min-h-[380px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="flex items-center gap-6 sm:gap-7">
            <div className="relative h-[124px] w-[124px] shrink-0 overflow-hidden rounded-full bg-white/80 shadow-[0_16px_36px_rgba(93,53,133,0.18)] sm:h-[198px] sm:w-[198px]">
              {isLoading ? (
                <div className="h-full w-full animate-pulse bg-white/70" />
              ) : (
                <Image
                  src={profileSrc}
                  alt={dealerName}
                  fill
                  className="object-cover grayscale"
                  sizes="148px"
                />
              )}
            </div>

            <div className="max-w-[470px]">
              {isLoading ? (
                <>
                  <div className="h-8 w-32 animate-pulse rounded-full bg-white/70" />
                  <div className="mt-4 h-12 w-72 animate-pulse rounded bg-white/70" />
                  <div className="mt-3 h-5 w-4/5 animate-pulse rounded bg-white/70" />
                  <div className="mt-2 h-5 w-3/5 animate-pulse rounded bg-white/70" />
                  <div className="mt-5 flex gap-3">
                    <div className="h-10 w-36 animate-pulse rounded-full bg-white/70" />
                    <div className="h-10 w-36 animate-pulse rounded-full bg-white/70" />
                  </div>
                </>
              ) : (
                <>
                  <div className="inline-flex h-8 items-center gap-2 rounded-full border border-[#d8bee9] bg-white/78 px-3.5 text-md font-medium text-[#8c14d8] shadow-[0_8px_20px_rgba(105,34,163,0.08)]">
                    <span className="h-2 w-2 rounded-full bg-[#8c14d8]" />
                    Dealer Profile
                  </div>
                  <h1 className="mt-4 text-[36px] font-semibold leading-none tracking-[-0.03em] text-[#2d2434] sm:text-[42px]">
                    {dealerName}
                  </h1>
                  <p className="mt-4 max-w-[430px] text-md leading-[1.7] text-[#4e4655]">
                    {visibleDescription}
                  </p>
                  {isLongDescription && (
                    <button
                      type="button"
                      onClick={() => setShowFullDescription((value) => !value)}
                      className="mt-2 text-sm font-medium text-[#8c14d8] hover:underline"
                    >
                      {showFullDescription ? "See less" : "See more"}
                    </button>
                  )}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="inline-flex h-[38px] min-w-[132px] items-center justify-center rounded-full bg-[#7f11d8] px-6 text-md font-medium text-white shadow-[0_10px_20px_rgba(127,17,216,0.28)] transition hover:bg-[#6f0fc0]"
                    >
                      Contact Dealer
                    </button>
                    <button
                      type="button"
                      className="inline-flex h-[38px] min-w-[132px] items-center justify-center rounded-full border border-[#b566ec] bg-white/84 px-6 text-md font-medium text-[#8c14d8] transition hover:bg-white"
                    >
                      View Inventory
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="justify-self-start lg:justify-self-end">
            <div className="w-full max-w-[460px] rounded-[18px] bg-white px-8 py-7 shadow-[0_20px_40px_rgba(69,27,109,0.18)] backdrop-blur-sm">
              {isLoading ? (
                <>
                  <div className="h-7 w-32 animate-pulse rounded bg-[#f1e8f7]" />
                  <div className="mt-5 h-11 w-full animate-pulse rounded bg-[#f1e8f7]" />
                  <div className="mt-4 h-11 w-full animate-pulse rounded bg-[#f1e8f7]" />
                </>
              ) : (
                <>
                  <h2 className="text-[24px] font-semibold leading-none text-[#2d2434]">
                    Information
                  </h2>
                  <div className="mt-5 space-y-4">
                    <div className="flex items-center gap-4 rounded-[10px]">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8c14d8] text-white">
                        <FaPhone className="h-3.5 w-3.5" />
                      </div>
                      <p className="text-sm text-[#6f6776]">{dealerPhone}</p>
                    </div>

                    <div className="flex items-center gap-4 rounded-[10px]">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8c14d8] text-white">
                        <FaMapMarkerAlt className="h-3.5 w-3.5" />
                      </div>
                      <p className="max-w-[300px] text-sm leading-[1.55] text-[#6f6776]">
                        {dealerAddress}
                      </p>
                    </div>
                  </div>

                  {error && <p className="mt-4 text-xs text-[#b42318]">{error}</p>}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
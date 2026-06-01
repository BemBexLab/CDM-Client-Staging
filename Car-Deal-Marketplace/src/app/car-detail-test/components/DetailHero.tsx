"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const fallbackGalleryImages = [
  "/AllCars/image (2).png",
  "/Home/carcadsimages/image 5 (1).png",
  "/Home/carcadsimages/image 5 (2).png",
  "/Home/carcadsimages/image 5 (3).png",
  "/Home/carcadsimages/image 5 (4).png",
  "/Home/carcadsimages/image 5 (2).png",
  "/Home/carcadsimages/image 5 (3).png",
  "/Home/carcadsimages/image 5 (4).png",
];

const features = [
  {
    label: "Mileage",
    value: "87,231",
    icon: "/AllCars/icons/icon-total-mileage_40eabb5c87e87bc447dfc14f55bbd575bfdb10a978c61a1fb1fad87148f15721 1.png",
  },
  {
    label: "Drivetrain",
    value: "All-Wheel Drive",
    icon: "/AllCars/icons/icon-drivetrain_f0804c486a5d4f46774c035ebc48bfe4e09be5d96eaca300ba5dd49c45695531 1.png",
  },
  {
    label: "Exterior color",
    value: "Basque Red Pearl II",
    icon: "/AllCars/icons/icon-exterior-color_96d64c303267dc97432a987c99f59c5c07c5f4f97d71790738e3c0b72cb534c9 1.png",
  },
  {
    label: "Interior color",
    value: "White (Ivory)",
    icon: "/AllCars/icons/icon-interior-color_4cf9c7f3fdb85e34a8120d38cc38aa9f5c5ed930d542e09979003b0bb79e2483 1.png",
  },
  {
    label: "MPG",
    value: "30 MPG",
    icon: "/AllCars/icons/icon-mpg_47b900286e3916c35a0240c10739bc579fe182dbe3fd64fabeefe9d3071cbd73 1.png",
  },
  {
    label: "Engine",
    value: "190 hp 1.5L I4",
    icon: "/AllCars/icons/icon-engine_340b2adb88d16921896d3f1abbcea040c44f353cd3121297cbbb460336dcc3bf 1.png",
  },
  {
    label: "Fuel type",
    value: "Gasoline",
    icon: "/AllCars/icons/icon-fuel-type_670bab1e0b56aac2d6635a5cb353099061396d70dca9c904ed4d5cf16c704c58 1.png",
  },
  {
    label: "Transmission",
    value: "Automatic",
    icon: "/AllCars/icons/icon-transmission_6d95c32965c640395c6e92981701da6de13a781ab863ce0c190e8a84fb2e5754 1.png",
  },
];

type DetailHeroProps = {
  car?: any | null;
};

const DetailHero = ({ car }: DetailHeroProps) => {
  const [activeImage, setActiveImage] = useState(0);
  const [thumbnailStart, setThumbnailStart] = useState(0);
  const [visibleThumbnailCount, setVisibleThumbnailCount] = useState(5);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [thumbnailMotion, setThumbnailMotion] = useState<"left" | "right" | null>(
    null
  );
  const thumbnailGridClass =
    visibleThumbnailCount === 3
      ? "grid-cols-3"
      : visibleThumbnailCount === 4
        ? "grid-cols-4"
        : "grid-cols-5";
  const thumbnailMotionClass =
    thumbnailMotion === "right"
      ? "animate-[thumbSlideRight_380ms_cubic-bezier(0.22,1,0.36,1)]"
      : thumbnailMotion === "left"
        ? "animate-[thumbSlideLeft_380ms_cubic-bezier(0.22,1,0.36,1)]"
        : "";
  const galleryImages =
    Array.isArray(car?.images) && car.images.length > 0
      ? car.images
        .map((img: any) => (typeof img === "string" ? img : img?.imageUrl))
        .filter(Boolean)
      : fallbackGalleryImages;
  const title = car
    ? `${car.year ?? ""} ${car.make ?? ""} ${car.model ?? ""}`.trim()
    : "2018 Honda CR-V EX-L AWD";
  const location = car?.location || "Inwood, NY (20 mi away)";
  const priceLabel = car?.price
    ? `$${new Intl.NumberFormat("en-US").format(car.price)}`
    : "$17,995";
  const featureValues = {
    Mileage: car?.mileage
      ? new Intl.NumberFormat("en-US").format(car.mileage)
      : "87,231",
    Drivetrain: car?.drivetrain || "All-Wheel Drive",
    "Exterior color": car?.exteriorColor || "Basque Red Pearl II",
    "Interior color": car?.interiorColor || "White (Ivory)",
    MPG: car?.mpg || "30 MPG",
    Engine: car?.engine || "190 hp 1.5L I4",
    "Fuel type": car?.fuelType || "Gasoline",
    Transmission: car?.transmission || "Automatic",
  } as const;

  useEffect(() => {
    setActiveImage(0);
    setThumbnailStart(0);
    setIsLightboxOpen(false);
  }, [car?.id]);

  useEffect(() => {
    const updateVisibleCount = () => {
      if (window.innerWidth < 640) {
        setVisibleThumbnailCount(3);
        return;
      }

      if (window.innerWidth < 1024) {
        setVisibleThumbnailCount(4);
        return;
      }

      setVisibleThumbnailCount(5);
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);

    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  useEffect(() => {
    const nextMaxThumbnailStart = Math.max(
      0,
      galleryImages.length - visibleThumbnailCount
    );

    setThumbnailStart((currentStart) => {
      if (activeImage < currentStart) {
        return activeImage;
      }

      if (activeImage >= currentStart + visibleThumbnailCount) {
        return Math.min(
          activeImage - visibleThumbnailCount + 1,
          nextMaxThumbnailStart
        );
      }

      return Math.min(currentStart, nextMaxThumbnailStart);
    });
  }, [activeImage, visibleThumbnailCount]);

  useEffect(() => {
    if (!thumbnailMotion) return;

    const timeout = window.setTimeout(() => {
      setThumbnailMotion(null);
    }, 380);

    return () => window.clearTimeout(timeout);
  }, [thumbnailMotion]);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsLightboxOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen]);

  const visibleThumbnails = galleryImages.slice(
    thumbnailStart,
    thumbnailStart + visibleThumbnailCount
  );

  const canGoPrevious = activeImage > 0;
  const canGoNext = activeImage < galleryImages.length - 1;

  const goToPreviousImage = () => {
    if (!canGoPrevious) return;
    handleThumbnailClick(activeImage - 1);
  };

  const goToNextImage = () => {
    if (!canGoNext) return;
    handleThumbnailClick(activeImage + 1);
  };

  const handleThumbnailClick = (index: number) => {
    const isFirstVisible = index === thumbnailStart;
    const isLastVisible =
      index === thumbnailStart + visibleThumbnails.length - 1;
    const maxThumbnailStart = Math.max(
      0,
      galleryImages.length - visibleThumbnailCount
    );

    setActiveImage(index);

    setThumbnailStart((currentStart) => {
      if (isLastVisible && currentStart < maxThumbnailStart) {
        setThumbnailMotion("right");
        return Math.min(currentStart + 1, maxThumbnailStart);
      }

      if (isFirstVisible && currentStart > 0) {
        setThumbnailMotion("left");
        return Math.max(currentStart - 1, 0);
      }

      return currentStart;
    });
  };

  return (
    <section className="bg-white px-4 py-10 sm:px-6 lg:px-10">
      <style jsx>{`
        @keyframes thumbSlideRight {
          0% {
            opacity: 0.8;
            transform: translateX(18px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes thumbSlideLeft {
          0% {
            opacity: 0.8;
            transform: translateX(-18px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">
        <div className="w-full max-w-[640px]">
          <div className="relative">
            <button
              type="button"
              onClick={goToPreviousImage}
              disabled={!canGoPrevious}
              className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#2b2531] shadow-[0_6px_18px_rgba(0,0,0,0.14)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={goToNextImage}
              disabled={!canGoNext}
              className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#2b2531] shadow-[0_6px_18px_rgba(0,0,0,0.14)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="relative block aspect-[1.24/1] w-full overflow-hidden rounded-2xl bg-[#f5f0e7] shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition hover:opacity-95"
              aria-label="Open full size image"
            >
              <Image
                src={galleryImages[activeImage]}
                alt={title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 640px"
              />
              <span className="absolute right-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                View Full Image
              </span>
            </button>
          </div>

          <div className="relative mt-4 pb-2">
            {thumbnailStart > 0 && (
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 rounded-l-xl bg-linear-to-r from-white via-white/85 to-white/0 backdrop-blur-[2px]" />
            )}

            {thumbnailStart + visibleThumbnailCount < galleryImages.length && (
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 rounded-r-xl bg-linear-to-l from-white via-white/85 to-white/0 backdrop-blur-[2px]" />
            )}

            <div
              className={`grid w-full gap-3 ${thumbnailGridClass} ${thumbnailMotionClass}`}
            >
              {visibleThumbnails.map((image: string, visibleIndex: number) => {
                const index = thumbnailStart + visibleIndex;

                return (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => handleThumbnailClick(index)}
                    className={`relative aspect-square w-full overflow-hidden rounded-xl border bg-white transition ${activeImage === index
                        ? "border-[#7800B0] ring-2 ring-[#7800B0]/20"
                        : "border-[#e7e2ea]"
                      }`}
                    aria-label={`View vehicle image ${index + 1}`}
                  >
                    <Image
                      src={image}
                      alt={`Vehicle thumbnail ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 639px) 30vw, (max-width: 1023px) 22vw, 120px"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="w-full max-w-[500px] pt-2">
          <div className="space-y-2">
            <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#111111] sm:text-[34px]">
              {title}
            </h1>
            <p className="text-md font-medium text-[#4f4f4f]">
              {location}
            </p>
            <p className="pt-1 text-[32px] font-bold leading-none text-[#7800B0] sm:text-[40px]">
              {priceLabel}
            </p>
          </div>

          <div className="mt-10">
            <h2 className="text-3xl font-semibold text-[#1a1a1a]">Features</h2>

            <div className="mt-5 grid grid-cols-1 gap-x-10 md:grid-cols-2">
              {features.map((feature, index) => (
                <div
                  key={feature.label}
                  className={`flex items-start gap-3 py-4 ${index < features.length - 2 ? "border-b border-[#e8e1ec]" : ""
                    }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7800B0]">
                    <Image
                      src={feature.icon}
                      alt=""
                      width={28}
                      height={28}
                      className="object-contain brightness-0 invert"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-md font-semibold text-[#7800B0]">
                      {feature.label}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[#202020]">
                      {featureValues[feature.label as keyof typeof featureValues] ?? feature.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white backdrop-blur-sm transition hover:bg-white/20"
            aria-label="Close image popup"
          >
            <X className="h-6 w-6" />
          </button>

          <div
            className="relative h-[80vh] w-full max-w-[1200px]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={galleryImages[activeImage]}
              alt={title}
              fill
              className="object-contain"
              sizes="100vw"
              priority
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default DetailHero;

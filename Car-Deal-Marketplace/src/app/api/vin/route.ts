// src/app/api/vin/route.ts

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const vin = searchParams.get("vin");

  if (!vin || vin.length !== 17) {
    return NextResponse.json(
      { error: "VIN must be exactly 17 characters." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(`https://api.auto.dev/vin/${vin}`, {
      headers: {
        Authorization: `Bearer ${process.env.AUTO_DEV_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      let errorMessage = "Invalid VIN number.";
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const errorData = await response.json().catch(() => null);
        if (errorData?.code === "VIN_NOT_FOUND") {
          errorMessage = "Invalid VIN number.";
        }
      }
      return NextResponse.json(
        { error: errorMessage },
        { status: response.status === 404 ? 400 : response.status }
      );
    }

    const data = await response.json();

    // Attempt to fetch photos for the VIN. The photos endpoint returns a
    // structure like: { data: { retail: [...], wholesale: [...] }, ... }
    // We normalize to a flat array of URLs under `photos` and handle 404 by
    // returning an empty array.
    let photos: string[] = [];
    try {
      const photosResp = await fetch(`https://api.auto.dev/photos/${vin}`, {
        headers: {
          Authorization: `Bearer ${process.env.AUTO_DEV_API_KEY}`,
          "Content-Type": "application/json",
        },
      });

      if (!photosResp.ok) {
        if (photosResp.status === 404) {
          photos = [];
        } else {
          console.error(`Failed to fetch VIN photos: ${photosResp.status}`);
          photos = [];
        }
      } else {
        const photosData = await photosResp.json().catch(() => null);
        // Typical successful response shape (see example):
        // { data: { retail: [url], wholesale: [] }, ... }
        if (photosData?.data) {
          const retail = Array.isArray(photosData.data.retail) ? photosData.data.retail : [];
          const wholesale = Array.isArray(photosData.data.wholesale) ? photosData.data.wholesale : [];
          photos = [...retail, ...wholesale].filter((p: any) => typeof p === "string");
        } else if (Array.isArray(photosData)) {
          // fallback: array of urls
          photos = photosData.filter((p: any) => typeof p === "string");
        } else if (photosData && Array.isArray((photosData as any).photos)) {
          photos = (photosData as any).photos.filter((p: any) => typeof p === "string");
        } else if (photosData && Array.isArray((photosData as any).results)) {
          photos = (photosData as any).results.map((r: any) => r.url).filter(Boolean);
        } else {
          photos = [];
        }
      }
    } catch (e) {
      console.error("Error fetching VIN photos:", e);
      photos = [];
    }

    // Attach photos array to the VIN response (do not expose API key)
    return NextResponse.json({ ...data, photos });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
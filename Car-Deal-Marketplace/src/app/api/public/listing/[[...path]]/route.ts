import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> }
) {
  if (!API_URL) {
    return NextResponse.json(
      { error: "NEXT_PUBLIC_API_URL is not configured" },
      { status: 500 }
    );
  }

  const { path = [] } = await context.params;
  const suffix = path.length ? `/${path.join("/")}` : "";
  const upstreamUrl = `${API_URL}/listing${suffix}${request.nextUrl.search}`;

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    const bodyText = await upstreamResponse.text();
    const contentType = upstreamResponse.headers.get("content-type") || "application/json";

    return new NextResponse(bodyText, {
      status: upstreamResponse.status,
      headers: {
        "content-type": contentType,
        "cache-control": upstreamResponse.headers.get("cache-control") || "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to reach listing API",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}

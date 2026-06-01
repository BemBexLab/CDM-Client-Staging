"use client";

import { useEffect, useState } from "react";
import { notFound, useSearchParams } from "next/navigation";
import DetailHero from "./components/DetailHero";
import DetailDescription from "./components/DetailDescription";
import { fetchListingById } from "@/lib/api";

const Page = () => {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || searchParams.get("listingId");
  const [car, setCar] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError("Listing not found");
      return;
    }

    setLoading(true);
    fetchListingById(id)
      .then((data) => {
        setCar(data);
        setError(null);
      })
      .catch(() => {
        setCar(null);
        setError("Listing not found");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-base text-[#2b2531]">Loading...</div>
      </div>
    );
  }

  if (error || !car) {
    notFound();
  }

  return (
    <section>
      <DetailHero car={car} />
      <DetailDescription car={car} />
    </section>
  );
};

export default Page;

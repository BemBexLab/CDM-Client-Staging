"use client";

import { useEffect, useState } from "react";
import { notFound, useParams } from "next/navigation";
import DetailHero from "@/app/car-detail-test/components/DetailHero";
import DetailDescription from "@/app/car-detail-test/components/DetailDescription";
import { fetchListingById } from "@/lib/api";

export default function CarDetailsPage() {
    const params = useParams();
    const id = params?.id as string | undefined;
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
}

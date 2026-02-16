"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProfileSection from "../components/ProfileSection";
import { fetchDealerPublicProfile } from "@/lib/api";
import DealerListings from "../components/DealerLisitings";

export default function DealerProfilePage() {
  const params = useParams();
  const dealerId = params?.id as string | undefined;

  const [dealerData, setDealerData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!dealerId) return;

    const fetchDealerData = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await fetchDealerPublicProfile(dealerId);
        const dealer = data?.dealer || data;

        if (!dealer) {
          setError("Dealer data not found");
          setDealerData(null);
          return;
        }

        setDealerData(dealer);
      } catch (err: any) {
        setError(err?.message || "Error fetching dealer data");
        setDealerData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchDealerData();
  }, [dealerId]);

  // IMPORTANT: do NOT early-return on loading. Render structure immediately.
  return (
    <div className="min-h-[60vh]">
      <ProfileSection
        // pass loading + error to control skeleton / status UI
        isLoading={loading}
        error={error}
        // pass data if present; skeleton will show until these exist
        name={dealerData?.name}
        profileImage={dealerData?.profile_picture}
        phone={dealerData?.phone}
        email={dealerData?.email}
      />
      <DealerListings dealerId={dealerId} />
    </div>
  );
}

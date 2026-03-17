"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProfileSection from "../components/ProfileSection";
import { fetchDealerPublicProfile, getDealerProfile } from "@/lib/api";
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
        console.log('fetchDealerPublicProfile raw data:', data);
        const dealer = data?.dealer || data;
        console.log('resolved dealer object:', dealer);

        if (!dealer) {
          setError("Dealer data not found");
          setDealerData(null);
          return;
        }

        // If public response is missing description/fakePhone, and the
        // current viewer is the dealer (logged in), fetch private profile
        // to show their saved description immediately.
        if (!dealer.description || !(dealer.fakePhone || dealer.fake_phone)) {
          try {
            const my = await getDealerProfile();
            if (my && my.id === dealerId) {
              if (!dealer.description && my.description) dealer.description = my.description;
              if (!(dealer.fakePhone || dealer.fake_phone) && (my.fakePhone || my.fake_phone)) {
                dealer.fakePhone = my.fakePhone || my.fake_phone;
              }
            }
          } catch (e) {
            // ignore — user not logged in or no session
          }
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
        description={dealerData?.description}
        address={dealerData?.address}
        fakePhone={dealerData?.fakePhone}
        fake_phone={dealerData?.fake_phone}
      />
      <DealerListings dealerId={dealerId} />
    </div>
  );
}

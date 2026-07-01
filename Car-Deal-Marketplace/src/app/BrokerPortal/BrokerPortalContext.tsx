"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { fetchMyLeaseListings, getBrokerProfile } from "@/lib/api";

type LeaseListing = any;
type BrokerProfile = any;

interface BrokerPortalContextType {
    listings: LeaseListing[];
    listingsLoading: boolean;
    listingsError: string | null;
    refetchListings: () => Promise<void>;

    brokerProfile: BrokerProfile | null;
    brokerProfileLoading: boolean;
    brokerProfileError: string | null;
    refetchBrokerProfile: () => Promise<void>;

    refetchAll: () => Promise<void>;
}

const BrokerPortalContext = createContext<BrokerPortalContextType | undefined>(undefined);

export const useBrokerPortal = () => {
    const context = useContext(BrokerPortalContext);
    if (!context) {
        throw new Error("useBrokerPortal must be used within BrokerPortalProvider");
    }
    return context;
};

export const BrokerPortalProvider = ({ children }: { children: ReactNode }) => {
    const [listings, setListings] = useState<LeaseListing[]>([]);
    const [listingsLoading, setListingsLoading] = useState(false);
    const [listingsError, setListingsError] = useState<string | null>(null);
    const [listingsFetched, setListingsFetched] = useState(false);

    const [brokerProfile, setBrokerProfile] = useState<BrokerProfile | null>(null);
    const [brokerProfileLoading, setBrokerProfileLoading] = useState(false);
    const [brokerProfileError, setBrokerProfileError] = useState<string | null>(null);
    const [brokerProfileFetched, setBrokerProfileFetched] = useState(false);

    const refetchListings = useCallback(async () => {
        try {
            setListingsLoading(true);
            setListingsError(null);
            const data = await fetchMyLeaseListings();
            setListings(Array.isArray(data) ? data : []);
            setListingsFetched(true);
        } catch (err: any) {
            console.error('Failed to fetch broker lease listings:', err);
            setListingsError(err?.message || 'Failed to load listings.');
            setListings([]);
        } finally {
            setListingsLoading(false);
        }
    }, []);

    const refetchBrokerProfile = useCallback(async () => {
        try {
            setBrokerProfileLoading(true);
            setBrokerProfileError(null);
            const data = await getBrokerProfile();
            setBrokerProfile(data);
            setBrokerProfileFetched(true);
        } catch (err: any) {
            console.error('Failed to fetch broker profile:', err);
            setBrokerProfileError(err?.message || 'Failed to load broker profile.');
            setBrokerProfile(null);
        } finally {
            setBrokerProfileLoading(false);
        }
    }, []);

    const refetchAll = useCallback(async () => {
        await Promise.all([refetchListings(), refetchBrokerProfile()]);
    }, [refetchListings, refetchBrokerProfile]);

    useEffect(() => {
        (async () => {
            await Promise.all([
                !listingsFetched && refetchListings(),
                !brokerProfileFetched && refetchBrokerProfile(),
            ]);
        })();
    }, []);

    const value: BrokerPortalContextType = {
        listings,
        listingsLoading,
        listingsError,
        refetchListings,
        brokerProfile,
        brokerProfileLoading,
        brokerProfileError,
        refetchBrokerProfile,
        refetchAll,
    };

    return <BrokerPortalContext.Provider value={value}>{children}</BrokerPortalContext.Provider>;
};

export default BrokerPortalContext;

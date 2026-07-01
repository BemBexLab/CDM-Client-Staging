"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { fetchMyListings, fetchDealerLeads, getDealerProfile } from "@/lib/api";

type Listing = any;
type Lead = any;
type DealerProfile = any;

interface DealerPortalContextType {
    // Listings
    listings: Listing[];
    listingsLoading: boolean;
    listingsError: string | null;
    refetchListings: () => Promise<void>;

    // Leads
    leads: Lead[];
    leadsLoading: boolean;
    leadsError: string | null;
    refetchLeads: () => Promise<void>;

    // Dealer Profile
    dealerProfile: DealerProfile | null;
    dealerProfileLoading: boolean;
    dealerProfileError: string | null;
    refetchDealerProfile: () => Promise<void>;

    // Utility
    refetchAll: () => Promise<void>;
}

const DealerPortalContext = createContext<DealerPortalContextType | undefined>(undefined);

export const useDealerPortal = () => {
    const context = useContext(DealerPortalContext);
    if (!context) {
        throw new Error("useDealerPortal must be used within DealerPortalProvider");
    }
    return context;
};

export const DealerPortalProvider = ({ children }: { children: ReactNode }) => {
    // Listings state
    const [listings, setListings] = useState<Listing[]>([]);
    const [listingsLoading, setListingsLoading] = useState(false);
    const [listingsError, setListingsError] = useState<string | null>(null);

    // Leads state
    const [leads, setLeads] = useState<Lead[]>([]);
    const [leadsLoading, setLeadsLoading] = useState(false);
    const [leadsError, setLeadsError] = useState<string | null>(null);

    // Dealer Profile state
    const [dealerProfile, setDealerProfile] = useState<DealerProfile | null>(null);
    const [dealerProfileLoading, setDealerProfileLoading] = useState(false);
    const [dealerProfileError, setDealerProfileError] = useState<string | null>(null);
    const [dealerProfileFetched, setDealerProfileFetched] = useState(false);

    // Fetch listings
    const refetchListings = useCallback(async () => {
        try {
            setListingsLoading(true);
            setListingsError(null);
            const data = await fetchMyListings();
            setListings(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error("Failed to fetch listings:", err);
            setListingsError(err?.message || "Failed to load listings.");
            setListings([]);
        } finally {
            setListingsLoading(false);
        }
    }, []);

    // Fetch leads
    const refetchLeads = useCallback(async () => {
        try {
            setLeadsLoading(true);
            setLeadsError(null);
            const data = await fetchDealerLeads();
            setLeads(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error("Failed to fetch leads:", err);
            setLeadsError(err?.message || "Failed to load leads.");
            setLeads([]);
        } finally {
            setLeadsLoading(false);
        }
    }, []);

    // Fetch dealer profile
    const refetchDealerProfile = useCallback(async () => {
        try {
            setDealerProfileLoading(true);
            setDealerProfileError(null);
            const data = await getDealerProfile();
            setDealerProfile(data);
            setDealerProfileFetched(true);
        } catch (err: any) {
            console.error("Failed to fetch dealer profile:", err);
            setDealerProfileError(err?.message || "Failed to load dealer profile.");
            setDealerProfile(null);
        } finally {
            setDealerProfileLoading(false);
        }
    }, []);

    // Refetch all data
    const refetchAll = useCallback(async () => {
        await Promise.all([
            refetchListings(),
            refetchLeads(),
            refetchDealerProfile(),
        ]);
    }, [refetchListings, refetchLeads, refetchDealerProfile]);

    // Initial data fetch (only once on mount). Keep heavy lists lazy so dashboard/listing pages stay fast.
    useEffect(() => {
        const fetchInitialData = async () => {
            if (!dealerProfileFetched) {
                await refetchDealerProfile();
            }
        };

        fetchInitialData();
    }, []); // Empty dependency array - only runs once

    const value: DealerPortalContextType = {
        listings,
        listingsLoading,
        listingsError,
        refetchListings,
        leads,
        leadsLoading,
        leadsError,
        refetchLeads,
        dealerProfile,
        dealerProfileLoading,
        dealerProfileError,
        refetchDealerProfile,
        refetchAll,
    };

    return (
        <DealerPortalContext.Provider value={value}>
            {children}
        </DealerPortalContext.Provider>
    );
};

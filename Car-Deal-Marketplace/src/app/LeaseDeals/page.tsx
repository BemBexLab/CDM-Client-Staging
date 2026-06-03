import LeaseCarsListing from '@/app/LeaseDeals/components/LeaseCarsListing';
import LeaseDealsHero from './components/LeaseDealsHero';
import NewCarHero from '../NewCar/components/NewCarHero';

export const metadata = {
    title: "Lease Listings – CarDeal Marketplace",
    description: "Browse lease-only vehicle listings on CarDeal Marketplace.",
};

export default async function LeaseListings({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> | Promise<Record<string, string | string[] | undefined>> }) {
    let resolvedSearchParams: Record<string, string | string[] | undefined> | undefined = searchParams as any;
    if (resolvedSearchParams && typeof (resolvedSearchParams as any)?.then === 'function') {
        resolvedSearchParams = await (resolvedSearchParams as any);
    }

    const usp = new URLSearchParams();
    if (resolvedSearchParams) {
        Object.entries(resolvedSearchParams).forEach(([k, v]) => {
            if (Array.isArray(v)) {
                v.forEach((item) => {
                    if (item !== undefined) usp.append(k, String(item));
                });
            } else if (v !== undefined) {
                usp.append(k, String(v));
            }
        });
    }
    const searchString = usp.toString();

    return (
        <> 
        <NewCarHero
                title="Lease Deals"
                imageSrc="/leasedeals/LeaseDeal 1.webp"
                imageAlt="Lease Deals"
              />
            <LeaseCarsListing searchString={searchString} />
        </>
    );
}

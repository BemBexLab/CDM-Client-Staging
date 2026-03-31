import { Injectable, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Prisma } from '@prisma/client';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';

@Injectable()
export class ListingService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) { }

  /**
   * Geocode a US address or ZIP code to get latitude and longitude
   * Uses Nominatim OpenStreetMap API
   */
  private async geocodeAddress(
    addressOrZip: string | null | undefined
  ): Promise<{ latitude: number; longitude: number } | null> {
    if (!addressOrZip) return null;

    try {
      // Add "USA" to the query to prioritize US results
      const query = `${addressOrZip}, USA`;
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query
        )}&format=json&limit=1&countrycodes=us`,
        {
          headers: { 'User-Agent': 'CarDealMarketplace/1.0' },
        }
      );

      if (!response.ok) return null;
      const data = await response.json();

      if (data && data.length > 0) {
        return {
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon),
        };
      }

      return null;
    } catch (error) {
      console.warn(`Geocoding failed for "${addressOrZip}":`, error);
      return null;
    }
  }

  async create(dealerId: string, dto: CreateListingDto) {
    // Attempt to geocode if coordinates are not provided but address/zip are available
    let latitude = dto.latitude;
    let longitude = dto.longitude;

    if (
      (!latitude || !longitude) &&
      (dto.zip || dto.address)
    ) {
      const geocoded = await this.geocodeAddress(dto.zip || dto.address);
      if (geocoded) {
        latitude = geocoded.latitude;
        longitude = geocoded.longitude;
      }
    }

    // Create the listing first (no images stored on the listing table anymore)
    let listing;
    try {
      listing = await this.prisma.listing.create({
        data: {
          dealerId,
          year: dto.year,
          make: dto.make,
          model: dto.model,
          trim: dto.trim,
          type: dto.type,
          engine: dto.engine,
          description: dto.description,
          price: dto.price,
          mileage: dto.mileage,
          stockNumber: dto.stockNumber,
          address: dto.address,
          zip: dto.zip,
          latitude: latitude,
          longitude: longitude,
          exteriorColor: dto.exteriorColor,
          interiorColor: dto.interiorColor,
          transmission: dto.transmission,
          fuelType: dto.fuelType,
          condition: dto.condition,
          vin: dto.vin,
          locationCity: dto.locationCity,
          locationState: dto.locationState,
          locationCountry: dto.locationCountry,
          status: dto.status ?? 'Active',

        },
      });
    } catch (error: any) {
      // Catch Prisma unique constraint error and return a friendly 409
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const fields = (error.meta?.target as string[]) || [];
        const targetStr = fields.join(' ').toLowerCase();
        if (fields.includes('vin') || targetStr.includes('vin')) {
          throw new ConflictException('VIN is already listed');
        }
        // handle stockNumber unique constraint more gracefully
        if (fields.includes('stockNumber') || targetStr.includes('stock')) {
          throw new ConflictException('Stock number already exists');
        }
      }
      throw new InternalServerErrorException('Failed to create listing');
    }

    // If images were provided, insert them into the ListingImage (vehicle_images) table
    if (dto.images && Array.isArray(dto.images) && dto.images.length > 0) {
      const imageData = dto.images.map((url, idx) => ({
        listingId: listing.id,
        imageUrl: url,
        sortOrder: idx,
      }));

      // Use createMany to insert all image records
      await this.prisma.listingImage.createMany({ data: imageData });
    }

    // Return the listing including images ordered by sortOrder
    const full = await this.prisma.listing.findUnique({
      where: { id: listing.id },
      include: { dealer: true, images: { orderBy: { sortOrder: 'asc' } } },
    });

    // Notify admin about new listing and also notify the seller (owner) as confirmation
    try {
      // Seller notification (recipientId)
      await this.notifications.createNotification({
        recipientId: full?.dealerId,
        type: 'listing.create',
        message: `Your listing was created: ${full?.year} ${full?.make} ${full?.model}`,
        data: { listingId: full?.id },
        actorId: full?.dealerId,
      });
    } catch (e) {
      console.warn('Failed to create seller listing notification', e);
    }

    try {
      // Admin notification
      await this.notifications.createNotification({
        recipientRole: 'ADMIN',
        type: 'listing.create',
        message: `New listing by ${full?.dealer?.name || full?.dealer?.email}: ${full?.year} ${full?.make} ${full?.model}`,
        data: { listingId: full?.id, dealerId: full?.dealerId },
        actorId: full?.dealerId,
      });
    } catch (e) {
      console.warn('Failed to create admin listing notification', e);
    }

    // Notify buyers (role-based) about new listing
    try {
      await this.notifications.createNotification({
        recipientRole: 'BUYER',
        type: 'listing.create',
        message: `New vehicle listed: ${full?.year} ${full?.make} ${full?.model}`,
        data: { listingId: full?.id, dealerId: full?.dealerId },
        actorId: full?.dealerId,
      });
    } catch (e) {
      console.warn('Failed to create buyer listing notification', e);
    }

    return full;
  }

  async findAll(page: number = 1, limit: number = 12, filters?: any) {
    const skip = (page - 1) * limit;

    // Build where clause with filters
    const where: any = { status: 'Active' };

    if (filters) {
      if (filters.makes && filters.makes.length > 0) {
        where.make = { in: filters.makes };
      }
      if (filters.models && filters.models.length > 0) {
        where.model = { in: filters.models };
      }
      if (filters.conditions && filters.conditions.length > 0) {
        where.condition = { in: filters.conditions };
      }
      if (filters.engines && filters.engines.length > 0) {
        where.engine = { in: filters.engines };
      }
      if (filters.bodyTypes && filters.bodyTypes.length > 0) {
        where.type = { in: filters.bodyTypes };
      }
      if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        where.price = {};
        if (filters.minPrice !== undefined) where.price.gte = filters.minPrice;
        if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice;
      }
      if (filters.minMileage !== undefined || filters.maxMileage !== undefined) {
        where.mileage = {};
        if (filters.minMileage !== undefined) where.mileage.gte = filters.minMileage;
        if (filters.maxMileage !== undefined) where.mileage.lte = filters.maxMileage;
      }
      if (filters.minYear !== undefined || filters.maxYear !== undefined) {
        where.year = {};
        if (filters.minYear !== undefined) where.year.gte = filters.minYear;
        if (filters.maxYear !== undefined) where.year.lte = filters.maxYear;
      }
      // Location filter (lat/lon/radius in miles) -> convert to bounding box to filter in DB first
      let locationFilter: { lat: number; lon: number; radius: number } | null = null;
      if (
        filters.lat !== undefined &&
        filters.lon !== undefined &&
        filters.radius !== undefined
      ) {
        const lat = Number(filters.lat);
        const lon = Number(filters.lon);
        const radius = Number(filters.radius);
        locationFilter = { lat, lon, radius };

        // Approximate degrees per mile for bounding box (initial filter)
        const degLat = radius / 69; // ~69 miles per degree latitude
        const minLat = lat - degLat;
        const maxLat = lat + degLat;
        // Longitude degrees vary by latitude
        const degLon = radius / (Math.cos((lat * Math.PI) / 180) * 69);
        const minLon = lon - degLon;
        const maxLon = lon + degLon;

        where.latitude = { gte: minLat, lte: maxLat };
        where.longitude = { gte: minLon, lte: maxLon };
      }
    }

    // Helper function to calculate distance between two coordinates (Haversine formula)
    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
      const R = 3959; // Earth's radius in miles
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    const [listings, total] = await Promise.all([
      this.prisma.listing.findMany({
        where,
        include: {
          dealer: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            }
          },
          images: {
            orderBy: { sortOrder: 'asc' },
            select: {
              id: true,
              imageUrl: true,
              sortOrder: true,
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: 0, // Fetch all matching the bounding box first
        take: 10000, // High limit to apply distance filter
      }),
      this.prisma.listing.count({
        where,
      }),
    ]);

    // Apply precise distance filtering if location filter is active
    let filteredListings = listings;
    if (filters?.lat !== undefined && filters?.lon !== undefined && filters?.radius !== undefined) {
      const lat = Number(filters.lat);
      const lon = Number(filters.lon);
      const radius = Number(filters.radius);

      filteredListings = await Promise.all(
        listings.map(async (listing) => {
          let listingLat = listing.latitude;
          let listingLon = listing.longitude;

          // If listing doesn't have coordinates but has a ZIP code, geocode it on-the-fly
          if ((!listingLat || !listingLon) && listing.zip) {
            const geocoded = await this.geocodeAddress(listing.zip);
            if (geocoded) {
              listingLat = geocoded.latitude;
              listingLon = geocoded.longitude;
            }
          }

          // Only include listing if we have valid coordinates
          if (listingLat === undefined || listingLon === undefined) {
            return null;
          }

          const distance = calculateDistance(lat, lon, listingLat, listingLon);
          return distance <= radius ? listing : null;
        })
      ).then(results => results.filter(Boolean));
    }

    // Apply pagination after distance filtering
    const paginatedListings = filteredListings.slice(skip, skip + limit);
    const finalTotal = filteredListings.length;

    return {
      data: paginatedListings,
      meta: {
        total: finalTotal,
        page,
        limit,
        totalPages: Math.ceil(finalTotal / limit),
      },
    };
  }

  // Get filter options (available makes, models, etc.) with counts
  async getFilterOptions(conditions?: string[]) {
    const where: any = { status: 'Active' };
    if (conditions && conditions.length > 0) {
      where.condition = { in: conditions };
    }

    // Get distinct values with aggregation
    const [makes, bodyTypes, engines] = await Promise.all([
      this.prisma.listing.groupBy({
        by: ['make'],
        where,
        _count: { make: true },
        orderBy: { make: 'asc' },
      }),
      this.prisma.listing.groupBy({
        by: ['type'],
        where,
        _count: { type: true },
        orderBy: { type: 'asc' },
      }),
      this.prisma.listing.groupBy({
        by: ['engine'],
        where,
        _count: { engine: true },
        orderBy: { engine: 'asc' },
      }),
    ]);

    // Get models grouped by make
    const modelsData = await this.prisma.listing.findMany({
      where,
      select: { make: true, model: true },
      distinct: ['make', 'model'],
      orderBy: [{ make: 'asc' }, { model: 'asc' }],
    });

    const modelsByMake: Record<string, string[]> = {};
    modelsData.forEach(({ make, model }) => {
      if (!make || !model) return;
      if (!modelsByMake[make]) modelsByMake[make] = [];
      if (!modelsByMake[make].includes(model)) {
        modelsByMake[make].push(model);
      }
    });

    return {
      makes: makes.map(m => ({ value: m.make, count: m._count.make })).filter(m => m.value),
      bodyTypes: bodyTypes.map(b => ({ value: b.type, count: b._count.type })).filter(b => b.value),
      engines: engines.map(e => ({ value: e.engine, count: e._count.engine })).filter(e => e.value),
      modelsByMake,
    };
  }

  // Admin: return all listings regardless of status
  async findAllAdmin() {
    return this.prisma.listing.findMany({
      include: { dealer: true, images: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async findByDealer(dealerId: string) {
    return this.prisma.listing.findMany({
      where: { dealerId },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  // Check if user (buyer) is linked to this dealer
  async isLinkedBuyer(userId: string, dealerId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user?.dealer_id === dealerId;
  }

  // Get dealer id for a linked buyer
  async getDealerIdForBuyer(buyerId: string): Promise<string | null> {
    const user = await this.prisma.user.findUnique({ where: { id: buyerId } });
    return user?.dealer_id || null;
  }

  async findOne(id: string) {
    // Public method - only return Active listings
    return this.prisma.listing.findFirst({
      where: {
        id,
        status: 'Active'
      },
      include: { dealer: true, images: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async update(id: string, dto: UpdateListingDto) {
    // Remove undefined fields so PATCH works
    const data = Object.fromEntries(
      Object.entries(dto).filter(([, v]) => v !== undefined),
    );

    // Auto-geocode if zip or address are being updated but coordinates are not provided
    if (
      !('latitude' in data || 'longitude' in data) &&
      ('zip' in data || 'address' in data)
    ) {
      const zipOrAddress = (data as any).zip || (data as any).address;
      if (zipOrAddress) {
        const geocoded = await this.geocodeAddress(zipOrAddress);
        if (geocoded) {
          (data as any).latitude = geocoded.latitude;
          (data as any).longitude = geocoded.longitude;
        }
      }
    }

    // Handle images array specially: transform string[] -> Prisma nested update input
    if (Object.prototype.hasOwnProperty.call(data, 'images')) {
      const images = (data as any).images as string[] | undefined;
      // remove raw images from the scalar data so we don't pass string[] directly
      delete (data as any).images;

      if (images && Array.isArray(images)) {
        const imagesNested: Prisma.ListingImageUpdateManyWithoutListingNestedInput = {
          // delete all existing related images
          deleteMany: {},
          // create new images preserving order via sortOrder
          create: images.map((url, idx) => ({ imageUrl: url, sortOrder: idx })),
        };

        (data as any).images = imagesNested;
      }
    }

    const updated = await this.prisma.listing.update({
      where: { id },
      data,
      include: { dealer: true, images: { orderBy: { sortOrder: 'asc' } } },
    });

    // Notify the seller that their listing was updated
    try {
      await this.notifications.createNotification({
        recipientId: updated?.dealerId,
        type: 'listing.update',
        message: `Your listing was updated: ${updated?.year} ${updated?.make} ${updated?.model}`,
        data: { listingId: updated?.id },
        actorId: updated?.dealerId,
      });
    } catch (e) {
      console.warn('Failed to create seller listing update notification', e);
    }

    // Notify admins about the listing update
    try {
      await this.notifications.createNotification({
        recipientRole: 'ADMIN',
        type: 'listing.update',
        message: `Listing updated by ${updated?.dealer?.name || updated?.dealer?.email}: ${updated?.year} ${updated?.make} ${updated?.model}`,
        data: { listingId: updated?.id, dealerId: updated?.dealerId },
        actorId: updated?.dealerId,
      });
    } catch (e) {
      console.warn('Failed to create admin listing update notification', e);
    }

    return updated;
  }

  async archive(id: string) {
    return this.prisma.listing.update({
      where: { id },
      data: { status: 'Archived' },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async activate(id: string) {
    return this.prisma.listing.update({
      where: { id },
      data: { status: 'Active' },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async markAsSold(id: string) {
    return this.prisma.listing.update({
      where: { id },
      data: { status: 'Sold' },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async delete(id: string) {
    return this.prisma.listing.delete({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
  }
  async findOneById(id: string) {
    return this.prisma.listing.findFirst({
      where: { id },
      include: { dealer: true, images: { orderBy: { sortOrder: 'asc' } } },
    });
  }
}

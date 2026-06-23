import { Injectable, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Prisma } from '@prisma/client';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';

@Injectable()
export class ListingService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) { }

  async create(dealerId: string, dto: CreateListingDto) {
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
          latitude: dto.latitude,
          longitude: dto.longitude,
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
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const fields = (error.meta?.target as string[]) || [];
        const targetStr = fields.join(' ').toLowerCase();
        if (fields.includes('vin') || targetStr.includes('vin')) {
          throw new ConflictException('VIN is already listed');
        }
        if (fields.includes('stockNumber') || targetStr.includes('stock')) {
          throw new ConflictException('Stock number already exists');
        }
      }
      throw new InternalServerErrorException('Failed to create listing');
    }

    if (dto.images && Array.isArray(dto.images) && dto.images.length > 0) {
      const imageData = dto.images.map((url, idx) => ({
        listingId: listing.id,
        imageUrl: url,
        sortOrder: idx,
      }));
      await this.prisma.listingImage.createMany({ data: imageData });
    }

    const full = await this.prisma.listing.findUnique({
      where: { id: listing.id },
      include: { dealer: true, images: { orderBy: { sortOrder: 'asc' } } },
    });

    try {
      await this.notifications.createNotification({
        recipientId: full?.dealerId,
        type: 'listing.create',
        message: `Your listing was created: ${full?.year} ${full?.make} ${full?.model}`,
        data: { listingId: full?.id },
        actorId: full?.dealerId,
      });
    } catch (e) { console.warn('Failed to create seller listing notification', e); }

    try {
      await this.notifications.createNotification({
        recipientRole: 'ADMIN',
        type: 'listing.create',
        message: `New listing by ${full?.dealer?.name || full?.dealer?.email}: ${full?.year} ${full?.make} ${full?.model}`,
        data: { listingId: full?.id, dealerId: full?.dealerId },
        actorId: full?.dealerId,
      });
    } catch (e) { console.warn('Failed to create admin listing notification', e); }

    try {
      await this.notifications.createNotification({
        recipientRole: 'BUYER',
        type: 'listing.create',
        message: `New vehicle listed: ${full?.year} ${full?.make} ${full?.model}`,
        data: { listingId: full?.id, dealerId: full?.dealerId },
        actorId: full?.dealerId,
      });
    } catch (e) { console.warn('Failed to create buyer listing notification', e); }

    return full;
  }

  // =====================================================================
  // UPDATED FINDALL METHOD: Fixes pagination and prevents server crashes
  // =====================================================================
  async findAll(page: number = 1, limit: number = 12, filters?: any) {
    const skip = (page - 1) * limit;

    // Build where clause with filters
    const where: any = { status: 'Active' };

    if (filters) {
      if (filters.dealerId) where.dealerId = filters.dealerId;
      if (filters.makes?.length) where.make = { in: filters.makes };
      if (filters.models?.length) where.model = { in: filters.models };
      if (filters.conditions?.length) where.condition = { in: filters.conditions };
      if (filters.engines?.length) where.engine = { in: filters.engines };
      if (filters.bodyTypes?.length) where.type = { in: filters.bodyTypes };
      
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
    }

    // Helper function to calculate distance (Haversine formula)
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

    let listings: any[];
    let total: number;

    // Check if we are doing a radius/location search
    if (filters?.lat !== undefined && filters?.lon !== undefined && filters?.radius !== undefined) {
      const lat = Number(filters.lat);
      const lon = Number(filters.lon);
      const radius = Number(filters.radius);

      // Approximate degrees per mile for bounding box (initial DB filter)
      const degLat = radius / 69;
      const minLat = lat - degLat;
      const maxLat = lat + degLat;
      const degLon = radius / (Math.cos((lat * Math.PI) / 180) * 69);
      const minLon = lon - degLon;
      const maxLon = lon + degLon;

      where.latitude = { gte: minLat, lte: maxLat };
      where.longitude = { gte: minLon, lte: maxLon };

      // IF DOING LOCATION SEARCH: Fetch a capped batch, filter in JS, then paginate
      const batch = await this.prisma.listing.findMany({
        where,
        include: {
          dealer: { select: { id: true, name: true, email: true, phone: true } },
          images: { orderBy: { sortOrder: 'asc' }, select: { id: true, imageUrl: true, sortOrder: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: 500, // <--- SAFE CAP FOR RADIUS SEARCH (Prevents memory crashes)
      });

      const filteredListings = batch.filter(listing => {
        if (!listing.latitude || !listing.longitude) return false;
        return calculateDistance(lat, lon, listing.latitude, listing.longitude) <= radius;
      });

      listings = filteredListings.slice(skip, skip + limit);
      total = filteredListings.length;

    } else {
      // IF NORMAL BROWSING: Use native, lightning-fast database pagination!
      [listings, total] = await Promise.all([
        this.prisma.listing.findMany({
          where,
          include: {
            dealer: { select: { id: true, name: true, email: true, phone: true } },
            images: { orderBy: { sortOrder: 'asc' }, select: { id: true, imageUrl: true, sortOrder: true } }
          },
          orderBy: { createdAt: 'desc' },
          skip: skip,   // <--- NATIVE DB PAGINATION (e.g., skip 0, 12, 24...)
          take: limit,  // <--- NATIVE DB PAGINATION (e.g., take exactly 12)
        }),
        this.prisma.listing.count({ where }),
      ]);
    }

    return {
      data: listings,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getFilterOptions(conditions?: string[]) {
    const where: any = { status: 'Active' };
    if (conditions && conditions.length > 0) {
      where.condition = { in: conditions };
    }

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

  async isLinkedBuyer(userId: string, dealerId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user?.dealer_id === dealerId;
  }

  async getDealerIdForBuyer(buyerId: string): Promise<string | null> {
    const user = await this.prisma.user.findUnique({ where: { id: buyerId } });
    return user?.dealer_id || null;
  }

  async findOne(id: string) {
    return this.prisma.listing.findFirst({
      where: { id, status: 'Active' },
      include: { dealer: true, images: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async update(id: string, dto: UpdateListingDto) {
    const data = Object.fromEntries(
      Object.entries(dto).filter(([, v]) => v !== undefined),
    );

    if (Object.prototype.hasOwnProperty.call(data, 'images')) {
      const images = (data as any).images as string[] | undefined;
      delete (data as any).images;

      if (images && Array.isArray(images)) {
        const imagesNested: Prisma.ListingImageUpdateManyWithoutListingNestedInput = {
          deleteMany: {},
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

    try {
      await this.notifications.createNotification({
        recipientId: updated?.dealerId,
        type: 'listing.update',
        message: `Your listing was updated: ${updated?.year} ${updated?.make} ${updated?.model}`,
        data: { listingId: updated?.id },
        actorId: updated?.dealerId,
      });
    } catch (e) { console.warn('Failed to create seller listing update notification', e); }

    try {
      await this.notifications.createNotification({
        recipientRole: 'ADMIN',
        type: 'listing.update',
        message: `Listing updated by ${updated?.dealer?.name || updated?.dealer?.email}: ${updated?.year} ${updated?.make} ${updated?.model}`,
        data: { listingId: updated?.id, dealerId: updated?.dealerId },
        actorId: updated?.dealerId,
      });
    } catch (e) { console.warn('Failed to create admin listing update notification', e); }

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
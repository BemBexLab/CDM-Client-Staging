import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Prisma } from '@prisma/client';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';

@Injectable()
export class ListingService {
  private readonly logger = new Logger(ListingService.name);

  constructor(private prisma: PrismaService, private notifications: NotificationsService) { }

  private async runListingRead<T>(task: () => Promise<T>): Promise<T> {
    return task();
  }

  private isDatabaseUnavailableError(error: unknown) {
    const candidate = error as { code?: string; name?: string; message?: string };
    const message = candidate?.message ?? '';

    return (
      candidate?.code === 'P1001' ||
      candidate?.name === 'PrismaClientInitializationError' ||
      candidate?.name === 'PrismaClientUnknownRequestError' ||
      /can'?t reach database server/i.test(message) ||
      /database connection unavailable/i.test(message) ||
      /unable to check out connection from the pool/i.test(message) ||
      /ecHECKOUTTIMEOUT/i.test(message) ||
      /transaction mode/i.test(message) ||
      /connection pool/i.test(message)
    );
  }

  private handleReadError(operation: string, error: unknown): never {
    if (this.isDatabaseUnavailableError(error)) {
      this.logger.warn(`Database unavailable while attempting to ${operation}`);
      throw new ServiceUnavailableException('Database temporarily unavailable');
    }

    this.logger.error(`Failed to ${operation}`, error instanceof Error ? error.stack : undefined);
    throw new InternalServerErrorException(`Failed to ${operation}`);
  }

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
    try {
      return await this.runListingRead(async () => {
        const skip = (page - 1) * limit;

        // Build where clause with filters
        const where: any = { status: 'Active' };

        if (filters) {
          if (filters.dealerId) {
            where.dealerId = filters.dealerId;
          }
          if (filters.makes?.length) {
            where.make = { in: filters.makes };
          }
          if (filters.models?.length) {
            where.model = { in: filters.models };
          }
          if (filters.conditions?.length) {
            where.condition = { in: filters.conditions };
          }
          if (filters.engines?.length) {
            where.engine = { in: filters.engines };
          }
          if (filters.bodyTypes?.length) {
            where.type = { in: filters.bodyTypes };
          }

          if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
            where.price = {};
            if (filters.minPrice !== undefined) {
              where.price.gte = filters.minPrice;
            }
            if (filters.maxPrice !== undefined) {
              where.price.lte = filters.maxPrice;
            }
          }
          if (filters.minMileage !== undefined || filters.maxMileage !== undefined) {
            where.mileage = {};
            if (filters.minMileage !== undefined) {
              where.mileage.gte = filters.minMileage;
            }
            if (filters.maxMileage !== undefined) {
              where.mileage.lte = filters.maxMileage;
            }
          }
          if (filters.minYear !== undefined || filters.maxYear !== undefined) {
            where.year = {};
            if (filters.minYear !== undefined) {
              where.year.gte = filters.minYear;
            }
            if (filters.maxYear !== undefined) {
              where.year.lte = filters.maxYear;
            }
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
        let totalPages: number;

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
              dealer: { select: { id: true, name: true, email: true, phone: true, fakePhone: true } },
              images: { orderBy: { sortOrder: 'asc' }, select: { id: true, imageUrl: true, sortOrder: true } }
            },
            orderBy: { createdAt: 'desc' },
            take: 500,
          });

          const filteredListings = batch.filter(listing => {
            if (!listing.latitude || !listing.longitude) return false;
            return calculateDistance(lat, lon, listing.latitude, listing.longitude) <= radius;
          });

          listings = filteredListings.slice(skip, skip + limit);
          total = filteredListings.length;
          totalPages = Math.ceil(total / limit);

        } else {
          const [pageResults, count] = await Promise.all([
            this.prisma.listing.findMany({
              where,
              include: {
                dealer: { select: { id: true, name: true, email: true, phone: true, fakePhone: true } },
                images: { orderBy: { sortOrder: 'asc' }, select: { id: true, imageUrl: true, sortOrder: true } },
              },
              orderBy: { createdAt: 'desc' },
              skip,
              take: limit,
            }),
            this.prisma.listing.count({ where }),
          ]);

          listings = pageResults;
          total = count;
          totalPages = Math.max(1, Math.ceil(total / limit));
        }

        return {
          data: listings,
          meta: {
            total,
            page,
            limit,
            totalPages,
          },
        };
      });
    } catch (error) {
      this.handleReadError('load listings', error);
    }
  }

  async countAll(filters?: any) {
    try {
      return await this.runListingRead(async () => {
        const where: Prisma.ListingWhereInput = { status: 'Active' };

        if (filters) {
          if (filters.dealerId) {
            where.dealerId = filters.dealerId;
          }
          if (filters.makes?.length) {
            where.make = { in: filters.makes };
          }
          if (filters.models?.length) {
            where.model = { in: filters.models };
          }
          if (filters.conditions?.length) {
            where.condition = { in: filters.conditions };
          }
          if (filters.engines?.length) {
            where.engine = { in: filters.engines };
          }
          if (filters.bodyTypes?.length) {
            where.type = { in: filters.bodyTypes };
          }
          if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
            where.price = {};
            if (filters.minPrice !== undefined) {
              (where.price as Prisma.FloatFilter).gte = filters.minPrice;
            }
            if (filters.maxPrice !== undefined) {
              (where.price as Prisma.FloatFilter).lte = filters.maxPrice;
            }
          }
          if (filters.minMileage !== undefined || filters.maxMileage !== undefined) {
            where.mileage = {};
            if (filters.minMileage !== undefined) {
              (where.mileage as Prisma.IntNullableFilter).gte = filters.minMileage;
            }
            if (filters.maxMileage !== undefined) {
              (where.mileage as Prisma.IntNullableFilter).lte = filters.maxMileage;
            }
          }
          if (filters.minYear !== undefined || filters.maxYear !== undefined) {
            where.year = {};
            if (filters.minYear !== undefined) {
              (where.year as Prisma.IntFilter).gte = filters.minYear;
            }
            if (filters.maxYear !== undefined) {
              (where.year as Prisma.IntFilter).lte = filters.maxYear;
            }
          }
        }

        if (filters?.lat !== undefined && filters?.lon !== undefined && filters?.radius !== undefined) {
          const lat = Number(filters.lat);
          const lon = Number(filters.lon);
          const radius = Number(filters.radius);
          const degLat = radius / 69;
          const minLat = lat - degLat;
          const maxLat = lat + degLat;
          const degLon = radius / (Math.cos((lat * Math.PI) / 180) * 69);
          const minLon = lon - degLon;
          const maxLon = lon + degLon;

          where.latitude = { gte: minLat, lte: maxLat };
          where.longitude = { gte: minLon, lte: maxLon };

          const batch = await this.prisma.listing.findMany({
            where,
            select: { latitude: true, longitude: true },
            take: 500,
          });
          const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
            const R = 3959;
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

          const total = batch.filter((listing) => {
            if (!listing.latitude || !listing.longitude) return false;
            return calculateDistance(lat, lon, listing.latitude, listing.longitude) <= radius;
          }).length;

          return { total };
        }

        const total = await this.prisma.listing.count({ where });
        return { total };
      });
    } catch (error) {
      this.handleReadError('count listings', error);
    }
  }

  async getFilterOptions(conditions?: string[]) {
    try {
      return await this.runListingRead(async () => {
        const where: Prisma.ListingWhereInput = { status: 'Active' };
        if (conditions && conditions.length > 0) {
          where.condition = { in: conditions };
        }

        const sampleListings = await this.prisma.listing.findMany({
          where,
          select: {
            make: true,
            model: true,
            type: true,
            engine: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 5000,
        });

        const makeCounts = new Map<string, number>();
        const bodyTypeCounts = new Map<string, number>();
        const engineCounts = new Map<string, number>();
        const modelsByMake: Record<string, string[]> = {};

        sampleListings.forEach(({ make, model, type, engine }) => {
          if (make) {
            makeCounts.set(make, (makeCounts.get(make) || 0) + 1);
          }
          if (type) {
            bodyTypeCounts.set(type, (bodyTypeCounts.get(type) || 0) + 1);
          }
          if (engine) {
            engineCounts.set(engine, (engineCounts.get(engine) || 0) + 1);
          }
          if (!make || !model) return;
          if (!modelsByMake[make]) modelsByMake[make] = [];
          if (!modelsByMake[make].includes(model)) {
            modelsByMake[make].push(model);
          }
        });

        const makes = Array.from(makeCounts.entries())
          .map(([value, count]) => ({ value, count }))
          .sort((a, b) => a.value.localeCompare(b.value));

        const bodyTypes = Array.from(bodyTypeCounts.entries())
          .map(([value, count]) => ({ value, count }))
          .sort((a, b) => a.value.localeCompare(b.value));

        const engines = Array.from(engineCounts.entries())
          .map(([value, count]) => ({ value, count }))
          .sort((a, b) => a.value.localeCompare(b.value));

        return {
          makes: makes.filter(m => m.value),
          bodyTypes: bodyTypes.filter(b => b.value),
          engines: engines.filter(e => e.value),
          modelsByMake,
        };
      });
    } catch (error) {
      this.handleReadError('load listing filter options', error);
    }
  }

  async findAllAdmin(
    page?: number,
    limit?: number,
    options: { search?: string; sort?: 'new' | 'old' } = {},
  ) {
    const search = options.search?.trim();
    const orderBy: Prisma.ListingOrderByWithRelationInput = {
      createdAt: options.sort === 'old' ? 'asc' : 'desc',
    };
    const searchableFields: Array<keyof Prisma.ListingWhereInput> = [
      'make',
      'model',
      'trim',
      'type',
      'engine',
      'vin',
      'stockNumber',
      'locationCity',
      'locationState',
      'dealerName',
    ];
    const where: Prisma.ListingWhereInput = search
      ? {
        OR: searchableFields.map((field) => ({
          [field]: { contains: search, mode: 'insensitive' },
        })),
      }
      : {};
    const include = {
      dealer: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          fakePhone: true,
          role: true,
        },
      },
      images: { orderBy: { sortOrder: 'asc' as const }, select: { id: true, imageUrl: true, sortOrder: true } },
    };

    if (!page || !limit) {
      return this.prisma.listing.findMany({
        where,
        include,
        orderBy,
      });
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.listing.findMany({
        where,
        include,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.listing.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async findByDealer(
    dealerId: string,
    page?: number,
    limit?: number,
    options: { search?: string; sort?: 'new' | 'old'; status?: string } = {},
  ) {
    const search = options.search?.trim();
    const orderBy: Prisma.ListingOrderByWithRelationInput = {
      createdAt: options.sort === 'old' ? 'asc' : 'desc',
    };
    const searchableFields: Array<keyof Prisma.ListingWhereInput> = [
      'make',
      'model',
      'trim',
      'type',
      'engine',
      'vin',
      'stockNumber',
      'locationCity',
      'locationState',
      'dealerName',
    ];

    // Map frontend status values to valid enum values
    let statusFilter: 'Active' | 'Archived' | 'Sold' | 'Pending' | undefined;
    if (options.status) {
      const statusMap: { [key: string]: 'Active' | 'Archived' | 'Sold' | 'Pending' } = {
        'Active': 'Active',
        'Archive': 'Archived',
        'Archived': 'Archived',
        'Sold': 'Sold',
        'Pending': 'Pending',
      };
      statusFilter = statusMap[options.status];
    }

    const where: Prisma.ListingWhereInput = {
      dealerId,
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(search
        ? {
          OR: searchableFields.map((field) => ({
            [field]: { contains: search, mode: 'insensitive' },
          })),
        }
        : {}),
    };
    const include = {
      images: { orderBy: { sortOrder: 'asc' as const }, select: { id: true, imageUrl: true, sortOrder: true } },
    };

    if (!page || !limit) {
      return this.prisma.listing.findMany({
        where,
        include,
        orderBy,
      });
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.listing.findMany({
        where,
        include,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.listing.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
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

  async deleteByDealer(dealerId: string) {
    return this.prisma.listing.deleteMany({
      where: { dealerId },
    });
  }

  async findOneById(id: string) {
    return this.prisma.listing.findFirst({
      where: { id },
      include: { dealer: true, images: { orderBy: { sortOrder: 'asc' } } },
    });
  }
}

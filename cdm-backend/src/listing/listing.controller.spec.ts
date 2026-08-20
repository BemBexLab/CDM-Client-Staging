import { ForbiddenException } from '@nestjs/common';
import { ListingController } from './listing.controller';

describe('ListingController', () => {
  const listing = {
    id: 'listing-1',
    dealerId: 'seller-1',
    status: 'Archived',
  };

  const createController = (overrides: Record<string, any> = {}) => {
    const listingService = {
      findOneById: jest.fn().mockResolvedValue(listing),
      findOne: jest.fn().mockResolvedValue(listing),
      update: jest.fn().mockResolvedValue({ ...listing, make: 'Toyota' }),
      activate: jest.fn().mockResolvedValue({ ...listing, status: 'Active' }),
      archive: jest.fn().mockResolvedValue({ ...listing, status: 'Archived' }),
      markAsSold: jest.fn().mockResolvedValue({ ...listing, status: 'Sold' }),
      delete: jest.fn().mockResolvedValue(listing),
      isLinkedBuyer: jest.fn().mockResolvedValue(false),
      ...overrides.listingService,
    };
    const dealerService = {
      findById: jest.fn().mockResolvedValue(null),
      ...overrides.dealerService,
    };
    const brokerService = {
      findById: jest.fn().mockResolvedValue(null),
      ...overrides.brokerService,
    };
    const usersService = {
      findById: jest.fn().mockResolvedValue(null),
      ...overrides.usersService,
    };

    const controller = new ListingController(
      listingService as any,
      dealerService as any,
      brokerService as any,
      usersService as any,
    );

    return { controller, listingService, dealerService, brokerService, usersService };
  };

  it('allows an admin stored in the users table to update any listing', async () => {
    const { controller, listingService } = createController({
      usersService: {
        findById: jest.fn().mockResolvedValue({ id: 'admin-1', role: 'ADMIN' }),
      },
    });

    await expect(
      controller.update('listing-1', { make: 'Toyota' } as any, {
        user: { id: 'admin-1', role: 'BUYER' },
      }),
    ).resolves.toEqual({ ...listing, make: 'Toyota' });

    expect(listingService.update).toHaveBeenCalledWith('listing-1', { make: 'Toyota' });
    expect(listingService.isLinkedBuyer).not.toHaveBeenCalled();
  });

  it('allows an admin stored in the broker table to activate any listing', async () => {
    const { controller, listingService } = createController({
      brokerService: {
        findById: jest.fn().mockResolvedValue({ id: 'admin-1', role: 'ADMIN' }),
      },
    });

    await expect(
      controller.activate('listing-1', { user: { id: 'admin-1', role: 'BUYER' } }),
    ).resolves.toEqual({ ...listing, status: 'Active' });

    expect(listingService.activate).toHaveBeenCalledWith('listing-1');
    expect(listingService.isLinkedBuyer).not.toHaveBeenCalled();
  });

  it('deletes non-active listings by looking up the listing without public status filters', async () => {
    const { controller, listingService } = createController({
      usersService: {
        findById: jest.fn().mockResolvedValue({ id: 'admin-1', role: 'ADMIN' }),
      },
    });

    await expect(
      controller.delete('listing-1', { user: { id: 'admin-1', role: 'BUYER' } }),
    ).resolves.toEqual(listing);

    expect(listingService.findOneById).toHaveBeenCalledWith('listing-1');
    expect(listingService.findOne).not.toHaveBeenCalled();
    expect(listingService.delete).toHaveBeenCalledWith('listing-1');
  });

  it('rejects updates from users who are not admin, owner, or linked buyer', async () => {
    const { controller } = createController({
      dealerService: {
        findById: jest.fn().mockResolvedValue({ id: 'buyer-1', role: 'BUYER' }),
      },
    });

    await expect(
      controller.update('listing-1', { make: 'Toyota' } as any, {
        user: { id: 'buyer-1', role: 'BUYER' },
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});

import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
  NotFoundException,
  BadRequestException,
  Param,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { BrokerService } from './broker.service';
import { UsersService } from '../users/users.service';
import { UpdateBrokerDto } from './dto/update-broker.dto';

@Controller('broker')
export class BrokerController {
  constructor(private brokerService: BrokerService, private usersService: UsersService) { }

  @UseGuards(SupabaseAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    const brokerId = req.user.id;
    if (!brokerId) throw new NotFoundException('Broker ID is missing from token.');

    const broker = await this.brokerService.findById(brokerId);
    if (broker) {
      return {
        id: broker.id,
        name: broker.name,
        email: broker.email,
        phone: broker.phone ?? null,
        description: (broker as any).description ?? null,
        fakePhone: (broker as any).fakePhone ?? null,
        address: (broker as any).adress ?? null,
        zip: (broker as any).zip ?? null,
        leadEmail: (broker as any).leadEmail ?? null,
        brokerListingLimit: (broker as any).brokerListingLimit ?? (broker as any).broker_listing_limit,
        profileImage: broker.profilePicture ?? null,
        role: broker.role ?? null,
      };
    }

    const user = await this.usersService.findById(brokerId);
    if (!user) throw new NotFoundException('User not found');

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? null,
      brokerListingLimit: (user as any).brokerListingLimit ?? (user as any).broker_listing_limit,
      profileImage: user.profilePicture ?? null,
      role: user.role ?? null,
    };
  }

  @UseGuards(SupabaseAuthGuard)
  @Patch('profile')
  async updateProfile(@Request() req, @Body() dto: UpdateBrokerDto) {
    const brokerId = req.user.id;
    if (!brokerId) throw new NotFoundException('Broker ID is missing from token.');

    const updateData: Partial<UpdateBrokerDto> = {};
    ['name', 'phone', 'fakePhone', 'profileImage', 'description', 'address', 'zip', 'leadEmail'].forEach((key) => {
      if (dto[key] !== undefined && dto[key] !== '') updateData[key] = dto[key];
    });

    if (!Object.keys(updateData).length) throw new BadRequestException('No fields to update.');

    const updatedBroker = await this.brokerService.updateProfile(brokerId, updateData as any);

    return {
      id: updatedBroker.id,
      name: updatedBroker.name,
      email: updatedBroker.email,
      phone: updatedBroker.phone ?? null,
      fakePhone: (updatedBroker as any).fakePhone ?? null,
      description: (updatedBroker as any).description ?? null,
      address: (updatedBroker as any).adress ?? null,
      zip: (updatedBroker as any).zip ?? null,
      leadEmail: (updatedBroker as any).leadEmail ?? null,
      brokerListingLimit: (updatedBroker as any).brokerListingLimit ?? (updatedBroker as any).broker_listing_limit,
      profileImage: updatedBroker.profilePicture ?? null,
    };
  }

  @Get('public/:id')
  async getPublicProfile(@Param('id') id: string) {
    const broker = await this.brokerService.findByIdWithListings(id);
    if (!broker) throw new NotFoundException('Broker not found');

    return {
      id: broker.id,
      name: broker.name,
      email: broker.email,
      leadEmail: (broker as any).leadEmail ?? null,
      phone: broker.phone ?? null,
      description: (broker as any).description ?? null,
      fakePhone: (broker as any).fakePhone ?? null,
      address: (broker as any).adress ?? null,
      profileImage: broker.profilePicture ?? null,
      leaseListings: broker.leaseListings ?? [],
    };
  }
}

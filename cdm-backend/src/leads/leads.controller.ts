import { Controller, Post, Body, Get, UseGuards, Delete, Param } from '@nestjs/common';
import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { CreateLeaseLeadDto } from './dto/create-lease-lead.dto';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) { }

  // POST /leads/submit -> Submit a new lead
  @Post('submit')
  async submitLead(@Body() createLeadDto: CreateLeadDto) {
    return this.leadsService.createLead(createLeadDto);
  }

  // POST /leads/lease-submit -> Submit a new lease lead
  @Post('lease-submit')
  async submitLeaseLead(@Body() createLeaseLeadDto: CreateLeaseLeadDto) {
    return this.leadsService.createLeaseLead(createLeaseLeadDto);
  }

  // GET /leads/my-leads -> Get leads for the currently authenticated dealer
  @UseGuards(SupabaseAuthGuard)
  @Get('my-leads') // Only the logged-in dealer can access their leads
  async getMyLeads(@CurrentUser() dealer: any) {
    return this.leadsService.getLeadsForDealer(dealer.id); // Pass dealer ID from the JWT token
  }

  // GET /leads/my-lease-leads -> Get lease leads for the currently authenticated dealer or broker
  @UseGuards(SupabaseAuthGuard)
  @Get('my-lease-leads')
  async getMyLeaseLeads(@CurrentUser() user: any) {
    return this.leadsService.getLeaseLeadsForDealer(user.id, user.role);
  }

  // DELETE /leads/:id -> delete a lead (dealer owner or admin)
  @UseGuards(SupabaseAuthGuard)
  @Delete(':id')
  async deleteLead(@Param('id') id: string, @CurrentUser() user: any) {
    return this.leadsService.deleteLead(id, user.id);
  }

  // DELETE /leads/lease/:id -> delete a lease lead (dealer owner or admin)
  @UseGuards(SupabaseAuthGuard)
  @Delete('lease/:id')
  async deleteLeaseLead(@Param('id') id: string, @CurrentUser() user: any) {
    return this.leadsService.deleteLeaseLead(id, user.id);
  }
}

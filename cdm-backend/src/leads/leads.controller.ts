import { Controller, Post, Body, Get, UseGuards, Delete, Param } from '@nestjs/common';
import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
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

  // GET /leads/my-leads -> Get leads for the currently authenticated dealer
  @UseGuards(SupabaseAuthGuard)
  @Get('my-leads') // Only the logged-in dealer can access their leads
  async getMyLeads(@CurrentUser() dealer: any) {
    return this.leadsService.getLeadsForDealer(dealer.id); // Pass dealer ID from the JWT token
  }

  // DELETE /leads/:id -> delete a lead (dealer owner or admin)
  @UseGuards(SupabaseAuthGuard)
  @Delete(':id')
  async deleteLead(@Param('id') id: string, @CurrentUser() user: any) {
    return this.leadsService.deleteLead(id, user.id);
  }
}

import { Controller, Post, Body, UseGuards, Req, HttpCode } from '@nestjs/common';
import { CreateSftpDto } from './dto/create-sftp.dto';
import { SftpService } from './sftp.service';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { Get, Query } from '@nestjs/common';

@Controller('dealer/sftp')
export class SftpController {
    constructor(private sftp: SftpService) { }

    @Post('create')
    @UseGuards(SupabaseAuthGuard)
    @HttpCode(201)
    async create(@Body() body: CreateSftpDto, @Req() req: any) {
        const dealerId = req.user?.id;
        const { username, password } = body;

        await this.sftp.createSftpForDealer(dealerId, username, password);
        // Do NOT return password
        return { ok: true };
    }

    // Public username availability check (used for real-time validation)
    @Get('check')
    async checkUsername(@Query('username') username: string) {
        const result = await this.sftp.isUsernameAvailable(username);
        return result;
    }

    @Post('change-password')
    @UseGuards(SupabaseAuthGuard)
    @HttpCode(200)
    async changePassword(@Body() body: { newPassword: string }, @Req() req: any) {
        const dealerId = req.user?.id;
        const { newPassword } = body;

        await this.sftp.changeSftpPassword(dealerId, newPassword);
        return { ok: true };
    }
}


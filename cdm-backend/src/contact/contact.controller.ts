import { Body, Controller, Get, Post, Patch, Delete, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

@Controller('contacts')
export class ContactController {
    constructor(private contactService: ContactService) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() body: CreateContactDto) {
        const created = await this.contactService.create(body);
        return { ok: true, contact: created };
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    async findAll() {
        const contacts = await this.contactService.findAll();
        return { ok: true, contacts };
    }

    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    async update(@Param('id') id: string, @Body() body: UpdateContactDto) {
        const updated = await this.contactService.update(id, body as any);
        return { ok: true, contact: updated };
    }

    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    async remove(@Param('id') id: string) {
        await this.contactService.remove(id);
        return { ok: true };
    }
}

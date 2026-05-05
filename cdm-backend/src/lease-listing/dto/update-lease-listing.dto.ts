import { PartialType } from '@nestjs/mapped-types';
import { CreateLeaseListingDto } from './create-lease-listing.dto';

export class UpdateLeaseListingDto extends PartialType(CreateLeaseListingDto) { }

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTradeInDto } from './dto/create-trade-in.dto';

@Injectable()
export class TradeInService {
    constructor(private prisma: PrismaService) { }

    async create(createTradeInDto: CreateTradeInDto) {
        return this.prisma.tradeInMyCar.create({
            data: {
                stateOfRegistration: createTradeInDto.stateOfRegistration,
                licensePlateOrVin: createTradeInDto.licensePlateOrVin,
                zipCode: createTradeInDto.zipCode,
                year: createTradeInDto.year,
                make: createTradeInDto.make,
                model: createTradeInDto.model,
                vin: createTradeInDto.vin,
                trim: createTradeInDto.trim,
                mileage: createTradeInDto.mileage,
                mileageConfirmed: createTradeInDto.mileageConfirmed,
                exteriorColor: createTradeInDto.exteriorColor,
                options: createTradeInDto.options,
                ownershipStatus: createTradeInDto.ownershipStatus,
                accidentHistory: createTradeInDto.accidentHistory,
                carCondition: createTradeInDto.carCondition,
                tireCondition: createTradeInDto.tireCondition,
                wheelDamage: createTradeInDto.wheelDamage,
                mechanicalDefects: createTradeInDto.mechanicalDefects,
                drivingIssues: createTradeInDto.drivingIssues,
                exteriorDamage: createTradeInDto.exteriorDamage,
                windshieldIssues: createTradeInDto.windshieldIssues,
                aftermarketParts: createTradeInDto.aftermarketParts,
                smokedIn: createTradeInDto.smokedIn,
                numberOfKeys: createTradeInDto.numberOfKeys,
                considerTradeIn: createTradeInDto.considerTradeIn,
                interestedIn: createTradeInDto.interestedIn,
                lookingFor: createTradeInDto.lookingFor,
                firstName: createTradeInDto.firstName,
                lastName: createTradeInDto.lastName,
                phone: createTradeInDto.phone,
                email: createTradeInDto.email,
            },
        });
    } async findAll() {
        return this.prisma.tradeInMyCar.findMany({
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findOne(id: string) {
        return this.prisma.tradeInMyCar.findUnique({
            where: { id },
        });
    }
}

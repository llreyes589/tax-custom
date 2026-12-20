import { BadRequestException, Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { SummaryService } from './summary.service';

class SlipDto {
  @IsString()
  @IsNotEmpty()
  type!: string;

  @IsString()
  @IsNotEmpty()
  issuer!: string;

  @IsInt()
  @Type(() => Number)
  amount!: number;
}

class CreateReturnDto {
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @IsInt()
  @Type(() => Number)
  taxYear!: number;

  @IsOptional()
  @IsString()
  medical?: string;

  @IsOptional()
  @IsString()
  donationsEligible?: string;

  @IsOptional()
  @IsBoolean()
  northernEligible?: boolean;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  northernResidencyDays?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SlipDto)
  slips?: SlipDto[];
}

@Controller('returns')
export class ReturnsController {
  constructor(private readonly summary: SummaryService) {}

  @Get()
  list() {
    return this.summary.list();
  }

  @Get(':clientId/:taxYear')
  getSummary(@Param('clientId') clientId: string, @Param('taxYear') taxYear: string) {
    if (!taxYear) throw new BadRequestException('taxYear is required');
    return this.summary.forClientAndYear(clientId, Number(taxYear));
  }

  @Post()
  @HttpCode(201)
  create(@Body() body: CreateReturnDto) {
    return this.summary.createReturn(body as never);
  }
}

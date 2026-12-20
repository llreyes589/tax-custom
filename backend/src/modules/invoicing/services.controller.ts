import { Controller, Get } from '@nestjs/common';
import { StoreService } from '../../common/store';

@Controller('services')
export class ServicesController {
  constructor(private readonly store: StoreService) {}

  @Get()
  list() {
    return this.store.services;
  }
}

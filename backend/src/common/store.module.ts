import { Global, Module } from '@nestjs/common';
import { StoreService } from './store';

@Global()
@Module({
  providers: [StoreService],
  exports: [StoreService],
})
export class StoreModule {}

import { Module } from '@nestjs/common';
import { SalidasCampoController } from './salidas-campo.controller';
import { SalidasCampoService } from './salidas-campo.service';

@Module({
  controllers: [SalidasCampoController],
  providers: [SalidasCampoService],
  exports: [SalidasCampoService],
})
export class SalidasCampoModule {}

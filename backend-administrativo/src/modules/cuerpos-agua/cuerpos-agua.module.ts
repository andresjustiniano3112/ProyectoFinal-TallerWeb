import { Module } from '@nestjs/common';
import { CuerposAguaController } from './cuerpos-agua.controller';
import { CuerposAguaService } from './cuerpos-agua.service';

@Module({
  controllers: [CuerposAguaController],
  providers: [CuerposAguaService],
  exports: [CuerposAguaService],
})
export class CuerposAguaModule {}

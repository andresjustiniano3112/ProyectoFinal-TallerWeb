import { Controller, Get, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { CuerposAguaModule } from './modules/cuerpos-agua/cuerpos-agua.module';
import { LocalidadesModule } from './modules/localidades/localidades.module';
import { MuestreosModule } from './modules/muestreos/muestreos.module';
import { PublicoModule } from './modules/publico/publico.module';
import { ReportesModule } from './modules/reportes/reportes.module';
import { SalidasCampoModule } from './modules/salidas-campo/salidas-campo.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';

@Controller('health')
class HealthController {
  @Get()
  check() {
    return { status: 'ok', service: 'backend-administrativo' };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsuariosModule,
    LocalidadesModule,
    CuerposAguaModule,
    SalidasCampoModule,
    MuestreosModule,
    ReportesModule,
    PublicoModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { FilesService } from './application/files.service';
import { JwtStrategy } from './infrastructure/auth/jwt.strategy';
import { FilesController } from './infrastructure/http/files.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  controllers: [FilesController],
  providers: [FilesService, JwtStrategy],
})
export class AppModule {}

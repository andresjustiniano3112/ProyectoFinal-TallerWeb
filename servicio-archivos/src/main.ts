import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Servicio de Archivos - Control de Calidad de Agua')
    .setDescription('Microservicio dedicado al almacenamiento y streaming de imágenes y videos')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('files/docs', app, document);

  const port = Number(process.env.PORT) || 3001;
  await app.listen(port);
  console.log(`servicio-archivos escuchando en el puerto ${port}`);
}
bootstrap();

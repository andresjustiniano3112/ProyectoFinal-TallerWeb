import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RolUsuario } from '@prisma/client';

export interface AuthUser {
  userId: string;
  email: string;
  rol: RolUsuario;
  nombreCompleto: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as AuthUser;
  },
);

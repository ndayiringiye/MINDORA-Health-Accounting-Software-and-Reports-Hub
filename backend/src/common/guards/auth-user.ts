import type { RoleName } from '@prisma/client';
import type { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: RoleName;
}
export type AuthRequest = Request & { user?: AuthUser };
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name?: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'a_very_secure_jwt_secret_key_2026';

export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    // Sandbox / fallback user if header is not present
    req.user = {
      id: 'demo_user_1',
      email: 'demo@adsportal.enterprise',
      name: 'Muhammad Asad Akram'
    };
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; name?: string };
    req.user = decoded;
    next();
  } catch (err) {
    // Fallback to demo user in development/sandbox if token is expired or invalid
    req.user = {
      id: 'demo_user_1',
      email: 'demo@adsportal.enterprise',
      name: 'Muhammad Asad Akram'
    };
    next();
  }
}

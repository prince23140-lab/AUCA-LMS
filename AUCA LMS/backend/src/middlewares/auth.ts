import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

/**
 * AUTHENTICATION MIDDLEWARE
 * Provides utilities to secure API endpoints using JSON Web Tokens (JWT).
 * Includes identity verification and role-based access control (RBAC).
 */

// Extend Express Request type to include the authenticated user
export interface AuthRequest extends Request {
  user?: {
    userId: number;
    role: string;
  };
}

/**
 * AUTHENTICATE: Verifies that the request contains a valid JWT.
 */
export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // 1. Get the token from the Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Token missing.' });
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify the token using the secret key
    const secret = process.env.JWT_SECRET || 'super-secret-key-for-auca-lms-jwt-token';
    const decoded = jwt.verify(token, secret) as { userId: number; role: string };

    // 3. Attach the decoded user information to the request object
    req.user = decoded;

    // 4. Proceed to the next middleware or route handler
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// Middleware to authorize specific roles (Admin, Librarian, Student)
export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // 1. Ensure the user is authenticated first
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated.' });
    }

    // 2. Check if the user's role is in the list of allowed roles (case-insensitive)
    const userRole = req.user.role.toUpperCase();
    const roles = allowedRoles.map(r => r.toUpperCase());

    if (!roles.includes(userRole)) {
      return res.status(403).json({ message: `Access denied. You do not have the required permissions. (User: ${userRole}, Required: ${roles.join(', ')})` });
    }

    // 3. If authorized, proceed
    next();
  };
};

import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { prisma } from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'sjciqac-portal-secret-key-super-secure-2026';
const COOKIE_NAME = 'iqac_token';

export interface TokenPayload {
  userId: string;
  username: string;
  name: string;
  role: 'DEPARTMENT' | 'DIRECTOR' | 'STAFF' | 'ADMIN' | 'ADMINISTRATOR';
  invitationRole?: 'DEPARTMENT' | 'DIRECTOR' | 'STAFF' | 'ADMIN' | 'ADMINISTRATOR';
  sessionId?: string;
  departmentId?: string | null;
  shift?: string | null;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (err) {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getCurrentUser(): Promise<TokenPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;

  let dbUser = null;
  try {
    dbUser = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { department: true }
    });
  } catch (err) {
    console.error('[auth] getCurrentUser db query error:', err);
  }

  // 1. Fallback for non-DB users (e.g. Faculty Directory users)
  if (!dbUser) {
    let role = payload.role;
    let name = payload.name;
    let departmentId = payload.departmentId;

    try {
      const fs = require('fs');
      const path = require('path');
      const facPath = path.join(process.cwd(), 'data', 'faculty_directory.json');
      if (fs.existsSync(facPath)) {
        const facData = JSON.parse(fs.readFileSync(facPath, 'utf8'));
        const f = (facData.faculty || []).find(
          (x: any) =>
            x.id === payload.userId ||
            (x.username && payload.username && x.username.toLowerCase() === payload.username.toLowerCase()) ||
            (x.code && payload.username && x.code.toUpperCase() === payload.username.toUpperCase())
        );
        if (f) {
          role = f.invitationRole || payload.role;
          name = f.name || payload.name;
        }
      }
    } catch {}

    const uname = (payload.username || '').toLowerCase();
    try {
      const { getAcademicRoles } = require('./academic-roles');
      const academicRoles = getAcademicRoles();
      const custom = academicRoles?.userDesignations?.[uname] || academicRoles?.userDesignations?.[payload.username] || {};
      if (custom.invitationRole) {
        role = custom.invitationRole;
      }
    } catch {}

    if (uname === 'staff' || uname === 'admin') {
      if (role === 'STAFF') role = 'ADMINISTRATOR';
    }

    return {
      userId: payload.userId,
      username: payload.username,
      name,
      role: role as any,
      invitationRole: role as any,
      departmentId: departmentId || null,
      shift: payload.shift || null,
      sessionId: payload.sessionId,
    };
  }

  // 2. User exists in Prisma DB
  let resolvedRole = dbUser.role;
  const uname = dbUser.username.toLowerCase();

  if (dbUser.role === 'ADMIN') {
    resolvedRole = 'ADMIN';
  } else if (dbUser.role === 'DIRECTOR') {
    resolvedRole = 'DIRECTOR';
  } else if (dbUser.role === 'ADMINISTRATOR' || uname === 'staff') {
    resolvedRole = 'ADMINISTRATOR';
  } else {
    try {
      const fs = require('fs');
      const path = require('path');
      const facPath = path.join(process.cwd(), 'data', 'faculty_directory.json');
      if (fs.existsSync(facPath)) {
        const facData = JSON.parse(fs.readFileSync(facPath, 'utf8'));
        const f = (facData.faculty || []).find(
          (x: any) =>
            (x.username && x.username.toLowerCase() === uname) ||
            (x.code && x.code.toLowerCase() === uname)
        );
        if (f && f.invitationRole) {
          resolvedRole = f.invitationRole;
        }
      }
    } catch {}

    try {
      const { getAcademicRoles } = require('./academic-roles');
      const academicRoles = getAcademicRoles();
      const custom = academicRoles?.userDesignations?.[uname] || academicRoles?.userDesignations?.[dbUser.username] || {};
      if (custom.invitationRole) {
        resolvedRole = custom.invitationRole;
      }
    } catch {}
  }

  return {
    userId: dbUser.id,
    username: dbUser.username,
    name: dbUser.name,
    role: resolvedRole as any,
    invitationRole: resolvedRole as any,
    departmentId: dbUser.departmentId,
    shift: dbUser.department?.shift || null,
    sessionId: payload.sessionId,
  };
}

export const AUTH_COOKIE_NAME = COOKIE_NAME;

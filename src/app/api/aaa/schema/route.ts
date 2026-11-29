import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logAction } from '@/lib/action-logger';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const SCHEMA_FILE = path.join(process.cwd(), 'data', 'aaa_custom_schema.json');

function extractUsername(req: NextRequest): string {
  try {
    const token = req.cookies.get('iqac_token')?.value;
    if (token) {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
        if (payload?.username) return String(payload.username).toUpperCase();
      }
    }
  } catch {}
  return 'ADMIN';
}

export async function GET() {
  try {
    if (fs.existsSync(SCHEMA_FILE)) {
      const raw = fs.readFileSync(SCHEMA_FILE, 'utf8');
      const schema = JSON.parse(raw);
      return NextResponse.json({ success: true, schema });
    }
    return NextResponse.json({ success: true, schema: null });
  } catch (err: any) {
    console.error('[AAA Schema GET] Error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { schema } = body;

    if (!schema) {
      return NextResponse.json({ error: 'Schema payload is required' }, { status: 400 });
    }

    const dataDir = path.dirname(SCHEMA_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    fs.writeFileSync(SCHEMA_FILE, JSON.stringify(schema, null, 2), 'utf8');

    const username = extractUsername(req);
    await logAction({
      req,
      username,
      role: 'ADMIN',
      action: 'UPDATE',
      module: 'AAA',
      details: 'Administrator modified Master Questionnaire / Attribute Cards Schema',
    });

    return NextResponse.json({ success: true, message: 'Questionnaire schema saved successfully to server database.' });
  } catch (err: any) {
    console.error('[AAA Schema POST] Error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

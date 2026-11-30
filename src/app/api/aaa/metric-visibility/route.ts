import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const VISIBILITY_FILE = path.join(process.cwd(), 'data', 'aaa_hidden_metrics.json');

function readHiddenMetrics(): string[] {
  try {
    if (fs.existsSync(VISIBILITY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(VISIBILITY_FILE, 'utf8'));
      if (Array.isArray(parsed?.hiddenMetrics)) {
        return parsed.hiddenMetrics.map((x: any) => String(x));
      }
    }
  } catch {}
  return [];
}

function writeHiddenMetrics(list: string[]) {
  const dir = path.dirname(VISIBILITY_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    VISIBILITY_FILE,
    JSON.stringify({ hiddenMetrics: Array.from(new Set(list)), updatedAt: new Date().toISOString() }, null, 2),
    'utf8'
  );
}

export async function GET() {
  const hiddenMetrics = readHiddenMetrics();
  return NextResponse.json({ success: true, hiddenMetrics });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session || (session.role !== 'ADMIN' && session.username?.toLowerCase() !== 'admin')) {
      return NextResponse.json({ error: 'Only IQAC Administrators can hide or show metrics.' }, { status: 403 });
    }

    const body = await req.json();
    let current = readHiddenMetrics();

    if (Array.isArray(body?.hiddenMetrics)) {
      current = body.hiddenMetrics.map((x: any) => String(x));
    } else if (body?.sheetKey) {
      const key = String(body.sheetKey);
      const shouldHide = Boolean(body.hidden);
      if (shouldHide) {
        if (!current.includes(key)) current.push(key);
      } else {
        current = current.filter((k) => k !== key);
      }
    }

    writeHiddenMetrics(current);
    return NextResponse.json({ success: true, hiddenMetrics: current });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update metric visibility' }, { status: 500 });
  }
}

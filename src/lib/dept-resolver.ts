import { prisma } from '@/lib/prisma';
import fs from 'fs';
import path from 'path';

export function normalizeDeptName(name: string): string {
  return (name || '')
    .toLowerCase()
    .replace(/pg\s*&\s*research\s*/gi, '')
    .replace(/department\s+of\s+/gi, '')
    .replace(/dept\.?\s+of\s+/gi, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

export async function ensureAndResolveDepartment(deptName?: string | null, deptCode?: string | null) {
  const cleanName = (deptName || '').trim();
  const cleanCode = (deptCode || '').trim();
  if (!cleanName && !cleanCode) return null;

  const allDepts = await prisma.department.findMany({
    select: { id: true, name: true, code: true, shift: true, isActive: true },
  });

  // 1. Exact case-insensitive name match
  let matched = allDepts.find(
    (d) => cleanName && d.name.toLowerCase().trim() === cleanName.toLowerCase()
  );

  // 2. Normalized name match (ignoring "Dept. of", "Department of", "PG & Research")
  if (!matched && cleanName) {
    const targetNorm = normalizeDeptName(cleanName);
    if (targetNorm) {
      matched = allDepts.find((d) => normalizeDeptName(d.name) === targetNorm);
    }
  }

  // 3. Exact code match
  if (!matched && cleanCode) {
    matched = allDepts.find((d) => d.code.toLowerCase() === cleanCode.toLowerCase());
  }

  // 4. Create missing department automatically in database if it doesn't exist
  if (!matched && cleanName) {
    const baseCode = (cleanCode || normalizeDeptName(cleanName).slice(0, 12) || 'DEPT')
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, '');
    let uniqueCode = baseCode;
    let suffix = 1;
    const existingCodes = new Set(allDepts.map((d) => d.code.toUpperCase()));
    while (existingCodes.has(uniqueCode)) {
      uniqueCode = `${baseCode}_${suffix++}`;
    }

    try {
      matched = await prisma.department.create({
        data: {
          name: cleanName,
          code: uniqueCode,
          shift: 'Shift I',
          isActive: true,
        },
        select: { id: true, name: true, code: true, shift: true, isActive: true },
      });
    } catch {
      matched = await prisma.department.findFirst({
        where: { name: cleanName },
        select: { id: true, name: true, code: true, shift: true, isActive: true },
      }) || undefined;
    }
  }

  return matched || null;
}

export async function syncMissingFacultyDepartments(): Promise<void> {
  try {
    const facPath = path.join(process.cwd(), 'data', 'faculty_directory.json');
    if (!fs.existsSync(facPath)) return;
    const facData = JSON.parse(fs.readFileSync(facPath, 'utf8'));
    const faculty = Array.isArray(facData?.faculty) ? facData.faculty : [];

    const allDepts = await prisma.department.findMany({ select: { name: true, code: true } });
    const existingNorms = new Set(allDepts.map((d) => normalizeDeptName(d.name)));
    const existingExact = new Set(allDepts.map((d) => d.name.toLowerCase().trim()));
    const existingCodes = new Set(allDepts.map((d) => d.code.toUpperCase()));

    const seenNew = new Set<string>();
    for (const f of faculty) {
      const rawName = (f.departmentName || '').trim();
      if (!rawName) continue;
      const lower = rawName.toLowerCase();
      const norm = normalizeDeptName(rawName);
      if (existingExact.has(lower) || (norm && existingNorms.has(norm)) || seenNew.has(norm || lower)) {
        continue;
      }
      seenNew.add(norm || lower);

      const baseCode = (f.code || norm.slice(0, 12) || 'DEPT').toUpperCase().replace(/[^A-Z0-9_]/g, '');
      let uniqueCode = baseCode || 'DEPT';
      let idx = 1;
      while (existingCodes.has(uniqueCode)) {
        uniqueCode = `${baseCode}_${idx++}`;
      }
      existingCodes.add(uniqueCode);

      try {
        await prisma.department.create({
          data: {
            name: rawName,
            code: uniqueCode,
            shift: 'Shift I',
            isActive: true,
          },
        });
      } catch {}
    }
  } catch {}
}

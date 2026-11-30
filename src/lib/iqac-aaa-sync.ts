import { prisma } from '@/lib/prisma';

const META_COLS = new Set(['id', 'department_id', 'department_name', 'submitted_by', 'academic_year', 'created_at', 'updated_at']);

let cachedTableCols: Record<string, string[]> | null = null;

function toSnakeCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/__+/g, '_')
    .toLowerCase();
}

async function getIqacAaaTableColumns(): Promise<Record<string, string[]>> {
  if (cachedTableCols) return cachedTableCols;
  const rows = await prisma.$queryRawUnsafe<Array<{ TABLE_NAME: string; COLUMN_NAME: string }>>(
    `SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'iqac_aaa' ORDER BY TABLE_NAME, ORDINAL_POSITION`
  );
  const map: Record<string, string[]> = {};
  for (const r of rows) {
    if (!map[r.TABLE_NAME]) map[r.TABLE_NAME] = [];
    map[r.TABLE_NAME].push(r.COLUMN_NAME);
  }
  cachedTableCols = map;
  return map;
}

function resolveTableName(sheetKey: string, subKey?: string): string | null {
  if (sheetKey === '1.2') {
    if (subKey === '1.2_a') return 'metric_1_2a';
    if (subKey === '1.2_b') return 'metric_1_2b';
    return null;
  }
  if (/^1\.\d+$/.test(sheetKey)) {
    return `metric_${sheetKey.replace('.', '_')}`;
  }
  const m = sheetKey.match(/^(\d+)_\1_(\d+)$/);
  if (m) {
    return `metric_${m[1]}_${m[2]}`;
  }
  if (sheetKey === '10_attribute_x') {
    return 'metric_10_1';
  }
  return null;
}

function mapRowToDbColumns(
  row: Record<string, any>,
  validCols: string[],
  extraFields: Record<string, any> = {}
): Record<string, any> {
  const merged = { ...row, ...extraFields };
  const normalizedMap: Record<string, any> = {};
  for (const [k, v] of Object.entries(merged)) {
    const snake = toSnakeCase(k);
    const noTrail = snake.replace(/_+$/, '');
    normalizedMap[k.toLowerCase()] = v;
    normalizedMap[snake] = v;
    normalizedMap[noTrail] = v;
  }

  const result: Record<string, any> = {};
  for (const col of validCols) {
    if (META_COLS.has(col)) continue;
    const colNoTrail = col.replace(/_+$/, '');
    if (normalizedMap[col] !== undefined) {
      result[col] = normalizedMap[col];
    } else if (normalizedMap[colNoTrail] !== undefined) {
      result[col] = normalizedMap[colNoTrail];
    } else if (col === 's_no' && normalizedMap['sno'] !== undefined) {
      result[col] = normalizedMap['sno'];
    } else if (col === 'sno' && normalizedMap['s_no'] !== undefined) {
      result[col] = normalizedMap['s_no'];
    }
  }
  return result;
}

async function replaceMetricRows(
  tableName: string,
  validCols: string[],
  deptIdNum: number,
  deptName: string,
  academicYear: string,
  submitter: string,
  rows: Array<{ row: Record<string, any>; extra?: Record<string, any> }>
) {
  await prisma.$executeRawUnsafe(
    `DELETE FROM \`iqac_aaa\`.\`${tableName}\` WHERE department_name = ? AND academic_year = ?`,
    deptName,
    academicYear
  );

  if (!rows || rows.length === 0) return;

  const dataCols = validCols.filter(c => !META_COLS.has(c));
  const insertCols = ['department_id', 'department_name', 'submitted_by', 'academic_year', ...dataCols];
  const colListSql = insertCols.map(c => `\`${c}\``).join(', ');
  const placeholders = insertCols.map(() => '?').join(', ');
  const insertSql = `INSERT INTO \`iqac_aaa\`.\`${tableName}\` (${colListSql}) VALUES (${placeholders})`;

  for (const item of rows) {
    const mapped = mapRowToDbColumns(item.row, validCols, item.extra || {});
    const rowSubmitter = item.row.submitted_by || item.row.submittedBy || submitter;
    const values = [
      deptIdNum,
      deptName,
      String(rowSubmitter || submitter),
      academicYear,
      ...dataCols.map(c => (mapped[c] !== undefined && mapped[c] !== null ? String(mapped[c]) : null)),
    ];
    await prisma.$executeRawUnsafe(insertSql, ...values);
  }
}

export async function syncSubmissionToIqacAaa(params: {
  departmentId?: string | number | null;
  departmentName: string;
  academicYear: string;
  submittedBy: string;
  data: any;
}): Promise<void> {
  try {
    const { departmentId, departmentName, academicYear, submittedBy, data } = params;
    if (!data || !data.attributeFormData) return;

    const deptIdNum = Number.isFinite(Number(departmentId)) && Number(departmentId) > 0
      ? Math.trunc(Number(departmentId))
      : 1;

    const tableCols = await getIqacAaaTableColumns();

    for (const [, cardContent] of Object.entries(data.attributeFormData as Record<string, any>)) {
      if (!cardContent || typeof cardContent !== 'object') continue;

      for (const [sheetKey, metricContent] of Object.entries(cardContent as Record<string, any>)) {
        if (sheetKey === 'PART-A' && metricContent && typeof metricContent === 'object') {
          if (Array.isArray(metricContent.facultyDetails) && tableCols['metric_part_a_faculty']) {
            await replaceMetricRows(
              'metric_part_a_faculty',
              tableCols['metric_part_a_faculty'],
              deptIdNum,
              departmentName,
              academicYear,
              submittedBy,
              metricContent.facultyDetails.map((r: any) => ({
                row: r,
                extra: { cadre_category: r.cadre || r.cadre_category || r.category || '' },
              }))
            );
          }
          if (Array.isArray(metricContent.studentDetails) && tableCols['metric_part_a_students']) {
            await replaceMetricRows(
              'metric_part_a_students',
              tableCols['metric_part_a_students'],
              deptIdNum,
              departmentName,
              academicYear,
              submittedBy,
              metricContent.studentDetails.map((r: any) => ({
                row: r,
                extra: { programme_level: r.level || r.programme_level || r.programme || '' },
              }))
            );
          }
          continue;
        }

        if (Array.isArray(metricContent)) {
          const tableName = resolveTableName(sheetKey);
          if (tableName && tableCols[tableName]) {
            await replaceMetricRows(
              tableName,
              tableCols[tableName],
              deptIdNum,
              departmentName,
              academicYear,
              submittedBy,
              metricContent.map((r: any) => ({ row: r }))
            );
          }
        } else if (metricContent && typeof metricContent === 'object') {
          // Multi-table (1.2_a, 1.2_b) or Batch-table (1.5, 1.6)
          if (sheetKey === '1.2') {
            for (const [subKey, subArr] of Object.entries(metricContent as Record<string, any>)) {
              if (!Array.isArray(subArr)) continue;
              const tableName = resolveTableName(sheetKey, subKey);
              if (tableName && tableCols[tableName]) {
                await replaceMetricRows(
                  tableName,
                  tableCols[tableName],
                  deptIdNum,
                  departmentName,
                  academicYear,
                  submittedBy,
                  subArr.map((r: any) => ({ row: r }))
                );
              }
            }
          } else {
            // Batch table (1.5, 1.6)
            const tableName = resolveTableName(sheetKey);
            if (tableName && tableCols[tableName]) {
              const allBatchRows: Array<{ row: Record<string, any>; extra?: Record<string, any> }> = [];
              for (const [batchName, batchArr] of Object.entries(metricContent as Record<string, any>)) {
                if (!Array.isArray(batchArr)) continue;
                for (const r of batchArr) {
                  allBatchRows.push({ row: r, extra: { batch_name: batchName } });
                }
              }
              await replaceMetricRows(
                tableName,
                tableCols[tableName],
                deptIdNum,
                departmentName,
                academicYear,
                submittedBy,
                allBatchRows
              );
            }
          }
        }
      }
    }
  } catch (err) {
    console.error('[iqac-aaa-sync] Failed syncing to iqac_aaa:', err);
  }
}

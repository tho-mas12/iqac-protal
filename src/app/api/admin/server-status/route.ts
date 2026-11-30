import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import os from 'os';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export const dynamic = 'force-dynamic';

function getFolderStats(dirPath: string): { totalSize: number; fileCount: number } {
  let totalSize = 0;
  let fileCount = 0;

  if (!fs.existsSync(dirPath)) {
    return { totalSize: 0, fileCount: 0 };
  }

  function walk(currentPath: string) {
    try {
      const entries = fs.readdirSync(currentPath, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(currentPath, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else if (entry.isFile()) {
          try {
            const stats = fs.statSync(fullPath);
            totalSize += stats.size;
            fileCount++;
          } catch {}
        }
      }
    } catch {}
  }

  walk(dirPath);
  return { totalSize, fileCount };
}

function formatBytes(bytes: number, decimals = 2): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(' ');
}

function readJsonSafe<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {}
  return fallback;
}

function getBackupInfo() {
  const backupDir = '/var/backups/iqac-portal';
  const statusFile = path.join(backupDir, 'backup-status.json');
  const statusData = readJsonSafe<any>(statusFile, null);

  let filesCount = 0;
  let totalBackupBytes = 0;
  let latestFile: string | null = null;
  let latestMtime: string | null = null;

  try {
    if (fs.existsSync(backupDir)) {
      const files = fs
        .readdirSync(backupDir)
        .filter((f) => f.endsWith('.sql.gz') || f.endsWith('.tar.gz'))
        .map((f) => {
          const st = fs.statSync(path.join(backupDir, f));
          return { name: f, size: st.size, mtime: st.mtime };
        })
        .sort((a, b) => b.mtime.getTime() - a.mtime.getTime());

      filesCount = files.length;
      totalBackupBytes = files.reduce((acc, f) => acc + f.size, 0);
      if (files.length > 0) {
        latestFile = files[0].name;
        latestMtime = files[0].mtime.toISOString();
      }
    }
  } catch {}

  return {
    enabled: fs.existsSync('/usr/local/bin/iqac-db-backup.sh'),
    schedule: 'Every 6 hours (00:00, 06:00, 12:00, 18:00) • 14-day retention',
    lastBackupAt: statusData?.lastBackupAt || latestMtime,
    lastBackupStatus: statusData?.status || (filesCount > 0 ? 'SUCCESS' : 'PENDING'),
    lastBackupSize: statusData?.totalSizeFormatted || formatBytes(totalBackupBytes),
    latestFile: statusData?.latestFile || latestFile,
    filesCount,
    totalBackupSize: formatBytes(totalBackupBytes),
    databases: statusData?.databases || ['iqac_portal', 'iqac_aaa', 'iqac_course_plan'],
  };
}

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    // 1. Disk Storage Calculation
    let diskStats = {
      total: 0,
      free: 0,
      used: 0,
      percentUsed: 0,
      formattedTotal: 'N/A',
      formattedFree: 'N/A',
      formattedUsed: 'N/A',
    };

    try {
      const rootPath = process.platform === 'win32' ? process.cwd().split(path.sep)[0] + path.sep : '/';
      const statfs = fs.statfsSync ? fs.statfsSync(rootPath) : null;
      if (statfs) {
        const total = statfs.blocks * statfs.bsize;
        const free = statfs.bavail * statfs.bsize;
        const used = total - free;
        const percentUsed = total > 0 ? Math.round((used / total) * 100) : 0;

        diskStats = {
          total,
          free,
          used,
          percentUsed,
          formattedTotal: formatBytes(total),
          formattedFree: formatBytes(free),
          formattedUsed: formatBytes(used),
        };
      }
    } catch {}

    // 2. Uploads & Data Directory Storage
    const uploadsFolder = getFolderStats(path.join(process.cwd(), 'public', 'uploads'));
    const dataFolder = getFolderStats(path.join(process.cwd(), 'data'));

    // 3. RAM / Memory Usage
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memPercent = Math.round((usedMem / totalMem) * 100);

    const memoryStats = {
      total: totalMem,
      free: freeMem,
      used: usedMem,
      percentUsed: memPercent,
      formattedTotal: formatBytes(totalMem),
      formattedFree: formatBytes(freeMem),
      formattedUsed: formatBytes(usedMem),
    };

    // 4. Node.js Process & OS Health
    const processMem = process.memoryUsage();
    const cpus = os.cpus();
    const systemHealth = {
      platform: os.platform(),
      osType: os.type(),
      osRelease: os.release(),
      arch: os.arch(),
      hostname: os.hostname(),
      serverUptime: formatUptime(os.uptime()),
      processUptime: formatUptime(process.uptime()),
      nodeVersion: process.version,
      cpuModel: cpus.length > 0 ? cpus[0].model : 'Unknown',
      cpuCores: cpus.length,
      processRss: formatBytes(processMem.rss),
      processHeapUsed: formatBytes(processMem.heapUsed),
      processHeapTotal: formatBytes(processMem.heapTotal),
    };

    // 5. Whole-Website Database & Module Usage Metrics
    const [
      invitationsCount,
      departmentsCount,
      usersCount,
      historyCount,
      settingsCount,
      approvedCount,
      pendingCount,
      remarksCount,
      aaaSubmissionsCount,
      aaaMetricRecordsCount,
      actionLogsCount,
      recentActionLogs,
    ] = await Promise.all([
      prisma.invitation.count().catch(() => 0),
      prisma.department.count().catch(() => 0),
      prisma.user.count().catch(() => 0),
      prisma.invitationHistory.count().catch(() => 0),
      prisma.systemSettings.count().catch(() => 0),
      prisma.invitation.count({ where: { status: 'APPROVED' } }).catch(() => 0),
      prisma.invitation.count({ where: { status: 'PENDING' } }).catch(() => 0),
      prisma.invitation.count({ where: { status: 'REMARKS' } }).catch(() => 0),
      prisma.aAASubmission.count().catch(() => 0),
      prisma.aAAMetricRecord.count().catch(() => 0),
      prisma.actionLog.count().catch(() => 0),
      prisma.actionLog
        .findMany({
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            username: true,
            role: true,
            action: true,
            module: true,
            targetName: true,
            details: true,
            createdAt: true,
          },
        })
        .catch(() => []),
    ]);

    // Course Plan & iqac_aaa normalized metrics counts
    let coursePlansCount = 0;
    let coursePlanUsersCount = 0;
    let coursePlanTlCount = 0;
    let iqacAaaMetricTablesCount = 0;
    let iqacAaaMetricRowsEstimate = 0;

    try {
      const cp1 = await prisma.$queryRawUnsafe<Array<{ cnt: any }>>(
        `SELECT COUNT(*) AS cnt FROM \`iqac_course_plan\`.\`course_plan_2026_27\``
      );
      coursePlansCount = Number(cp1?.[0]?.cnt || 0);
    } catch {}
    try {
      const cp2 = await prisma.$queryRawUnsafe<Array<{ cnt: any }>>(
        `SELECT COUNT(*) AS cnt FROM \`iqac_course_plan\`.\`course_plan_users\``
      );
      coursePlanUsersCount = Number(cp2?.[0]?.cnt || 0);
    } catch {}
    try {
      const cp3 = await prisma.$queryRawUnsafe<Array<{ cnt: any }>>(
        `SELECT COUNT(*) AS cnt FROM \`iqac_course_plan\`.\`course_plan_tl_practices\``
      );
      coursePlanTlCount = Number(cp3?.[0]?.cnt || 0);
    } catch {}
    try {
      const aaaMeta = await prisma.$queryRawUnsafe<Array<{ tcnt: any; rsum: any }>>(
        `SELECT COUNT(*) AS tcnt, COALESCE(SUM(TABLE_ROWS), 0) AS rsum FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'iqac_aaa' AND TABLE_NAME LIKE 'metric_%'`
      );
      iqacAaaMetricTablesCount = Number(aaaMeta?.[0]?.tcnt || 0);
      iqacAaaMetricRowsEstimate = Number(aaaMeta?.[0]?.rsum || 0);
    } catch {}

    // JSON-backed modules (Appraisal, Active Sessions, MQC/HODs, Announcements)
    const dataDir = path.join(process.cwd(), 'data');
    const activeSessionsRaw = readJsonSafe<Record<string, any>>(path.join(dataDir, 'active_sessions.json'), {});
    const activeSessionsCount = Object.keys(activeSessionsRaw || {}).length;

    const appraisalRaw = readJsonSafe<any>(path.join(dataDir, 'appraisal_questions.json'), { questions: [] });
    const appraisalQuestionsCount = Array.isArray(appraisalRaw)
      ? appraisalRaw.length
      : Array.isArray(appraisalRaw?.questions)
        ? appraisalRaw.questions.length
        : 0;

    const announcementsRaw = readJsonSafe<any>(path.join(dataDir, 'announcements.json'), []);
    const announcementsCount = Array.isArray(announcementsRaw)
      ? announcementsRaw.length
      : Array.isArray(announcementsRaw?.announcements)
        ? announcementsRaw.announcements.length
        : 0;

    const mqcRaw = readJsonSafe<any>(path.join(dataDir, 'mqc_members.json'), { members: [] });
    const mqcMembersCount = Array.isArray(mqcRaw)
      ? mqcRaw.length
      : Array.isArray(mqcRaw?.members)
        ? mqcRaw.members.length
        : 0;

    const totalPortalRecords =
      invitationsCount +
      departmentsCount +
      usersCount +
      historyCount +
      settingsCount +
      aaaSubmissionsCount +
      aaaMetricRecordsCount +
      actionLogsCount +
      coursePlansCount +
      coursePlanUsersCount +
      coursePlanTlCount;

    const databaseStats = {
      totalDatabases: 3, // iqac_portal, iqac_aaa, iqac_course_plan
      totalTables: 8 + iqacAaaMetricTablesCount + 5,
      invitationsCount,
      departmentsCount,
      usersCount,
      historyCount,
      settingsCount,
      approvedCount,
      pendingCount,
      remarksCount,
      aaaSubmissionsCount,
      aaaMetricRecordsCount,
      iqacAaaMetricTablesCount,
      iqacAaaMetricRowsEstimate,
      coursePlansCount,
      coursePlanUsersCount,
      coursePlanTlCount,
      appraisalQuestionsCount,
      announcementsCount,
      mqcMembersCount,
      activeSessionsCount,
      actionLogsCount,
      totalRecords: totalPortalRecords,
    };

    const backup = getBackupInfo();

    const securityStatus = {
      mysqlLocalhostOnly: true,
      sessionLockEnabled: true,
      securityHeadersEnabled: true,
      httpOnlyCookies: true,
      adminRoleEnforced: true,
    };

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      disk: diskStats,
      uploads: {
        totalSize: uploadsFolder.totalSize,
        fileCount: uploadsFolder.fileCount,
        formattedSize: formatBytes(uploadsFolder.totalSize),
        path: '/public/uploads',
      },
      dataStorage: {
        totalSize: dataFolder.totalSize,
        fileCount: dataFolder.fileCount,
        formattedSize: formatBytes(dataFolder.totalSize),
      },
      memory: memoryStats,
      system: systemHealth,
      database: databaseStats,
      recentActionLogs,
      backup,
      security: securityStatus,
    });
  } catch (error: any) {
    console.error('Error fetching server status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch server metrics', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    if (body?.action !== 'backup_now') {
      return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
    }

    const scriptPath = '/usr/local/bin/iqac-db-backup.sh';
    if (!fs.existsSync(scriptPath)) {
      return NextResponse.json(
        { error: 'Backup script not found on this host.' },
        { status: 404 }
      );
    }

    await execFileAsync('bash', [scriptPath], { timeout: 60000 });
    const backup = getBackupInfo();

    return NextResponse.json({
      success: true,
      message: 'All databases backed up successfully!',
      backup,
    });
  } catch (error: any) {
    console.error('Manual backup trigger failed:', error);
    return NextResponse.json(
      { error: error.message || 'Backup execution failed' },
      { status: 500 }
    );
  }
}

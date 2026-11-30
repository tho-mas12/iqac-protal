'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Toast, { ToastMessage } from '@/components/Toast';
import {
  HardDrive,
  Server,
  RefreshCw,
  Database,
  CheckCircle2,
  Activity,
  FolderArchive,
  ShieldCheck,
  FileText,
  BookOpen,
  ClipboardCheck,
  Users,
  Lock,
  DownloadCloud,
  History,
  Layers,
} from 'lucide-react';

export default function AdminServerStatusPage() {
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const fetchServerStatus = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);

      const [uRes, sRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/admin/server-status'),
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        setUser(uData.user);
      }

      if (sRes.ok) {
        const sData = await sRes.json();
        setData(sData);
        if (isManualRefresh) {
          setToast({ type: 'success', message: 'Live whole-site telemetry refreshed!' });
        }
      } else {
        const err = await sRes.json();
        setToast({ type: 'error', message: err.error || 'Failed to fetch server metrics' });
      }
    } catch (e: any) {
      setToast({ type: 'error', message: e.message || 'Error connecting to server' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleBackupNow = async () => {
    try {
      setBackingUp(true);
      const res = await fetch('/api/admin/server-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'backup_now' }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setData((prev: any) => (prev ? { ...prev, backup: json.backup } : prev));
        setToast({ type: 'success', message: json.message || 'Database backup completed successfully!' });
      } else {
        setToast({ type: 'error', message: json.error || 'Backup failed' });
      }
    } catch (e: any) {
      setToast({ type: 'error', message: e.message || 'Backup request failed' });
    } finally {
      setBackingUp(false);
    }
  };

  useEffect(() => {
    fetchServerStatus();
    const interval = setInterval(() => {
      fetchServerStatus(false);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const db = data?.database || {};
  const backup = data?.backup || {};
  const security = data?.security || {};

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar role="ADMIN" userName={user?.name} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          title="Live Server Monitor"
          userName={user?.name}
          userRole="ADMIN"
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                <h2 className="text-lg font-bold text-slate-800">Whole-Website Live Telemetry, Security &amp; Auto-Backup</h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Last checked: {data?.timestamp ? new Date(data.timestamp).toLocaleTimeString() : 'Loading...'} (Auto-updates every 30s)
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={handleBackupNow}
                disabled={backingUp || loading}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                <DownloadCloud className={`w-4 h-4 ${backingUp ? 'animate-bounce' : ''}`} />
                <span>{backingUp ? 'Backing Up...' : 'Backup Databases Now'}</span>
              </button>

              <button
                type="button"
                onClick={() => fetchServerStatus(true)}
                disabled={refreshing || loading}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold text-xs rounded-xl border border-purple-200 transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh Metrics</span>
              </button>
            </div>
          </div>

          {loading && !data ? (
            <div className="flex flex-col items-center justify-center h-64 bg-white rounded-2xl border border-slate-200">
              <RefreshCw className="w-8 h-8 text-purple-600 animate-spin mb-3" />
              <p className="text-sm font-medium text-slate-600">Gathering whole-portal diagnostics...</p>
            </div>
          ) : (
            <>
              {/* Primary Infrastructure Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* 1. Disk Space */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Main Disk Storage</span>
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                      <HardDrive className="w-5 h-5" />
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold text-slate-800">{data?.disk?.formattedFree || 'N/A'} Free</span>
                  <p className="text-xs text-slate-500 mt-1">
                    Used: {data?.disk?.formattedUsed || 'N/A'} / {data?.disk?.formattedTotal || 'N/A'}
                  </p>
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Disk Usage</span>
                      <span>{data?.disk?.percentUsed || 0}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${(data?.disk?.percentUsed || 0) > 80 ? 'bg-red-500' : 'bg-blue-600'}`}
                        style={{ width: `${Math.max(4, data?.disk?.percentUsed || 0)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Uploads & Portal Data */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Portal File Storage</span>
                    <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                      <FolderArchive className="w-5 h-5" />
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold text-purple-700">{data?.uploads?.formattedSize || '0 B'}</span>
                  <p className="text-xs text-slate-500 mt-1">
                    {data?.uploads?.fileCount || 0} upload files • Data JSON: {data?.dataStorage?.formattedSize || '0 B'}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Storage Status</span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Optimal
                    </span>
                  </div>
                </div>

                {/* 3. System RAM */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">System Memory (RAM)</span>
                    <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                      <Activity className="w-5 h-5" />
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold text-slate-800">{data?.memory?.formattedFree || 'N/A'} Free</span>
                  <p className="text-xs text-slate-500 mt-1">
                    Used: {data?.memory?.formattedUsed || 'N/A'} / {data?.memory?.formattedTotal || 'N/A'}
                  </p>
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Memory Load</span>
                      <span>{data?.memory?.percentUsed || 0}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(4, data?.memory?.percentUsed || 0)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Total Portal Records */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">All Portal DB Records</span>
                    <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                      <Database className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-slate-800">{db.totalRecords || 0}</span>
                    <span className="text-xs font-medium text-slate-500">rows across {db.totalDatabases || 3} DBs</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {db.totalTables || 0} total tables ({db.activeSessionsCount || 0} active sessions)
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Engine</span>
                    <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                      MariaDB / Prisma
                    </span>
                  </div>
                </div>
              </div>

              {/* Whole-Website Platform Usage Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Module 1: Invitation Portal */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <FileText className="w-4 h-4 text-[#26648E]" />
                    <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Invitation Portal</h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-slate-500">Total Invitations</span><strong className="text-slate-900">{db.invitationsCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Approved</span><strong className="text-emerald-700">{db.approvedCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Pending / Remarks</span><strong className="text-amber-700">{(db.pendingCount || 0) + (db.remarksCount || 0)}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Dispatch History</span><strong className="text-slate-700">{db.historyCount || 0}</strong></div>
                  </div>
                </div>

                {/* Module 2: AAA Data Platform */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <Layers className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">AAA Data Platform</h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-slate-500">Dept Submissions</span><strong className="text-slate-900">{db.aaaSubmissionsCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Metric Records</span><strong className="text-emerald-700">{db.aaaMetricRecordsCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">iqac_aaa Tables</span><strong className="text-slate-700">{db.iqacAaaMetricTablesCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">iqac_aaa Metric Rows</span><strong className="text-blue-700">{db.iqacAaaMetricRowsEstimate || 0}</strong></div>
                  </div>
                </div>

                {/* Module 3: Course Plan System */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Course Plan System</h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-slate-500">Course Plans (2026-27)</span><strong className="text-slate-900">{db.coursePlansCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Course Plan Users</span><strong className="text-indigo-700">{db.coursePlanUsersCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">T-L Practices</span><strong className="text-slate-700">{db.coursePlanTlCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">MQC Members</span><strong className="text-slate-700">{db.mqcMembersCount || 0}</strong></div>
                  </div>
                </div>

                {/* Module 4: Appraisal, Users & Audit */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <ClipboardCheck className="w-4 h-4 text-purple-600" />
                    <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Appraisal, Users &amp; Logs</h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-slate-500">Appraisal Questions</span><strong className="text-slate-900">{db.appraisalQuestionsCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Active Login Sessions</span><strong className="text-emerald-700">{db.activeSessionsCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Accounts / Depts</span><strong className="text-slate-700">{db.usersCount || 0} / {db.departmentsCount || 0}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Portal Action Logs</span><strong className="text-purple-700">{db.actionLogsCount || 0}</strong></div>
                  </div>
                </div>
              </div>

              {/* Auto-Backup & Security Hardening + VPS Specs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Automated Database Backup & Security */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      <h3 className="font-bold text-slate-800 text-sm">Automated Database Backup &amp; Security</h3>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${backup.enabled ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                      {backup.enabled ? 'Auto-Backup Active' : 'Pending Setup'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block font-semibold mb-0.5">Last Backup Time</span>
                      <span className="font-bold text-slate-800">
                        {backup.lastBackupAt ? new Date(backup.lastBackupAt).toLocaleString() : 'Not yet run'}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block font-semibold mb-0.5">Total Backup Archive</span>
                      <span className="font-bold text-emerald-700">
                        {backup.totalBackupSize || '0 B'} ({backup.filesCount || 0} snapshots)
                      </span>
                    </div>
                    <div className="col-span-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block font-semibold mb-0.5">Backup Schedule &amp; Databases</span>
                      <span className="font-bold text-slate-800">{backup.schedule}</span>
                      <div className="mt-1 text-[11px] text-slate-500">
                        Databases: {(backup.databases || []).join(', ')} + /data JSON configs
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Lock className="w-3 h-3" /> MariaDB Localhost-Only (127.0.0.1)
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                      <ShieldCheck className="w-3 h-3" /> {security.securityHeadersEnabled ? 'Security Headers Active' : 'Headers Pending'}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200">
                      <Users className="w-3 h-3" /> Single-Session Lock Active
                    </span>
                  </div>
                </div>

                {/* VPS Server Specification */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <Server className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-slate-800 text-sm">VPS Server Specification</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block font-semibold mb-0.5">Operating System</span>
                      <span className="font-bold text-slate-800">{data?.system?.osType || 'Linux'} ({data?.system?.arch || 'x64'})</span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block font-semibold mb-0.5">Node.js Version</span>
                      <span className="font-bold text-purple-700">{data?.system?.nodeVersion || 'v20.x'}</span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block font-semibold mb-0.5">Server Uptime</span>
                      <span className="font-bold text-slate-800">{data?.system?.serverUptime || 'N/A'}</span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block font-semibold mb-0.5">Portal Process Uptime</span>
                      <span className="font-bold text-emerald-700">{data?.system?.processUptime || 'N/A'}</span>
                    </div>

                    <div className="col-span-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block font-semibold mb-0.5">CPU Processor</span>
                      <span className="font-bold text-slate-800">{data?.system?.cpuModel || 'Virtual CPU'} ({data?.system?.cpuCores || 1} Cores)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Cross-Module Live Activity Feed */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <History className="w-5 h-5 text-[#26648E]" />
                    <h3 className="font-bold text-slate-800 text-sm">Recent Portal Activity (All Modules)</h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">Latest 10 events</span>
                </div>

                {Array.isArray(data?.recentActionLogs) && data.recentActionLogs.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {data.recentActionLogs.map((log: any) => (
                      <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-slate-100 text-[#26648E] border border-slate-200 shrink-0">
                            {log.module}
                          </span>
                          <span className="font-bold text-slate-800 shrink-0">{log.username}</span>
                          <span className="text-slate-600 truncate">{log.details || log.targetName || log.action}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No recent activity logged yet.</p>
                )}
              </div>
            </>
          )}
        </main>
        <Footer />
      </div>

      {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

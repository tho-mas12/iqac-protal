import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { uploadFileToDrive } from '@/lib/drive';
import { sendWhatsAppNotification } from '@/lib/whatsapp';
import { logAction } from '@/lib/action-logger';

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const departmentId = searchParams.get('departmentId');
    const category = searchParams.get('category');
    const staffFilter = searchParams.get('staffFilter');
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined;

    const where: any = {};
    const userRole = ((session as any).invitationRole || session.role || '').toUpperCase();
    const baseRole = (session.role || '').toUpperCase();
    const isCentralAuthority =
      userRole === 'DIRECTOR' ||
      userRole === 'ADMINISTRATOR' ||
      userRole === 'ADMIN' ||
      baseRole === 'DIRECTOR' ||
      baseRole === 'ADMINISTRATOR' ||
      baseRole === 'ADMIN' ||
      session.username?.toLowerCase() === 'admin';

    // Department role filtering: Central authorities see all; staff/department users only see their own department
    let effectiveDeptId = session.departmentId || null;
    if (!isCentralAuthority && !effectiveDeptId && session.username) {
      try {
        const { getAcademicRoles } = require('@/lib/academic-roles');
        const roles = getAcademicRoles();
        const fac = (roles?.faculty || []).find((f: any) => f.id?.toLowerCase() === session.username.toLowerCase());
        if (fac?.departmentName) {
          const allDepts = await prisma.department.findMany({ select: { id: true, name: true } });
          const targetLower = fac.departmentName.toLowerCase().trim();
          const matched = allDepts.find(d => d.name.toLowerCase().trim() === targetLower)
            || allDepts.find(d => d.name.toLowerCase().includes(targetLower) || targetLower.includes(d.name.toLowerCase()));
          if (matched) effectiveDeptId = matched.id;
        }
      } catch {}
    }

    if (!isCentralAuthority) {
      where.departmentId = effectiveDeptId || '__NONE__';
    } else if (departmentId && departmentId !== 'ALL') {
      where.departmentId = departmentId;
    }

    if (staffFilter === 'pending_action') {
      where.status = 'APPROVED';
      where.OR = [
        { hardCopyReceived: false },
        { mailSent: false },
      ];
    } else if (staffFilter === 'pending_director') {
      where.status = 'PENDING';
    } else if (staffFilter === 'completed') {
      where.status = 'APPROVED';
      where.hardCopyReceived = true;
      where.mailSent = true;
    } else {
      if (status) {
        where.status = status.toUpperCase();
      }
    }

    if (category) {
      where.category = category;
    }

    // Lean select without heavy history and unneeded relations for lightning-fast loading
    const invitations = await prisma.invitation.findMany({
      where,
      select: {
        id: true,
        programTitle: true,
        departmentId: true,
        department: {
          select: {
            id: true,
            name: true,
            shift: true,
          },
        },
        shift: true,
        category: true,
        customCategory: true,
        fromDate: true,
        toDate: true,
        fileName: true,
        fileSize: true,
        mimeType: true,
        driveFileId: true,
        driveViewLink: true,
        driveDownloadLink: true,
        localFilePath: true,
        status: true,
        revisionCount: true,
        directorRemarks: true,
        remarkedAt: true,
        approvedAt: true,
        hardCopyReceived: true,
        hardCopyReceivedAt: true,
        hardCopyStaffName: true,
        mailSent: true,
        mailSentAt: true,
        mailSentStaffName: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [
        { updatedAt: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit,
    });

    // Calculate statistics: Central authorities see global totals; staff/departments see only their own department totals
    const statsWhere = !isCentralAuthority
      ? { departmentId: effectiveDeptId || '__NONE__' }
      : (departmentId && departmentId !== 'ALL' ? { departmentId } : {});
    
    const [total, pending, remarks, approved, staffPendingActions, staffCompletedCount] = await Promise.all([
      prisma.invitation.count({ where: statsWhere }),
      prisma.invitation.count({ where: { ...statsWhere, status: 'PENDING' } }),
      prisma.invitation.count({ where: { ...statsWhere, status: 'REMARKS' } }),
      prisma.invitation.count({ where: { ...statsWhere, status: 'APPROVED' } }),
      prisma.invitation.count({
        where: {
          ...statsWhere,
          status: 'APPROVED',
          OR: [{ hardCopyReceived: false }, { mailSent: false }],
        },
      }),
      prisma.invitation.count({
        where: {
          ...statsWhere,
          status: 'APPROVED',
          hardCopyReceived: true,
          mailSent: true,
        },
      }),
    ]);

    // Last 24 hours pending count for director
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const last24hPending = await prisma.invitation.count({
      where: {
        ...statsWhere,
        status: 'PENDING',
        createdAt: { gte: oneDayAgo },
      },
    });

    return NextResponse.json({
      success: true,
      invitations,
      stats: {
        total,
        pending,
        remarks,
        approved,
        last24hPending,
        staffPendingActions,
        staffCompletedCount,
      },
    });
  } catch (error: any) {
    console.error('Error listing invitations:', error);
    return NextResponse.json({ error: 'Failed to fetch invitations' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session || (session.role !== 'DEPARTMENT' && session.role !== 'STAFF' && session.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Department upload access required' }, { status: 403 });
    }

    const formData = await req.formData();
    const explicitDeptId = formData.get('departmentId') as string;

    let department = null;
    if (explicitDeptId) {
      department = await prisma.department.findUnique({
        where: { id: explicitDeptId },
      });
    }

    if (!department && session.departmentId) {
      department = await prisma.department.findUnique({
        where: { id: session.departmentId },
      });
    }

    if (!department) {
      department = await prisma.department.findFirst({
        orderBy: { name: 'asc' },
      });
    }

    if (!department) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    const programTitle = formData.get('programTitle') as string;
    const category = formData.get('category') as string;
    const customCategory = (formData.get('customCategory') as string) || null;
    const shift = (formData.get('shift') as string) || department.shift || 'Shift I';
    const fromDateStr = formData.get('fromDate') as string;
    const toDateStr = formData.get('toDate') as string;
    const file = formData.get('file') as File | null;

    if (!programTitle || !category || !fromDateStr) {
      return NextResponse.json({ error: 'Program Title, Category, and From Date are required.' }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ error: 'Invitation file (image or PDF) is required.' }, { status: 400 });
    }

    // Convert file to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload directly to Google Drive in department folder
    const uploadResult = await uploadFileToDrive(
      buffer,
      file.name,
      file.type,
      department.name,
      shift,
      department.driveFolderId
    );

    const fromDate = new Date(fromDateStr);
    const toDate = toDateStr ? new Date(toDateStr) : null;

    // Create Invitation in database
    const fileUrl = uploadResult.webViewLink.startsWith('data:')
      ? uploadResult.webViewLink
      : uploadResult.webViewLink;

    const invitation = await prisma.invitation.create({
      data: {
        programTitle: programTitle.trim(),
        departmentId: department.id,
        shift: shift,
        category: category === 'Other' && customCategory ? customCategory : category,
        customCategory: category === 'Other' ? customCategory : null,
        fromDate,
        toDate,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        driveFileId: uploadResult.fileId,
        fileData: fileUrl,
        driveViewLink: `/api/invitations/__ID__/file`,
        driveDownloadLink: `/api/invitations/__ID__/file`,
        localFilePath: `/api/invitations/__ID__/file`,
        status: 'PENDING',
        revisionCount: 0,
        history: {
          create: {
            action: 'UPLOAD',
            actorName: session.name,
            actorRole: session.role,
            notes: 'Initial invitation submission',
            driveFileId: uploadResult.fileId,
            fileData: fileUrl,
          },
        },
      },
      include: {
        department: true,
      },
    });

    // Construct absolute public HTTPS link for database storage
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || req.nextUrl.host || 'iqac-protal.vercel.app';
    const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
    const origin = isLocal ? `http://${host}` : `https://${host}`;
    const fullPublicUrl = `${origin}/api/invitations/${invitation.id}/file`;

    // Update with real ID in the link
    const updatedInvitation = await prisma.invitation.update({
      where: { id: invitation.id },
      data: {
        driveViewLink: fullPublicUrl,
        driveDownloadLink: fullPublicUrl,
        localFilePath: fullPublicUrl,
      },
      include: {
        department: true,
      },
    });

    // Trigger automated WhatsApp notification to Director/IQAC receiver
    try {
      await sendWhatsAppNotification({
        departmentName: updatedInvitation.department?.name || 'Department',
        shift: updatedInvitation.shift || updatedInvitation.department?.shift || 'Shift I',
        programTitle: updatedInvitation.programTitle,
        fromDate: updatedInvitation.fromDate,
        toDate: updatedInvitation.toDate,
        status: 'Pending Review',
        invitationId: updatedInvitation.id,
      });
    } catch (e) {
      console.error('[WhatsApp Trigger Warning]', e);
    }

    await logAction({
      req,
      username: session.username,
      role: session.role,
      actorId: session.userId,
      action: 'CREATE',
      module: 'INVITATIONS',
      targetId: updatedInvitation.id,
      targetName: updatedInvitation.programTitle,
      details: `Created new invitation "${updatedInvitation.programTitle}" for Department ${department.name} (${shift}).`,
    });

    return NextResponse.json({
      success: true,
      message: 'Invitation uploaded successfully and submitted for IQAC review.',
      invitation: updatedInvitation,
    });
  } catch (error: any) {
    console.error('Error uploading invitation:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit invitation' }, { status: 500 });
  }
}

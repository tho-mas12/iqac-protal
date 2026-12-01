import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { uploadFileToDrive } from '@/lib/drive';
import { sendWhatsAppNotification } from '@/lib/whatsapp';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentUser();
    const roleUpper = (session?.role || '').toUpperCase();
    const allowedRoles = ['DEPARTMENT', 'STAFF', 'FACULTY', 'HEAD', 'MQC', 'ADMIN', 'ADMINISTRATOR'];
    if (!session || !allowedRoles.includes(roleUpper)) {
      return NextResponse.json({ error: 'Only authorized staff or departments can re-upload corrected invitations' }, { status: 403 });
    }

    const { id } = params;

    const invitation = await prisma.invitation.findUnique({
      where: { id },
      include: { department: true },
    });

    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
    }

    const isCentral = roleUpper === 'ADMIN' || roleUpper === 'ADMINISTRATOR';
    let effectiveDeptId = session.departmentId || null;
    if (!isCentral && !effectiveDeptId && session.username) {
      try {
        const fs = require('fs');
        const path = require('path');
        const facPath = path.join(process.cwd(), 'data', 'faculty_directory.json');
        if (fs.existsSync(facPath)) {
          const facData = JSON.parse(fs.readFileSync(facPath, 'utf8'));
          const f = (facData.faculty || []).find(
            (x: any) => x.username && x.username.toLowerCase() === session.username.toLowerCase()
          );
          if (f?.departmentName) {
            const { ensureAndResolveDepartment } = await import('@/lib/dept-resolver');
            const resolved = await ensureAndResolveDepartment(f.departmentName, f.code);
            if (resolved) effectiveDeptId = resolved.id;
          }
        }
      } catch {}
    }

    if (!isCentral && invitation.departmentId !== effectiveDeptId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const correctionNotes = (formData.get('notes') as string) || 'Corrected invitation uploaded';

    if (!file) {
      return NextResponse.json({ error: 'Please select a corrected file to upload' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Google Drive
    const uploadResult = await uploadFileToDrive(
      buffer,
      `corrected_${file.name}`,
      file.type,
      invitation.department.name,
      invitation.shift,
      invitation.department.driveFolderId
    );

    const nextRevision = invitation.revisionCount + 1;
    const fileUrl = uploadResult.webViewLink;
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || req.nextUrl.host || 'iqac-protal.vercel.app';
    const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
    const origin = isLocal ? `http://${host}` : `https://${host}`;
    const fullPublicUrl = `${origin}/api/invitations/${id}/file`;

    const updated = await prisma.invitation.update({
      where: { id },
      data: {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        driveFileId: uploadResult.fileId,
        fileData: fileUrl,
        driveViewLink: fullPublicUrl,
        driveDownloadLink: fullPublicUrl,
        localFilePath: fullPublicUrl,
        status: 'PENDING', // Send back to pending for Director review
        revisionCount: nextRevision,
        history: {
          create: {
            action: 'REUPLOAD_CORRECTION',
            actorName: session.name,
            actorRole: session.role,
            notes: `Revision #${nextRevision} submitted: ${correctionNotes}`,
            driveFileId: uploadResult.fileId,
            fileData: fileUrl,
          },
        },
      },
      include: {
        department: true,
      },
    });

    // Trigger automated WhatsApp notification to Director/IQAC receiver
    try {
      await sendWhatsAppNotification({
        departmentName: updated.department?.name || 'Department',
        shift: updated.shift || updated.department?.shift || 'Shift I',
        programTitle: updated.programTitle,
        fromDate: updated.fromDate,
        toDate: updated.toDate,
        status: `Pending Review (Correction Rev #${nextRevision})`,
        invitationId: updated.id,
      });
    } catch (e) {
      console.error('[WhatsApp Re-upload Warning]', e);
    }

    return NextResponse.json({
      success: true,
      message: `Corrected invitation (Revision #${nextRevision}) uploaded and re-sent to Director.`,
      invitation: updated,
    });
  } catch (error: any) {
    console.error('Error re-uploading invitation:', error);
    return NextResponse.json({ error: error.message || 'Failed to re-upload corrected invitation' }, { status: 500 });
  }
}

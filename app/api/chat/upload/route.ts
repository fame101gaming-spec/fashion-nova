import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { v2 as cloudinary } from 'cloudinary';
import {
  CHAT_CLOUDINARY_FOLDER,
  CHAT_IMAGE_MAX_BYTES,
  isChatImageMime,
} from '@/lib/chat/constants';
import { GUEST_SUPPORT_COOKIE_NAME } from '@/lib/supportGuest';
import prisma from '@/lib/prisma';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function resolveUploader(): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  const role = cookieStore.get('role')?.value;

  if (sessionId && sessionId !== 'active') {
    const user = await prisma.user.findUnique({
      where: { id: sessionId },
      select: { id: true, role: true, status: true },
    });
    if (user?.role === 'admin' && role === 'admin') {
      return { ok: true };
    }
    if (user && user.role !== 'admin' && user.status === 'Active') {
      return { ok: true };
    }
  }

  if (cookieStore.get(GUEST_SUPPORT_COOKIE_NAME)?.value === '1') {
    return { ok: true };
  }

  return { ok: false, status: 401, error: 'Unauthorized' };
}

export async function POST(req: NextRequest) {
  try {
    const auth = await resolveUploader();
    if (!auth.ok) {
      return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return NextResponse.json(
        { success: false, error: 'Image upload is not configured. Contact support.' },
        { status: 500 },
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ success: false, error: 'No image file provided' }, { status: 400 });
    }

    const mime = (file.type || '').toLowerCase();
    if (!isChatImageMime(mime)) {
      return NextResponse.json(
        { success: false, error: 'Only JPG, PNG, WEBP, and GIF images are allowed' },
        { status: 400 },
      );
    }

    if (file.size > CHAT_IMAGE_MAX_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Image must be 5 MB or smaller' },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result: { secure_url: string } = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: CHAT_CLOUDINARY_FOLDER,
          resource_type: 'image',
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        },
        (error, uploadResult) => {
          if (error) return reject(error);
          if (!uploadResult?.secure_url) return reject(new Error('Upload failed'));
          resolve(uploadResult);
        },
      ).end(buffer);
    });

    return NextResponse.json({ success: true, url: result.secure_url });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Upload failed';
    console.error('[chat/upload]', msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requireAuth, handleError, ApiError, logActivity } from '@/lib/server/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);

    const currentUser = await db.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        branchId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!currentUser) {
      throw new ApiError(404, 'User not found');
    }

    const prefKey = `settings:${user.id}`;
    const preferences = await db.offlineCache.findUnique({ where: { key: prefKey } });

    return NextResponse.json({
      user: currentUser,
      preferences: preferences?.data || {},
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { profile, preferences } = await request.json();

    let updatedUser = null;

    if (profile) {
      const profileData: Record<string, any> = {};
      if (typeof profile.name === 'string' && profile.name.trim().length > 0) {
        profileData.name = profile.name.trim();
      }
      if (typeof profile.avatar === 'string') {
        profileData.avatar = profile.avatar;
      }

      if (Object.keys(profileData).length > 0) {
        updatedUser = await db.user.update({
          where: { id: user.id },
          data: profileData,
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar: true,
            branchId: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
          },
        });
      }
    }

    if (preferences && typeof preferences === 'object') {
      const prefKey = `settings:${user.id}`;
      await db.offlineCache.upsert({
        where: { key: prefKey },
        create: {
          key: prefKey,
          data: preferences,
        },
        update: {
          data: preferences,
          updatedAt: new Date(),
        },
      });
    }

    await logActivity(user.id, 'UPDATE', 'settings', user.id, {
      updatedProfile: Boolean(profile),
      updatedPreferences: Boolean(preferences),
    });

    return NextResponse.json({
      message: 'Settings updated',
      user: updatedUser,
    });
  } catch (error) {
    return handleError(error);
  }
}

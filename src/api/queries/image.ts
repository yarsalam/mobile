import {fetchWithAuth} from '../../lib/fetchWithAuth';

export type ImageVisibility =
  | 'private'
  | 'public'
  | 'chat_contacts'
  | 'selected_users';

export type ImageModerationStatus =
  | 'pending'
  | 'approved'
  | 'flagged'
  | 'rejected';

export interface UserImageDto {
  id: number;
  filename: string;
  url: string;
  isMain: boolean;
  visibility: ImageVisibility;
  approved: boolean;
  moderationStatus: ImageModerationStatus;
  aiAnalysisStatus?: 'pending' | 'processing' | 'completed' | 'failed';
  aiSafetyStatus?: 'unknown' | 'clear' | 'flagged' | 'unavailable';
  aiQualityScore?: number | null;
  aiAnalyzedAt?: string | null;
}

export interface VisibleUserImageDto {
  url: string;
  isMain: boolean;
}

export interface UserImagesResponse {
  images: UserImageDto[] | VisibleUserImageDto[];
}

export interface UpdateImageVisibilityPayload {
  filename: string;
  visibility: ImageVisibility;
  selectedUserIds?: number[];
}

export const fetchUserImages = async (
  userId: number | string,
): Promise<UserImagesResponse> => {
  if (!userId) throw new Error('شناسه کاربر مشخص نیست');

  return fetchWithAuth(
    '/user-image/' + encodeURIComponent(String(userId)),
  );
};

export const uploadImageApi = (formData: FormData) =>
  fetchWithAuth('/user-image/upload', {
    method: 'POST',
    body: formData,
  });

export const setMainImageApi = (imageId: number) => {
  if (!Number.isInteger(imageId) || imageId <= 0) {
    throw new Error('شناسه تصویر اصلی معتبر نیست');
  }

  return fetchWithAuth('/user-image/set-main', {
    method: 'POST',
    body: JSON.stringify({imageId}),
  });
};

export const deleteImageApi = (
  filename: string,
  newMainImageId?: number | null,
) => {
  if (!filename?.trim()) {
    throw new Error('نام فایل تصویر مشخص نیست');
  }

  return fetchWithAuth(
    '/user-image/' + encodeURIComponent(filename),
    {
      method: 'DELETE',
      body: JSON.stringify({
        newMainImageId: newMainImageId ?? null,
      }),
    },
  );
};

export const updateImageVisibilityApi = ({
  filename,
  visibility,
  selectedUserIds,
}: UpdateImageVisibilityPayload) => {
  if (!filename?.trim()) {
    throw new Error('نام فایل تصویر مشخص نیست');
  }

  if (
    visibility !== 'selected_users' &&
    selectedUserIds !== undefined
  ) {
    throw new Error(
      'انتخاب کاربران فقط برای سطح نمایش selected_users مجاز است',
    );
  }

  return fetchWithAuth(
    '/user-image/' +
      encodeURIComponent(filename) +
      '/visibility',
    {
      method: 'PATCH',
      body: JSON.stringify({
        visibility,
        ...(visibility === 'selected_users'
          ? {selectedUserIds: selectedUserIds ?? []}
          : {}),
      }),
    },
  );
};

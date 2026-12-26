import React, {createContext, useContext} from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import {useAuth} from './AuthContext';
import {
  fetchUserImages,
  uploadImageApi,
  deleteImageApi,
  setMainImageApi,
  updateImageVisibilityApi,
  UserImageDto,
  UpdateImageVisibilityPayload,
} from '../api/queries/image';
import {useToast} from './ToastContext';

export type Image = UserImageDto;

export type DeleteImageParams = {
  filename: string;
  newMainImageId?: number | null;
};

interface ImageContextType {
  images: Image[];
  mainImage?: Image;
  refetch: () => Promise<any>;
  uploadImage: UseMutationResult<unknown, Error, FormData>;
  deleteImage: UseMutationResult<unknown, Error, DeleteImageParams>;
  setMainImage: UseMutationResult<unknown, Error, number>;
  updateImageVisibility: UseMutationResult<
    unknown,
    Error,
    UpdateImageVisibilityPayload
  >;
}

const ImageContext = createContext<ImageContextType | undefined>(undefined);

export const ImageProvider = ({children}: {children: React.ReactNode}) => {
  const {user} = useAuth();
  const {showToast} = useToast();
  const queryClient = useQueryClient();

  const {data: fetchedData, refetch} = useQuery({
    queryKey: ['my-images', user?.id],
    queryFn: () => fetchUserImages(user?.id || ''),
    enabled: !!user?.id,
    refetchInterval: query => {
      const currentImages = query.state.data?.images ?? [];
      const hasPendingAnalysis = currentImages.some((image: any) =>
        image.aiAnalysisStatus === 'pending' ||
        image.aiAnalysisStatus === 'processing',
      );
      return hasPendingAnalysis ? 3000 : false;
    },
  });

  // This context is the authenticated owner's management view.
  // The backend owner endpoint must return the management DTO.
  const images = (fetchedData?.images ?? []) as Image[];

  const mainImage = images.find(
    img =>
      img.isMain === true &&
      img.approved === true &&
      img.moderationStatus === 'approved',
  );

  const uploadImage = useMutation<unknown, Error, FormData>({
    mutationFn: uploadImageApi,
    onSuccess: async () => {
      showToast('تصویر بارگذاری شد و پس از تأیید قابل نمایش خواهد بود', 'success');
      await queryClient.invalidateQueries({
        queryKey: ['my-images', user?.id],
      });
    },
    onError: () => {
      showToast('آپلود تصویر با خطا مواجه شد', 'error');
    },
  });

  const deleteImage = useMutation<unknown, Error, DeleteImageParams>({
    mutationFn: ({filename, newMainImageId}) =>
      deleteImageApi(filename, newMainImageId),
    onSuccess: async () => {
      showToast('تصویر با موفقیت حذف شد', 'success');
      await queryClient.invalidateQueries({
        queryKey: ['my-images', user?.id],
      });
    },
    onError: () => {
      showToast('حذف تصویر با خطا مواجه شد', 'error');
    },
  });

  const setMainImage = useMutation<unknown, Error, number>({
    mutationFn: setMainImageApi,
    onSuccess: async () => {
      showToast('تصویر اصلی با موفقیت تنظیم شد', 'success');
      await queryClient.invalidateQueries({
        queryKey: ['my-images', user?.id],
      });
    },
    onError: () => {
      showToast('تنظیم تصویر اصلی با خطا مواجه شد', 'error');
    },
  });

  const updateImageVisibility = useMutation<
    unknown,
    Error,
    UpdateImageVisibilityPayload
  >({
    mutationFn: updateImageVisibilityApi,
    onSuccess: async () => {
      showToast('سطح نمایش تصویر به‌روزرسانی شد', 'success');
      await queryClient.invalidateQueries({
        queryKey: ['my-images', user?.id],
      });
    },
		onError: (error) => {
			console.error('[ImageVisibility] Update failed:', error);
			showToast('تغییر سطح نمایش تصویر ناموفق بود', 'error');
		},
  });

  return (
    <ImageContext.Provider
      value={{
        images,
        mainImage,
        refetch,
        uploadImage,
        deleteImage,
        setMainImage,
        updateImageVisibility,
      }}>
      {children}
    </ImageContext.Provider>
  );
};

export const useImageContext = () => {
  const context = useContext(ImageContext);
  if (!context) {
    throw new Error('useImageContext باید داخل ImageProvider استفاده شود');
  }
  return context;
};

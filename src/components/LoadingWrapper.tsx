import React from 'react';
import DynamicSkeleton from './DynamicSkeleton';

interface LoadingWrapperProps {
  isLoading: boolean;
  /** A refetch with no cached data still needs a loading placeholder. */
  isRefreshing?: boolean;
  hasData: boolean;
  skeletonType: 'feed' | 'suggestions' | 'visitors' | 'newUsers';
  skeletonCount?: number;
  children: React.ReactNode;
  /** نمایش خطا فقط وقتی داده قابل نمایش نداریم */
  errorComponent?: React.ReactNode;
  /** کامپوننتی که وقتی پاسخ موفق خالی است نشان داده شود */
  emptyComponent?: React.ReactNode;
}

const LoadingWrapper: React.FC<LoadingWrapperProps> = ({
  isLoading,
  isRefreshing = false,
  hasData,
  skeletonType,
  skeletonCount = 1,
  children,
  errorComponent,
  emptyComponent,
}) => {
  // در حال بارگذاری و هنوز داده‌ای نیست → اسکلتون
  if ((isLoading || isRefreshing) && !hasData) {
    return <DynamicSkeleton type={skeletonType} count={skeletonCount} />;
  }

  // خطای درخواست را با پاسخ موفقِ خالی اشتباه نگیریم.
  // اگر داده قبلی موجود باشد، آن را هنگام خطای refresh حفظ می‌کنیم.
  if (!isLoading && !hasData && errorComponent) {
    return <>{errorComponent}</>;
  }

  // پاسخ موفق و بدون داده → EmptyState
  if (!isLoading && !hasData) {
    return <>{emptyComponent || null}</>;
  }

  // داده وجود دارد (چه در حال بارگذاری چه نه) → محتوای اصلی
  return <>{children}</>;
};

export default LoadingWrapper;
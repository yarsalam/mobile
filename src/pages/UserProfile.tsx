import React from 'react';
import AppLoading from '../components/AppLoading';
import {useRoute} from '@react-navigation/native';
import {useAuth} from '../context/AuthContext';
import UserProfileMobile from '../components/user/UserProfileMobile';
import MainLayout from '../theme/MainLayout';
import {useUserProfile} from '../api/mutations/useUserProfileMutation';

const UserProfile = () => {
  const route = useRoute();
  const {user: authUser} = useAuth();
  const params = route.params as any;

  // اگر کاربر خودش است نیازی به fetch نیست
  const isOwnProfile =
    !params?.user && (!params?.user || params.user === authUser?.id);

  const userId = isOwnProfile ? undefined : params?.user; // فقط برای پروفایل دیگران fetch می‌کنیم

  const {data: fetchedUser, isLoading, isError} = useUserProfile(userId);

  // حالت‌های مختلف
  if (isOwnProfile) {
    // پروفایل خود کاربر؛ اطلاعات از auth موجود است
    return (
      <MainLayout>
        <UserProfileMobile user={undefined} />
      </MainLayout>
    );
  }

  if (isLoading || !fetchedUser) {
    return (
      <MainLayout>
        {isError ? null : <AppLoading size="large" style={{flex: 1, justifyContent: 'center', alignItems: 'center'}} />}
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <UserProfileMobile user={fetchedUser} />
    </MainLayout>
  );
};

export default UserProfile;

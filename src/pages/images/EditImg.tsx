import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {useAuth} from '../../context/AuthContext';
import {useImageContext, Image as UserImage} from '../../context/ImageContext';
import CustomButton from '../../components/CustomButtonProps';
import {useToast} from '../../context/ToastContext';
import MainLayout from '../../theme/MainLayout';
import SectionWithLine from '../../components/SectionWithLine';
import {useTheme} from '../../context/MainContext';
import GlobalText from '../../components/GlobalText';
import Avatar from '../../components/image/Avatar';
import AuthorizedImage from '../../components/image/AuthorizedImage';
import ImagePickerGrid from '../../components/image/ImagePickerGrid';
import ImageSlider from '../../components/image/ImageSlider';
import ConfirmModal from '../../components/image/ConfirmModal';
import {useVerificationStatus} from '../../api/mutations/verification/useVerification';
import {API_BASE_URL} from '../../config/api';
import ImageVisibilityControl from '../../components/image/ImageVisibilityControl';

const EditImg = () => {
  const {user} = useAuth();
  const {theme} = useTheme();
  const styles = getStyles(theme);
  const {showToast} = useToast();
  const navigation = useNavigation();
  const {
    images,
    refetch,
    uploadImage,
    deleteImage,
    setMainImage,
    updateImageVisibility,
  } = useImageContext();
  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );
  const {data: verificationData} = useVerificationStatus();
  const isVerified = verificationData?.verified;

  const fullImages = useMemo(
    () =>
      images
        .filter(
          img =>
            img.approved === true &&
            img.moderationStatus === 'approved',
        )
        .map(img => ({
          ...img,
          url: img.url?.startsWith('http')
            ? img.url
            : `${API_BASE_URL}${img.url}?t=${Date.now()}`,
        })),
    [images],
  );

  const pendingImages = images.filter(
    img =>
      img.approved !== true ||
      img.moderationStatus !== 'approved',
  );

  const approvedMainImage = images.find(
    img =>
      img.isMain &&
      img.approved === true &&
      img.moderationStatus === 'approved',
  );

  const mainImageUrl = approvedMainImage
    ? approvedMainImage.url?.startsWith('http')
      ? approvedMainImage.url
      : `${API_BASE_URL}${approvedMainImage.url}?t=${Date.now()}`
    : null;

  const [selectedFiles, setSelectedFiles] = useState<any[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSliderOpen, setIsSliderOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [remainingCount, setRemainingCount] = useState(0);
  const [savingVisibilityImageId, setSavingVisibilityImageId] = useState<number | null>(null);

  // مودال‌ها
  const [confirmPickVisible, setConfirmPickVisible] = useState(false);
  const [confirmMainVisible, setConfirmMainVisible] = useState(false);
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false); // ← جدید
  const [pendingMainImage, setPendingMainImage] = useState<UserImage | null>(null);
  const [pendingDeleteImg, setPendingDeleteImg] = useState<any | null>(null); // ← جدید

  const handleVisibilityChange = async (
    img: UserImage,
    visibility: 'private' | 'public' | 'chat_contacts',
  ) => {
			if (
				!img.filename?.trim() ||
				savingVisibilityImageId !== null ||
				img.visibility === visibility
			) {
				return;
			}

    setSavingVisibilityImageId(img.id);
    try {
      await updateImageVisibility.mutateAsync({
        filename: img.filename,
        visibility,
      });
    } catch {
      // The mutation already reports the failure through the shared toast.
    } finally {
      setSavingVisibilityImageId(null);
    }
  };

  const renderVisibilityControl = (img: UserImage) => (
    <ImageVisibilityControl
      visibility={img.visibility}
      disabled={
        savingVisibilityImageId !== null ||
        updateImageVisibility.isPending
      }
      onChange={visibility => {
        void handleVisibilityChange(img, visibility);
      }}
    />
  );

  const handlePickImages = () => {
    if (images.length >= 3) {
      showToast('شما قبلاً سه تصویر آپلود کرده‌اید.', 'error');
      return;
    }
    setRemainingCount(3 - images.length);
    setConfirmPickVisible(true);
  };

  const launchPicker = () => {
    setConfirmPickVisible(false);
    launchImageLibrary(
      {mediaType: 'photo', selectionLimit: remainingCount},
      response => {
        if (response.assets) {
          const valid = response.assets.filter(
            a => a.uri && a.type?.startsWith('image/'),
          );
          if (valid.length > remainingCount) {
            showToast(`حداکثر ${remainingCount} تصویر مجاز است`, 'error');
            return;
          }
          setSelectedFiles(valid);
          setPreviewUrls(valid.map(a => a.uri!));
        }
      },
    );
  };

  const handleUploadPress = () => {
    if (selectedFiles.length === 0) {
      showToast('هیچ تصویری انتخاب نکرده‌اید.');
      return;
    }
    void doUpload();
  };

  const doUpload = async () => {
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const formData = new FormData();
        formData.append('file', {
          uri: file.uri,
          name: file.fileName || `upload-${Date.now()}-${i}.jpg`,
          type: file.type || 'image/jpeg',
        } as any);
        await uploadImage.mutateAsync(formData);
      }
      setSelectedFiles([]);
      setPreviewUrls([]);
      await refetch();
      showToast(
        'تصاویر بارگذاری شدند و پس از تأیید moderation قابل نمایش خواهند بود',
        'success',
      );
    } catch {
      showToast('آپلود ناموفق بود', 'error');
    }
  };

  const handleRemovePreview = (index: number) => {
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSelectMainImage = (img: UserImage) => {
    if (
      img.approved !== true ||
      img.moderationStatus !== 'approved' ||
      !Number.isInteger(img.id)
    ) {
      showToast('فقط تصاویر تأییدشده را می‌توان تصویر اصلی کرد', 'error');
      return;
    }
    setPendingMainImage(img);
    setConfirmMainVisible(true);
  };

  const confirmSetMainImage = () => {
    if (!pendingMainImage) return;
    setMainImage.mutate(pendingMainImage.id);
    setConfirmMainVisible(false);
    setPendingMainImage(null);
  };

  // ← حذف عکس با مودال تأیید
  const handleDeletePress = (img: any) => {
    setPendingDeleteImg(img);
    setConfirmDeleteVisible(true);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteImg) return;
    setConfirmDeleteVisible(false);
    try {
      const replacement = pendingDeleteImg.isMain
        ? images.find(
            img =>
              img.id !== pendingDeleteImg.id &&
              img.approved === true &&
              img.moderationStatus === 'approved',
          )
        : undefined;

      await deleteImage.mutateAsync({
        filename: pendingDeleteImg.filename,
        newMainImageId: replacement?.id ?? null,
      });
      await refetch();
    } catch {
      showToast('خطا در حذف تصویر', 'error');
    } finally {
      setPendingDeleteImg(null);
    }
  };

  return (
    <MainLayout>
      {/* مودال انتخاب تعداد */}
      <ConfirmModal
        visible={confirmPickVisible}
        title="انتخاب تصویر"
        message={`می‌توانید ${remainingCount} تصویر دیگر انتخاب کنید.`}
        cancelText="انصراف"
        confirmText="متوجه شدم"
        confirmColor="#3b82f6"
        onCancel={() => setConfirmPickVisible(false)}
        onConfirm={launchPicker}
      />

      {/* مودال تأیید عکس اصلی */}
      <ConfirmModal
        visible={confirmMainVisible}
        title="تأیید عکس اصلی"
        message="این تصویر تأییدشده به عنوان تصویر اصلی پروفایل انتخاب می‌شود."
        cancelText="انصراف"
        confirmText="تأیید"
        confirmColor="#10b981"
        onCancel={() => {
          setConfirmMainVisible(false);
          setPendingMainImage(null);
        }}
        onConfirm={confirmSetMainImage}
      />

      {/* ← مودال تأیید حذف */}
      <ConfirmModal
        visible={confirmDeleteVisible}
        title="حذف تصویر"
        message="آیا از حذف این تصویر مطمئن هستید؟"
        cancelText="انصراف"
        confirmText="حذف"
        confirmColor="#ef4444"
        onCancel={() => {
          setConfirmDeleteVisible(false);
          setPendingDeleteImg(null);
        }}
        onConfirm={confirmDelete}
      />

      <SectionWithLine text="ویرایش عکس پروفایل" />

      {/* ─── بخش بالا: آواتار + انتخاب + پیش‌نمایش ─────────────────────────── */}
     <View style={styles.topSection}>
  <Avatar
    imageUrl={mainImageUrl}
    userGender={user?.gender as any}
  />

  {images.length < 3 && (
    <CustomButton
      gradient
      label="انتخاب تصاویر"
      style={styles.button}
      onPress={handlePickImages}
    />
  )}
</View>
        {/* آواتار — fix: object پاس بده */}


      {/* ─── گالری و verification: فقط اسکرول این بخش ──────────────────────── */}
      <ScrollView
        style={styles.bottomScroll}
        showsVerticalScrollIndicator={false}>
{previewUrls.length > 0 && (
  <View style={{paddingHorizontal: 16, marginTop: 12}}>
    <SectionWithLine text="پیش‌نمایش تصاویر انتخاب‌شده" />

    <ImagePickerGrid
      previewUrls={previewUrls}
      onRemove={handleRemovePreview}
    />

    <CustomButton
      gradient
      label={
        uploadImage.isPending
          ? 'در حال آپلود...'
          : 'آپلود تصاویر'
      }
      onPress={handleUploadPress}
      loading={uploadImage.isPending}
      disabled={uploadImage.isPending}
      style={styles.button}
    />
  </View>
)}

        {pendingImages.length > 0 && (
          <View style={{paddingHorizontal: 16, marginTop: 12}}>
            <SectionWithLine text="وضعیت تصاویر در انتظار بررسی" />
            {pendingImages.map(img => (
              <View
                key={`pending-${img.id}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 8,
                }}>
                <View style={{flex: 1, alignItems: 'flex-end'}}>
                  <GlobalText>
                    {img.moderationStatus === 'rejected'
                      ? 'تصویر رد شده'
                      : img.aiAnalysisStatus === 'failed' ||
                          img.aiSafetyStatus === 'unavailable'
                        ? 'تحلیل ایمنی ناموفق بود؛ تصویر مخفی می‌ماند'
                        : img.aiAnalysisStatus === 'pending' ||
                            img.aiAnalysisStatus === 'processing'
                          ? 'در حال تحلیل ایمنی تصویر'
                          : img.aiSafetyStatus === 'flagged' ||
                              img.moderationStatus === 'flagged'
                            ? 'نیازمند بررسی ایمنی'
                            : 'در انتظار تأیید مدیر'}
                  </GlobalText>
                  {typeof img.aiQualityScore === 'number' && (
                    <GlobalText>
                      امتیاز کیفیت تصویر: {Math.round(img.aiQualityScore)}
                    </GlobalText>
                  )}
                  {renderVisibilityControl(img)}
                </View>
                <TouchableOpacity
                  onPress={() => handleDeletePress(img)}
                  style={styles.actionButtonDelete}>
                  <GlobalText style={styles.actionText}>حذف</GlobalText>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {fullImages.length > 0 && (
          <View>
            <SectionWithLine text="گالری تصاویر" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{marginTop: 12, marginBottom: 8}}>
              {fullImages.map((img, index) => (
                <View key={img.id} style={styles.imageContainer}>
                  <TouchableOpacity
                    onPress={() => {
                      setActiveImageIndex(index);
                      setIsSliderOpen(true);
                    }}>
                    <AuthorizedImage
                      source={{uri: img.url}}
                      style={[
                        styles.galleryImage,
                        img.isMain && styles.galleryImageMain,
                      ]}
                    />
                    {img.isMain && (
                      <View style={styles.mainLabelWrapper}>
                        <GlobalText style={styles.mainLabel}>
                          ⭐ اصلی
                        </GlobalText>
                      </View>
                    )}
                  </TouchableOpacity>
                  <View style={styles.imageActions}>
                    {!img.isMain && (
                      <TouchableOpacity
                        onPress={() => handleSelectMainImage(img)}
                        style={styles.actionButton}>
                        <GlobalText style={styles.actionText}>اصلی</GlobalText>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() => handleDeletePress(img)} // ← مودال
                      style={styles.actionButtonDelete}>
                      <GlobalText style={styles.actionText}>حذف</GlobalText>
                    </TouchableOpacity>
                  </View>
                  {renderVisibilityControl(img)}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* verification card */}
        <View style={styles.verificationCard}>
          {isVerified ? (
            <View style={styles.verifiedContainer}>
              <GlobalText style={styles.verifiedIcon}>✅</GlobalText>
              <GlobalText style={styles.verifiedText}>
                حساب شما تأیید شده است
              </GlobalText>
            </View>
          ) : (
            <View style={styles.unverifiedContainer}>
              <GlobalText style={styles.verifyTitle}>📸 تأیید هویت</GlobalText>
              <GlobalText style={styles.verifyDesc}>
                با تأیید هویت، اعتماد سایر کاربران جلب می‌شود و شانس مچ شدن شما
                تا ۳ برابر افزایش می‌یابد!
              </GlobalText>
              <View style={styles.verifyButtons}>
                <CustomButton
                  label="شروع تأیید هویت"
                  onPress={() =>
                    navigation.navigate('FaceVerification' as never)
                  }
                  gradient
                  style={{flex: 1}}
                />
                <CustomButton
                  label="انصراف"
                  onPress={() => navigation.goBack()}
                  style={{flex: 1, marginRight: 8}}
                />
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <ImageSlider
        visible={isSliderOpen}
        images={fullImages}
        initialIndex={activeImageIndex}
        onClose={() => setIsSliderOpen(false)}
      />
    </MainLayout>
  );
};

const getStyles = (theme: any) =>
  StyleSheet.create({
    // ← بخش بالا ثابت، بخش پایین اسکرول
    topSection: {
      padding: 16,
      gap: 12,
      alignItems: 'center',
    },
    bottomScroll: {
      flex: 1, // ← فضای باقیمانده رو می‌گیره
    },
    button: {width: '100%'},
    verificationCard: {
      backgroundColor: theme.colors.card + 'CC',
      borderRadius: 16,
      padding: 20,
      marginVertical: 16,
      marginHorizontal: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
      elevation: 3,
    },
    verifiedContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
    },
    verifiedIcon: {fontSize: 28},
    verifiedText: {fontSize: 18, fontWeight: 'bold', color: '#10b981'},
    unverifiedContainer: {alignItems: 'flex-end'},
    verifyTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 8,
      textAlign: 'right',
    },
    verifyDesc: {
      fontSize: 14,
      color: '#6b7280',
      textAlign: 'right',
      lineHeight: 22,
      marginBottom: 16,
    },
    verifyButtons: {flexDirection: 'row-reverse', gap: 8, width: '100%'},
    imageContainer: {width: 190, marginHorizontal: 8, alignItems: 'center'},
    galleryImage: {
      width: 110,
      height: 110,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: theme.colors.border,
    },
    galleryImageMain: {
      borderColor: '#10b981',
      borderWidth: 3,
    },
    mainLabelWrapper: {
      position: 'absolute',
      bottom: 4,
      alignSelf: 'center',
      backgroundColor: 'rgba(16,185,129,0.85)',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 8,
    },
    mainLabel: {color: '#fff', fontSize: 11, fontWeight: 'bold'},
    imageActions: {flexDirection: 'row', marginTop: 6, gap: 6},
    actionButton: {
      backgroundColor: '#3b82f6',
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 6,
    },
    actionButtonDelete: {
      backgroundColor: '#ef4444',
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 6,
    },
    actionText: {color: '#fff', fontSize: 12},
  });

export default EditImg;

import {useMutation} from '@tanstack/react-query';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../../../types/rootStackParamList';
import {useNavigation} from '@react-navigation/native';
import {useToast} from '../../../context/ToastContext';
import {registerStep1} from '../queries/auth';
import {
  saveRegisterPhone,
  saveRegisterStep,
} from '../../../lib/useRegisterStorage';
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function useRegisterStep1Mutation() {
  const navigation = useNavigation<NavigationProp>();
  const {showToast} = useToast();

  return useMutation({
    mutationFn: registerStep1,
    onSuccess: async (_, variables) => {
      await saveRegisterPhone(variables.phone);
      await saveRegisterStep(2);
      navigation.navigate('SelectChannel');
    },
    onError: err => {
      const apiError = err as Error & {
        status?: number;
        code?: string;
      };
      const errorMessage = apiError?.message || 'خطا در ارتباط با سرور';

      if (
        apiError.status === 409 &&
        (apiError.code === 'EXISTING_USER' ||
          apiError.message === 'این شماره قبلاً ثبت‌نام کرده.')
      ) {
        showToast('این شماره قبلاً ثبت شده است. از طریق فرم ورود وارد شوید.', 'error');
        navigation.navigate('Login', {error: 'USER_EXISTS'});
        return;
      }

      if (
        apiError.status === 409 &&
        apiError.code === 'REGISTRATION_CONFLICT'
      ) {
        showToast(
          'ثبت‌نام این شماره هم‌زمان در حال انجام است. لطفاً کمی بعد دوباره تلاش کنید.',
          'error',
        );
        return;
      }

      showToast(errorMessage, 'error');
    },
  });
}

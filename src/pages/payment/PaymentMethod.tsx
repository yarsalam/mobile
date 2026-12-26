import React, {useState} from 'react';
import {View, StyleSheet, TouchableOpacity, Alert} from 'react-native';
import {useRoute, useNavigation, RouteProp} from '@react-navigation/native';
import type {RootStackParamList} from '../../../types/rootStackParamList';
import MainLayout from '../../theme/MainLayout';
import AppLoading from '../../components/AppLoading';
import SectionWithLine from '../../components/SectionWithLine';
import GlobalText from '../../components/GlobalText';
import {useTheme} from '../../context/MainContext';
import {useInitCardPayment} from '../../api/mutations/payment/useInitCardPayment';
import {useInitCryptoPayment} from '../../api/mutations/payment/useInitCryptoPayment';
import {usePublicProducts} from '../../api/mutations/product/useProducts';
import CardPaymentSheet from '../../components/CardPaymentSheet/CardPaymentSheet';
import CryptoPaymentSheet from '../../components/CardPaymentSheet/CryptoPaymentSheet';

type Method = 'card' | 'crypto';

export default function PaymentMethod() {
  const {theme} = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'PaymentMethod'>>();
  const {productId} = route.params;

  const {data: productGroups, isLoading: productsLoading} = usePublicProducts();
  const products = [
    ...(productGroups?.boost ?? []),
    ...(productGroups?.credits ?? []),
    ...(productGroups?.vip ?? []),
  ];
  const product = products.find((item: any) => String(item.id) === String(productId));
  const amountRials = Number(product?.price);
  const amountToman = Number(product?.priceToman ?? amountRials / 10);

  const cardMutation = useInitCardPayment();
  const cryptoMutation = useInitCryptoPayment();
  const isLoading = productsLoading || cardMutation.isPending || cryptoMutation.isPending;
  const [cardResult, setCardResult] = useState<any>(null);
  const [cryptoResult, setCryptoResult] = useState<any>(null);

  const handleSelectMethod = async (selected: Method) => {
    if (!product || !Number.isFinite(amountRials) || amountRials <= 0) {
      Alert.alert('خطا', 'محصول در فهرست فعال بک‌اند پیدا نشد.');
      return;
    }

    try {
      const result = selected === 'card'
        ? await cardMutation.mutateAsync({amountRials})
        : await cryptoMutation.mutateAsync({amountRials});
      if (selected === 'card') setCardResult(result?.data ?? result);
      else setCryptoResult(result?.data ?? result);
    } catch (error: any) {
      Alert.alert('خطا', error?.message || 'مشکلی پیش آمد. دوباره تلاش کنید.');
    }
  };

  if (cardResult) return <CardPaymentSheet data={cardResult} onClose={() => navigation.goBack()} />;
  if (cryptoResult) return <CryptoPaymentSheet data={cryptoResult} onClose={() => navigation.goBack()} />;

  return (
    <MainLayout>
      <SectionWithLine text="شارژ کیف پول" />
      {product ? (
        <GlobalText style={styles.amount}>
          برای خرید «{product.label}»، کیف پول را به مبلغ {amountToman.toLocaleString('fa-IR')} تومان شارژ کنید
        </GlobalText>
      ) : !productsLoading ? (
        <GlobalText style={styles.amount}>محصول فعال پیدا نشد.</GlobalText>
      ) : null}

      {product && !productsLoading ? (
        <GlobalText style={{color: theme.colors.text, textAlign: 'center', marginHorizontal: 18, marginBottom: 12}}>
          این مرحله فقط کیف پول را شارژ می‌کند؛ پس از تأیید پرداخت، بسته را جداگانه از موجودی کیف پول خریداری کنید.
        </GlobalText>
      ) : null}

      {isLoading ? (
        <AppLoading size="large" color={theme.colors.primary} style={{marginTop: 40}} />
      ) : (
        <View style={styles.methods}>
          <TouchableOpacity style={styles.method} onPress={() => handleSelectMethod('card')}>
            <GlobalText style={styles.methodIcon}>💳</GlobalText>
            <GlobalText style={styles.methodTitle}>کارت به کارت</GlobalText>
            <GlobalText style={styles.methodDesc}>واریز به شماره کارت و آپلود رسید</GlobalText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.method} onPress={() => handleSelectMethod('crypto')}>
            <GlobalText style={styles.methodIcon}>🪙</GlobalText>
            <GlobalText style={styles.methodTitle}>USDT (TRC20)</GlobalText>
            <GlobalText style={styles.methodDesc}>پرداخت با تتر — بدون نیاز به درگاه ایرانی</GlobalText>
          </TouchableOpacity>
        </View>
      )}
    </MainLayout>
  );
}

const getStyles = (theme: any) =>
  StyleSheet.create({
    amount: {textAlign: 'center', fontSize: 18, color: theme.colors.text, marginTop: 24, marginBottom: 8},
    methods: {padding: 16, gap: 16, marginTop: 16},
    method: {backgroundColor: theme.colors.background, borderColor: theme.colors.border, borderWidth: 1, borderRadius: 12, padding: 16, alignItems: 'center'},
    methodIcon: {fontSize: 30, marginBottom: 8},
    methodTitle: {fontSize: 16, color: theme.colors.text, marginBottom: 4},
    methodDesc: {fontSize: 13, color: theme.colors.text, opacity: 0.7, textAlign: 'center'},
  });

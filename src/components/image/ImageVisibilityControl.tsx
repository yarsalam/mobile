import React from 'react';
import {View, TouchableOpacity, StyleSheet} from 'react-native';
import GlobalText from '../GlobalText';
import type {ImageVisibility} from '../../api/queries/image';

type EditableVisibility = 'private' | 'public' | 'chat_contacts';

interface Props {
  visibility: ImageVisibility;
  disabled?: boolean;
  onChange: (visibility: EditableVisibility) => void;
}

const OPTIONS: {
  value: EditableVisibility;
  label: string;
  accessibilityLabel: string;
}[] = [
  {
    value: 'private',
    label: 'خصوصی',
    accessibilityLabel: 'نمایش خصوصی',
  },
  {
    value: 'public',
    label: 'عمومی',
    accessibilityLabel: 'نمایش عمومی',
  },
  {
    value: 'chat_contacts',
    label: 'مخاطبان گفتگو',
    accessibilityLabel: 'نمایش برای مخاطبان گفتگو',
  },
];

const ImageVisibilityControl = ({
  visibility,
  disabled = false,
  onChange,
}: Props) => (
  <View style={styles.container}>
    <GlobalText style={styles.title}>سطح نمایش تصویر</GlobalText>

    {visibility === 'selected_users' && (
      <GlobalText style={styles.selectedUsers}>
        کاربران منتخب؛ مدیریت انتخاب از صفحه گفتگو
      </GlobalText>
    )}

    <View style={styles.options}>
      {OPTIONS.map(option => {
        const selected = visibility === option.value;

        return (
          <TouchableOpacity
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.accessibilityLabel}
            accessibilityState={{selected, disabled}}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              selected && styles.selectedOption,
              disabled && styles.disabledOption,
            ]}>
            <GlobalText
              style={[
                styles.optionText,
                selected && styles.selectedOptionText,
              ]}>
              {option.label}
            </GlobalText>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: 8,
    paddingHorizontal: 4,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 12,
    marginBottom: 6,
  },
  selectedUsers: {
    fontSize: 11,
    color: '#b7791f',
    marginBottom: 6,
    textAlign: 'right',
  },
  options: {
    width: '100%',
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 5,
  },
  option: {
    borderWidth: 1,
    borderColor: '#9ca3af',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 9,
  },
  selectedOption: {
    borderColor: '#2563eb',
    backgroundColor: '#dbeafe',
  },
  disabledOption: {
    opacity: 0.45,
  },
  optionText: {
    fontSize: 11,
  },
  selectedOptionText: {
    color: '#1d4ed8',
    fontWeight: 'bold',
  },
});

export default ImageVisibilityControl;

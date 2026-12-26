import React from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  StyleSheet,
} from 'react-native';

type Props = {
  previewUrls: string[];
  onRemove: (index: number) => void;
};

const ImagePickerGrid: React.FC<Props> = ({previewUrls, onRemove}) => {
  return (
    <View style={styles.grid}>
      {previewUrls.map((url, index) => (
        <View key={`${url}-${index}`} style={styles.item}>
          <Image source={{uri: url}} style={styles.image} />
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => onRemove(index)}>
            <Text style={styles.removeText}>حذف</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  item: {
    width: 150,
    height: 130,
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 8,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 100,
  },
  removeButton: {
    position: 'absolute',
    top: 2,
    left: 2,
    backgroundColor: 'red',
    padding: 2,
    borderRadius: 4,
  },
  removeText: {
    color: '#fff',
    fontSize: 10,
  },
});

export default ImagePickerGrid;

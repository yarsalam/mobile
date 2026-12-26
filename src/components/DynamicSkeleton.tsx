import React, {useEffect, useRef} from 'react';
import {View, Animated, StyleSheet, Dimensions} from 'react-native';
import {useTheme} from '../context/MainContext';

type SkeletonType =
  | 'feed'
  | 'suggestions'
  | 'visitors'
  | 'newUsers'
  | 'profile';

interface DynamicSkeletonProps {
  type: SkeletonType;
  count?: number;
}

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const AVATAR_SIZE = Math.min(SCREEN_WIDTH * 0.32, 132);

const ShimmerBlock: React.FC<{
  style?: any;
  color: string;
}> = ({style, color}) => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 1350,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [progress]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-220, 220],
  });

  return (
    <View
      accessible={false}
      style={[style, {backgroundColor: color, overflow: 'hidden'}]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            width: '48%',
            backgroundColor: 'rgba(255,255,255,0.42)',
            transform: [{translateX}],
          },
        ]}
      />
    </View>
  );
};

const DynamicSkeleton: React.FC<DynamicSkeletonProps> = ({
  type,
  count = 1,
}) => {
  const {theme} = useTheme();
  const styles = getStyles(theme);
  const base = theme.colors.border || '#dedede';

  const line = (width: any, height = 12, extra: any = {}) => (
    <ShimmerBlock
      color={base}
      style={[styles.line, {width, height}, extra]}
    />
  );

  const renderFeed = () => (
    <View style={styles.feedCard}>
      <ShimmerBlock color={base} style={styles.feedImage} />
      <View style={styles.feedBody}>
        <View style={styles.feedHeading}>
          <ShimmerBlock color={base} style={styles.smallAvatar} />
          <View style={styles.flex}>
            {line('48%', 13)}
            {line('30%', 9, {marginTop: 7})}
          </View>
          <ShimmerBlock color={base} style={styles.moreIcon} />
        </View>
        {line('82%', 12, {marginTop: 17})}
        {line('58%', 10, {marginTop: 9})}
        <View style={styles.feedActions}>
          {[1, 2, 3].map(i => (
            <ShimmerBlock key={i} color={base} style={styles.actionIcon} />
          ))}
        </View>
      </View>
    </View>
  );

  const renderSuggestion = () => (
    <View style={styles.suggestionCard}>
      <ShimmerBlock color={base} style={styles.suggestionImage} />
      {line('76%', 11, {marginTop: 11})}
      {line('48%', 9, {marginTop: 7})}
      <ShimmerBlock color={base} style={styles.suggestionAction} />
    </View>
  );

  const renderVisitor = () => (
    <View style={styles.visitorRow}>
      <ShimmerBlock color={base} style={styles.visitorAvatar} />
      <View style={styles.flex}>
        {line('48%', 12)}
        {line('32%', 9, {marginTop: 8})}
      </View>
      <ShimmerBlock color={base} style={styles.visitorAction} />
    </View>
  );

  const renderNewUser = () => (
    <View style={styles.newUser}>
      <View style={styles.storyRing}>
        <ShimmerBlock color={base} style={styles.storyAvatar} />
      </View>
      {line(52, 9, {marginTop: 8})}
    </View>
  );

  const renderProfile = () => (
    <View style={styles.profile}>
      <View style={styles.profileTop}>
        <ShimmerBlock color={base} style={styles.profileAvatar} />
        <View style={styles.profileStats}>
          {[1, 2, 3].map(i => (
            <View key={i} style={styles.stat}>
              {line(28, 14)}
              {line(42, 8, {marginTop: 7})}
            </View>
          ))}
        </View>
      </View>
      {line('42%', 13, {alignSelf: 'flex-start', marginTop: 18})}
      {line('75%', 10, {alignSelf: 'flex-start', marginTop: 9})}
      <View style={styles.profileButtons}>
        <ShimmerBlock color={base} style={styles.profileButton} />
        <ShimmerBlock color={base} style={styles.profileButton} />
      </View>
      <View style={styles.profileInfo}>
        {[1, 2, 3, 4, 5, 6].map(i => (
          <View key={i} style={styles.infoRow}>
            {line('28%', 10)}
            {line('46%', 10)}
          </View>
        ))}
      </View>
      {line('35%', 12, {alignSelf: 'flex-start', marginTop: 20})}
      {line('94%', 10, {marginTop: 10})}
      {line('80%', 10, {marginTop: 8})}
    </View>
  );

  const renderContent = () => {
    switch (type) {
      case 'feed': return renderFeed();
      case 'suggestions': return renderSuggestion();
      case 'visitors': return renderVisitor();
      case 'newUsers': return renderNewUser();
      case 'profile': return renderProfile();
      default: return null;
    }
  };

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{busy: true}}
      accessibilityLabel="در حال بارگذاری محتوا"
      style={[
        styles.container,
        type === 'suggestions' && styles.suggestionsRow,
        type === 'newUsers' && styles.newUsersRow,
      ]}>
      {Array.from({length: count}).map((_, i) => (
        <View
          key={`${type}-${i}`}
          style={type === 'feed' ? styles.feedItem : styles.item}>
          {renderContent()}
        </View>
      ))}
    </View>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  container: {
    width: '100%',
  },
  flex: {
    flex: 1,
  },
  item: {
    margin: 5,
  },
  feedItem: {
    width: 309,
    alignItems: 'center',
  },
  line: {
    height: 12,
    borderRadius: 8,
  },
  feedCard: {
    width: 285,
    height: 500,
    borderRadius: 15,
    backgroundColor: theme.colors.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 10,
    alignItems: 'center',
  },
  feedImage: {
    width: 265,
    height: 250,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: '#efefef',
  },
  feedBody: {
    width: '100%',
    paddingTop: 10,
    alignItems: 'flex-end',
  },
  feedHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  smallAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  moreIcon: {
    width: 22,
    height: 7,
    borderRadius: 5,
  },
  feedActions: {
    position: 'absolute',
    bottom: 18,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 0,
  },
  actionIcon: {
    width: 23,
    height: 23,
    borderRadius: 12,
  },
  suggestionCard: {
    width: 138,
    minHeight: 190,
    borderRadius: 17,
    backgroundColor: theme.colors.card,
    padding: 11,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  suggestionImage: {
    width: 94,
    height: 94,
    borderRadius: 47,
  },
  suggestionAction: {
    width: '82%',
    height: 25,
    borderRadius: 8,
    marginTop: 13,
  },
  visitorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    marginVertical: 5,
    borderRadius: 15,
    backgroundColor: theme.colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  visitorAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  visitorAction: {
    width: 48,
    height: 25,
    borderRadius: 8,
  },
  newUsersRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  newUser: {
    alignItems: 'center',
    marginHorizontal: 5,
  },
  storyRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: theme.colors.border,
    padding: 3,
  },
  storyAvatar: {
    flex: 1,
    borderRadius: 35,
  },
  suggestionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  profile: {
    width: '100%',
    paddingHorizontal: 17,
    paddingTop: 15,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  profileAvatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },
  profileStats: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
  },
  profileButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 17,
  },
  profileButton: {
    flex: 1,
    height: 34,
    borderRadius: 9,
  },
  profileInfo: {
    marginTop: 22,
    padding: 14,
    borderRadius: 14,
    backgroundColor: theme.colors.card,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
});

export default DynamicSkeleton;

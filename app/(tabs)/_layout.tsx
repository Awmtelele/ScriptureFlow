import React, { useRef, useState } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { View, Platform, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import Colors from '@/constants/Colors';
import { BodyText } from '@/components/StyledText';
import HomeScreen from './index';
import PlanScreen from './plan';
import AnalyticsScreen from './analytics';
import SettingsScreen from './settings';
import AchievementsScreen from './achievements';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TABS = [
  { name: 'Home', icon: 'home' as const, component: HomeScreen },
  { name: 'Plan', icon: 'book' as const, component: PlanScreen },
  { name: 'Stats', icon: 'bar-chart' as const, component: AnalyticsScreen },
  { name: 'Badges', icon: 'trophy' as const, component: AchievementsScreen },
  { name: 'Settings', icon: 'cog' as const, component: SettingsScreen },
];

export default function TabLayout() {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<any>(null);
  const [tabBarWidth, setTabBarWidth] = useState(0);
  const isTapping = useRef(false);
  const TAB_COUNT = TABS.length;

  const goToTab = (index: number) => {
    isTapping.current = true;
    setActiveIndex(index);
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
    // Clear the flag after animation completes (~400ms)
    setTimeout(() => { isTapping.current = false; }, 450);
  };

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (e: any) => {
        if (isTapping.current) return; // suppress during tab-tap scrolls
        const x = e.nativeEvent.contentOffset.x;
        const newIndex = Math.round(x / SCREEN_WIDTH);
        if (newIndex !== activeIndex && newIndex >= 0 && newIndex < TABS.length) {
          setActiveIndex(newIndex);
        }
      }
    }
  );

  const TabBarBackground = () => {
    if (Platform.OS === 'android') {
      return <View style={styles.androidTabBarBg} />;
    }
    return <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />;
  };

  return (
    <View style={styles.root}>
      {/* Swipeable Pages */}
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        decelerationRate="fast"
        bounces={false}
        style={styles.pager}
        contentContainerStyle={{ width: SCREEN_WIDTH * TABS.length }}
      >
        {TABS.map((tab, i) => (
          <View key={tab.name} style={{ width: SCREEN_WIDTH, flex: 1 }}>
            {i === 0
              ? <HomeScreen goToTab={goToTab} />
              : <tab.component />}
          </View>
        ))}
      </Animated.ScrollView>

      {/* Floating Tab Bar */}
      <View style={styles.tabBarWrapper}>
        <View
          style={styles.tabBarContainer}
          onLayout={(e) => setTabBarWidth(e.nativeEvent.layout.width)}
        >
          <TabBarBackground />

          {/* Sliding pill — driven by scrollX */}
          {tabBarWidth > 0 && (
            <Animated.View
              style={[
                styles.slidingPill,
                {
                  width: tabBarWidth / TAB_COUNT - 12,
                  transform: [{
                    translateX: scrollX.interpolate({
                      inputRange: TABS.map((_, i) => i * SCREEN_WIDTH),
                      outputRange: TABS.map((_, i) =>
                        i * (tabBarWidth / TAB_COUNT) + 6
                      ),
                      extrapolate: 'clamp',
                    }),
                  }],
                },
              ]}
            />
          )}

          <View style={styles.tabBarInner}>
            {TABS.map((tab, i) => {
              const isActive = activeIndex === i;

              return (
                <TouchableOpacity
                  key={tab.name}
                  style={styles.tabItem}
                  onPress={() => goToTab(i)}
                  activeOpacity={0.8}
                >
                  <View style={{ opacity: isActive ? 1 : 0.45 }}>
                    <FontAwesome
                      name={tab.icon}
                      size={isActive ? 22 : 19}
                      color={isActive ? Colors.light.tint : Colors.light.tabIconDefault}
                    />
                  </View>
                  {isActive && (
                    <BodyText style={styles.tabLabel}>{tab.name}</BodyText>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#100820' },
  pager: { flex: 1 },

  tabBarWrapper: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
  },
  tabBarContainer: {
    height: 70,
    borderRadius: 35,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(232, 146, 74, 0.28)',
    shadowColor: '#A87BD4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
    backgroundColor: 'rgba(10, 4, 22, 0.92)',
  },
  androidTabBarBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1A0B32',
  },
  tabBarInner: {
    position: 'absolute',
    left: 0, right: 0, top: 0, bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  slidingPill: {
    position: 'absolute',
    top: 11,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(232, 146, 74, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(232, 146, 74, 0.30)',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 4,
    borderRadius: 28,
    minHeight: 54,
  },

  tabLabel: {
    fontSize: 10,
    color: Colors.light.tint,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});

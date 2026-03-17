import React, { useRef, useState } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, useAnimatedScrollHandler, interpolate, Extrapolation, runOnJS } from 'react-native-reanimated';
import { BodyText } from '@/components/StyledText';
import { LinearGradient } from 'expo-linear-gradient';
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
  const scrollX = useSharedValue(0);
  const scrollRef = useRef<Animated.ScrollView>(null);
  const [tabBarWidth, setTabBarWidth] = useState(0);
  const isTapping = useRef(false);
  const TAB_COUNT = TABS.length;

  const handlePageChange = (index: number) => {
    if (index !== activeIndex && index >= 0 && index < TABS.length) {
      setActiveIndex(index);
    }
  };

  const goToTab = (index: number) => {
    isTapping.current = true;
    setActiveIndex(index);
    // @ts-ignore
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
    setTimeout(() => { isTapping.current = false; }, 450);
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
    onMomentumEnd: (e) => {
      runOnJS(handlePageChange)(Math.round(e.contentOffset.x / SCREEN_WIDTH));
    }
  });

  const pillWidth = tabBarWidth > 0 ? (tabBarWidth - 16) / TAB_COUNT - 4 : 0;

  const pillAnimatedStyle = useAnimatedStyle(() => {
    if (tabBarWidth === 0) return {};
    return {
      transform: [
        {
          translateX: interpolate(
            scrollX.value,
            TABS.map((_, i) => i * SCREEN_WIDTH),
            TABS.map((_, i) => {
              const slotWidth = (tabBarWidth - 16) / TAB_COUNT;
              return 8 + i * slotWidth + (slotWidth - pillWidth) / 2;
            }),
            Extrapolation.CLAMP
          )
        },
        {
          scaleX: interpolate(
            scrollX.value,
            Array.from({ length: TAB_COUNT * 2 - 1 }, (_, i) => (i * SCREEN_WIDTH) / 2),
            Array.from({ length: TAB_COUNT * 2 - 1 }, (_, i) => (i % 2 === 0 ? 1 : 1.45)),
            Extrapolation.CLAMP
          )
        }
      ]
    };
  });

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        ref={scrollRef}
        horizontal pagingEnabled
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
            {i === 0 ? <HomeScreen goToTab={goToTab} /> : <tab.component />}
          </View>
        ))}
      </Animated.ScrollView>

      {/* Tab Bar Housing */}
      <View style={styles.tabBarWrapper}>

        <View
          style={styles.tabBarContent}
          onLayout={(e) => setTabBarWidth(e.nativeEvent.layout.width)}
        >
          {/* Convex Volume Gradient — rendering the housing as a physical curved cylinder */}
          <LinearGradient
            colors={['#FFFFFF', '#FDF8EC', '#F4E8CF']}
            locations={[0, 0.6, 1]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          
          {/* Edge Bevel Highlighting */}
          <View style={styles.specularTop} pointerEvents="none" />
          <View style={styles.ambientBottom} pointerEvents="none" />



          {/* Sliding pill — Mechanical cavity recess */}
          {pillWidth > 0 && (
            <Animated.View
              style={[
                styles.slidingPill,
                { width: pillWidth },
                pillAnimatedStyle
              ]}
            >
              <LinearGradient
                colors={['#DCCFA8', '#EAE1CE', '#FFFFFF']} // Concave lighting mapping
                locations={[0, 0.2, 1]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          )}

          {/* Tab items */}
          <View style={styles.tabBarInner}>
            {TABS.map((tab, i) => {
              const isActive = activeIndex === i;
              return (
                <TouchableOpacity
                  key={tab.name} style={styles.tabItem} onPress={() => goToTab(i)} activeOpacity={0.7}
                >
                  <FontAwesome
                    name={tab.icon}
                    size={isActive ? 20 : 17}
                    color={isActive ? '#3D2E14' : '#B5A48A'}
                  />
                  <BodyText style={[
                    styles.tabLabel,
                    isActive ? styles.tabLabelActive : styles.tabLabelInactive,
                  ]}>
                    {tab.name}
                  </BodyText>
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
  root: { flex: 1, backgroundColor: '#FFF8E7' },
  pager: { flex: 1 },

  tabBarWrapper: {
    position: 'absolute', bottom: 24, left: 18, right: 18, height: 68,
  },
  
  tabBarContent: {
    ...StyleSheet.absoluteFillObject, borderRadius: 34, overflow: 'hidden',
    shadowColor: '#2B1C04', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.35, shadowRadius: 24, elevation: 18,
    borderWidth: 1.5, borderColor: '#FDF5E6',
  },
  
  // Physical Edge Bevels
  specularTop: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.95)', borderTopLeftRadius: 34, borderTopRightRadius: 34,
  },
  ambientBottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 2.5,
    backgroundColor: 'rgba(43, 28, 4, 0.12)', borderBottomLeftRadius: 34, borderBottomRightRadius: 34,
  },



  tabBarInner: {
    flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8,
  },
  
  // Sliding Pill = Concave Slider Cavity
  slidingPill: {
    position: 'absolute', top: 10, bottom: 10, borderRadius: 24, overflow: 'hidden',
    borderWidth: 1.5, borderColor: '#D4C8B1'
  },

  tabItem: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 6,
  },
  tabLabel: { fontSize: 9, letterSpacing: 0.6, textTransform: 'uppercase' },
  tabLabelActive: { color: '#3D2E14', fontWeight: '700' },
  tabLabelInactive: { color: '#B5A48A', fontWeight: '400' },
});

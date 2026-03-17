import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, View, Animated as RNAnimated, TouchableOpacity } from 'react-native';
import { useReadingStore } from '@/store/readingStore';
import ProgressRing from '@/components/ProgressRing';
import Button from '@/components/Button';
import { BodyText, SerifText } from '@/components/StyledText';
import GradientBackground from '@/components/GradientBackground';
import GlassView from '@/components/GlassView';
import { format } from 'date-fns';
import { FontAwesome } from '@expo/vector-icons';
import { VERSES } from '@/constants/VerseData';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  withSpring,
  Easing,
} from 'react-native-reanimated';

const G = {
  surface: '#FFFDF7', dark: '#6B5630', darker: '#594727',
  accent: '#cea763', accentLight: '#ecbf6f',
  accentDim: 'rgba(206, 167, 99, 0.12)', accentBorder: 'rgba(206, 167, 99, 0.28)',
  text: '#1f170a', textMuted: '#7A6940',
};

function useCountUp(target: number, duration = 800, delay = 0) {
  const [display, setDisplay] = useState('0');
  useEffect(() => {
    const anim = new RNAnimated.Value(0);
    const id = anim.addListener(({ value: v }) => setDisplay(Math.round(v).toString()));
    const timer = setTimeout(() => {
      RNAnimated.timing(anim, {
        toValue: target, duration,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        useNativeDriver: false,
      }).start();
    }, delay);
    return () => { clearTimeout(timer); anim.removeListener(id); };
  }, [target]);
  return display;
}

function useBounceIn(delay: number) {
  const scale = useSharedValue(0.88);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(28);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }));
    scale.value = withDelay(delay, withSpring(1, { damping: 14, stiffness: 160, mass: 0.8 }));
    translateY.value = withDelay(delay, withSpring(0, { damping: 16, stiffness: 140, mass: 0.8 }));
  }, []);
  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));
}

function useMidnightRefresh() {
  const [day, setDay] = useState(() => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000));
  useEffect(() => {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const msToMidnight = tomorrow.getTime() - now.getTime();
    
    // Set a timeout to trigger exactly at midnight
    const timer = setTimeout(() => {
      setDay(Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000));
    }, msToMidnight + 1000);
    
    return () => clearTimeout(timer);
  }, [day]); // Re-run effect when day changes (next midnight)
  return day;
}

function WelcomeView({ goToTab }: { goToTab?: (index: number) => void }) {
  const dayOfYear = useMidnightRefresh();
  const verse = VERSES[dayOfYear % VERSES.length];

  return (
    <GradientBackground style={styles.container}>
      <View style={styles.welcomeContainer}>
        <View style={styles.crossH} />
        <View style={styles.crossV} />
        <SerifText style={styles.appName}>ScriptureFlow</SerifText>
        <BodyText style={styles.tagline}>Your sacred reading companion</BodyText>
        <GlassView style={styles.verseCard}>
          <FontAwesome name="quote-left" size={12} color={G.dark} style={{ marginBottom: 10 }} />
          <SerifText style={styles.verseText}>{verse.text}</SerifText>
          <BodyText style={styles.verseRef}>— {verse.ref}</BodyText>
        </GlassView>
        <Button title="Begin Your Journey" onPress={() => goToTab?.(1)} variant="primary" style={styles.startBtn} />
        <BodyText style={styles.swipeHint}>Swipe left to set up your plan →</BodyText>
      </View>
    </GradientBackground>
  );
}

function HomeDashboard({ plan, goToTab }: { plan: any, goToTab?: (index: number) => void }) {
  const { streak, completedChapters, checkAndResetStreak } = useReadingStore();

  useEffect(() => { checkAndResetStreak(); }, []);

  const totalProgress = plan ? completedChapters.length / plan.totalChapters : 0;
  const dayOfYear = useMidnightRefresh();
  const verse = VERSES[dayOfYear % VERSES.length];

  const dotOpacity = useSharedValue(1);
  useEffect(() => {
    dotOpacity.value = withRepeat(
      withSequence(
        withTiming(0.3, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }),
      ), -1, true
    );
  }, []);
  const dotStyle = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  const headerAnim = useBounceIn(0);
  const ringAnim = useBounceIn(120);
  const verseAnim = useBounceIn(240);
  const actionAnim = useBounceIn(360);
  const streakAnim = useCountUp(streak, 700, 200);

  return (
    <GradientBackground style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.header, headerAnim]}>
          <View>
            <BodyText style={styles.dateLabel}>{format(new Date(), 'EEEE')}</BodyText>
            <SerifText style={styles.dateText}>{format(new Date(), 'MMMM d')}</SerifText>
          </View>
          <View style={styles.streakBadge}>
            <FontAwesome name="star" size={15} color={G.accent} />
            <RNAnimated.Text style={styles.streakText}>{streakAnim}</RNAnimated.Text>
            <BodyText style={styles.streakLabel}>streak</BodyText>
          </View>
        </Animated.View>

        <Animated.View style={[styles.ringSection, ringAnim]}>
          <ProgressRing progress={totalProgress} size={260} strokeWidth={12} />
          <View style={styles.ringTextContainer}>
            <SerifText style={styles.percentageText}>{Math.round(totalProgress * 100)}%</SerifText>
            <BodyText style={styles.completeText}>Complete</BodyText>
            <BodyText style={styles.chaptersReadText}>
              {completedChapters.length} / {plan.totalChapters} chapters
            </BodyText>
          </View>
        </Animated.View>

        <Animated.View style={verseAnim}>
          <GlassView style={styles.verseCardHome} contentStyle={{ paddingVertical: 32, paddingHorizontal: 20 }} animate={false}>
            <View style={styles.verseHeader}>
              <Animated.View style={[styles.verseDot, dotStyle]} />
              <BodyText style={styles.verseLabelText}>Verse of the Day</BodyText>
            </View>
            <SerifText style={styles.verseTextHome}>{verse.text}</SerifText>
            <BodyText style={styles.verseRefHome}>— {verse.ref}</BodyText>
          </GlassView>
        </Animated.View>

        <Animated.View style={actionAnim}>
          <GlassView style={styles.actionCard} contentStyle={{ paddingVertical: 12, paddingHorizontal: 16 }} animate={false} onPress={() => goToTab?.(1)}>
            <View style={styles.actionRow}>
              <View style={styles.actionIconBox}>
                <FontAwesome name="book" size={16} color={G.dark} />
              </View>
              <View style={styles.actionTextCol}>
                <SerifText style={styles.actionTitle}>Continue Reading</SerifText>
                <BodyText style={styles.actionSub}>Jump back into your plan</BodyText>
              </View>
              <FontAwesome name="chevron-right" size={13} color={G.accent} />
            </View>
          </GlassView>
        </Animated.View>
      </ScrollView>
    </GradientBackground>
  );
}

export default function HomeScreen({ goToTab }: { goToTab?: (index: number) => void }) {
  const { plan } = useReadingStore();
  return plan ? <HomeDashboard plan={plan} goToTab={goToTab} /> : <WelcomeView goToTab={goToTab} />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  welcomeContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  crossH: { position: 'absolute', top: 80, width: 30, height: 1.5, backgroundColor: G.dark, opacity: 0.3 },
  crossV: { position: 'absolute', top: 73, width: 1.5, height: 16, backgroundColor: G.dark, opacity: 0.3 },
  appName: { fontSize: 40, color: G.dark, textAlign: 'center', letterSpacing: 1.5, marginBottom: 10 },
  tagline: { fontSize: 15, color: G.textMuted, textAlign: 'center', letterSpacing: 1.5, marginBottom: 40 },
  verseCard: { width: '100%', marginBottom: 32 },
  verseText: { fontSize: 19, color: G.text, fontStyle: 'italic', lineHeight: 32, textAlign: 'center', marginBottom: 12 },
  verseRef: { fontSize: 13, color: G.dark, textAlign: 'center', letterSpacing: 0.5 },
  startBtn: { width: '100%' },
  swipeHint: { marginTop: 22, fontSize: 12, color: G.textMuted, letterSpacing: 0.8 },

  scrollContent: { padding: 24, paddingTop: 48, paddingBottom: 160 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  dateLabel: { fontSize: 12, color: G.dark, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 4 },
  dateText: { fontSize: 30, color: G.text },

  streakBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: G.surface, paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 30, gap: 6,
    // Strong neumorphic float
    shadowColor: '#4A3A1C',
    shadowOffset: { width: 4, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 10,
  },
  streakText: { fontSize: 20, color: G.dark, fontFamily: 'Georgia' },
  streakLabel: { fontSize: 11, color: G.textMuted },

  verseCardHome: { marginBottom: 8, alignItems: 'center' },
  verseHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
  verseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: G.accent },
  verseLabelText: { fontSize: 10, color: G.dark, textTransform: 'uppercase', letterSpacing: 2 },
  verseTextHome: { fontSize: 24, color: G.darker, fontStyle: 'italic', lineHeight: 36, marginBottom: 8, textAlign: 'center' },
  verseRefHome: { fontSize: 13, color: G.dark, letterSpacing: 0.5, textAlign: 'center' },

  ringSection: { alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  ringTextContainer: { position: 'absolute', alignItems: 'center' },
  percentageText: { fontSize: 56, color: G.text },
  completeText: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 3 },
  chaptersReadText: { fontSize: 12, color: G.textMuted, marginTop: 4 },

  actionCard: { marginBottom: 20 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  actionIconBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(206, 167, 99, 0.15)', alignItems: 'center', justifyContent: 'center' },
  actionTextCol: { flex: 1 },
  actionTitle: { fontSize: 20, color: G.text, marginBottom: 2 },
  actionSub: { fontSize: 13, color: G.textMuted },
});

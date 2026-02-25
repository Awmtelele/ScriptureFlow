import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, View, Animated as RNAnimated } from 'react-native';
import { useReadingStore } from '@/store/readingStore';
import ProgressRing from '@/components/ProgressRing';
import Button from '@/components/Button';
import { BodyText, SerifText } from '@/components/StyledText';
import GradientBackground from '@/components/GradientBackground';
import GlassView from '@/components/GlassView';
import { format } from 'date-fns';
import { FontAwesome } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';

const VERSES = [
  { text: "Your word is a lamp to my feet and a light to my path.", ref: "Psalm 119:105" },
  { text: "In the beginning was the Word, and the Word was with God.", ref: "John 1:1" },
  { text: "I can do all things through Christ who strengthens me.", ref: "Philippians 4:13" },
  { text: "For God so loved the world that He gave His only Son.", ref: "John 3:16" },
  { text: "The Lord is my shepherd; I shall not want.", ref: "Psalm 23:1" },
  { text: "Trust in the Lord with all your heart.", ref: "Proverbs 3:5" },
  { text: "Be still, and know that I am God.", ref: "Psalm 46:10" },
];

const G = {
  bg: '#100820',
  surface: '#1A0B32',
  card: '#200D3C',
  gold: '#E8924A',        // copper/candlelight — primary accent
  goldLight: '#F2B86A',   // brighter copper
  goldDim: 'rgba(232, 146, 74, 0.12)',
  goldBorder: 'rgba(232, 146, 74, 0.22)',
  amethyst: '#A87BD4',    // secondary highlight
  text: '#F5EAD2',        // warm parchment
  textMuted: 'rgba(245, 234, 210, 0.52)',
};

// ─── Sparkle ────────────────────────────────────────────────────────────────
const SPARKLES = [
  { x: '12%', y: '18%', size: 5, delay: 0 },
  { x: '82%', y: '10%', size: 4, delay: 600 },
  { x: '90%', y: '55%', size: 6, delay: 1100 },
  { x: '8%', y: '60%', size: 4, delay: 400 },
  { x: '50%', y: '5%', size: 3, delay: 900 },
];

function Sparkle({ left, top, size, delay }: { left: any; top: any; size: number; delay: number }) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withRepeat(
      withSequence(
        withTiming(0.8, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.1, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, true
    ));
    translateY.value = withDelay(delay, withRepeat(
      withSequence(
        withTiming(-10, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, true
    ));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.sparkle, { left, top, width: size, height: size, borderRadius: size / 2 }, style]} />
  );
}

// ─── Animated counter ────────────────────────────────────────────────────────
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

// ─── Fade+slide entrance ────────────────────────────────────────────────────
function useFadeSlide(delay: number) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(24);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 550, easing: Easing.out(Easing.cubic) }));
    translateY.value = withDelay(delay, withTiming(0, { duration: 550, easing: Easing.out(Easing.cubic) }));
  }, []);
  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
}

export default function HomeScreen({ goToTab }: { goToTab?: (index: number) => void }) {
  const { plan, streak, completedChapters, checkAndResetStreak } = useReadingStore();

  useEffect(() => {
    checkAndResetStreak();
  }, []);

  const totalProgress = plan ? completedChapters.length / plan.totalChapters : 0;
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const verse = VERSES[dayOfYear % VERSES.length];

  // Pulsing dot
  const dotOpacity = useSharedValue(1);
  useEffect(() => {
    dotOpacity.value = withRepeat(
      withSequence(
        withTiming(0.3, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, true
    );
  }, []);
  const dotStyle = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  // Entrance animations
  const headerAnim = useFadeSlide(0);
  const verseAnim = useFadeSlide(130);
  const ringAnim = useFadeSlide(270);

  // Streak count-up
  const streakAnim = useCountUp(streak, 700, 200);

  // Welcome screen (no plan yet)
  if (!plan) {
    return (
      <GradientBackground style={styles.container}>
        <View style={styles.welcomeContainer}>
          <View style={styles.crossH} />
          <View style={styles.crossV} />

          <SerifText style={styles.appName}>ScriptureFlow</SerifText>
          <BodyText style={styles.tagline}>Your sacred reading companion</BodyText>

          <GlassView style={styles.verseCard}>
            <FontAwesome name="quote-left" size={12} color={G.gold} style={{ marginBottom: 10 }} />
            <SerifText style={styles.verseText}>{verse.text}</SerifText>
            <BodyText style={styles.verseRef}>— {verse.ref}</BodyText>
          </GlassView>

          <Button title="Begin Your Journey" onPress={() => goToTab?.(1)} variant="primary" style={styles.startBtn} />
          <BodyText style={styles.swipeHint}>Swipe left to set up your plan →</BodyText>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground style={styles.container}>
      {/* Ambient sparkles */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {SPARKLES.map((s, i) => (
          <Sparkle key={i} left={s.x} top={s.y} size={s.size} delay={s.delay} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header — date + streak */}
        <Animated.View style={[styles.header, headerAnim]}>
          <View>
            <BodyText style={styles.dateLabel}>{format(new Date(), 'EEEE')}</BodyText>
            <SerifText style={styles.dateText}>{format(new Date(), 'MMMM d')}</SerifText>
          </View>
          <View style={styles.streakBadge}>
            <FontAwesome name="star" size={15} color={G.gold} />
            <RNAnimated.Text style={styles.streakText}>
              {streakAnim}
            </RNAnimated.Text>
            <BodyText style={styles.streakLabel}>streak</BodyText>
          </View>
        </Animated.View>

        {/* Verse of the Day */}
        <Animated.View style={verseAnim}>
          <GlassView style={styles.verseCardHome} animate={false}>
            <View style={styles.verseHeader}>
              <Animated.View style={[styles.verseDot, dotStyle]} />
              <BodyText style={styles.verseLabelText}>Verse of the Day</BodyText>
            </View>
            <SerifText style={styles.verseTextHome}>{verse.text}</SerifText>
            <BodyText style={styles.verseRefHome}>— {verse.ref}</BodyText>
          </GlassView>
        </Animated.View>

        {/* Progress Ring */}
        <Animated.View style={[styles.ringSection, ringAnim]}>
          <View style={styles.ringGlow} />
          <ProgressRing
            progress={totalProgress}
            radius={130}
            stroke={10}
            color={G.gold}
            trackColor="rgba(240, 165, 0, 0.08)"
          />
          <View style={styles.ringTextContainer}>
            <SerifText style={styles.percentageText}>{Math.round(totalProgress * 100)}%</SerifText>
            <BodyText style={styles.completeText}>Complete</BodyText>
            <BodyText style={styles.chaptersReadText}>
              {completedChapters.length} / {plan.totalChapters} chapters
            </BodyText>
          </View>
        </Animated.View>

      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  sparkle: {
    position: 'absolute',
    backgroundColor: '#F5C842',
  },

  // Welcome
  welcomeContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  crossH: { position: 'absolute', top: 80, width: 30, height: 1.5, backgroundColor: G.gold, opacity: 0.4 },
  crossV: { position: 'absolute', top: 73, width: 1.5, height: 16, backgroundColor: G.gold, opacity: 0.4 },
  appName: { fontSize: 38, color: G.gold, textAlign: 'center', letterSpacing: 1, marginBottom: 10 },
  tagline: { fontSize: 15, color: G.textMuted, textAlign: 'center', letterSpacing: 1, marginBottom: 36 },
  verseCard: { width: '100%', marginBottom: 32 },
  verseText: { fontSize: 18, color: G.text, fontStyle: 'italic', lineHeight: 30, textAlign: 'center', marginBottom: 12 },
  verseRef: { fontSize: 13, color: G.gold, textAlign: 'center', letterSpacing: 0.5 },
  startBtn: { width: '100%', shadowColor: G.gold, shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
  swipeHint: { marginTop: 20, fontSize: 12, color: G.textMuted, letterSpacing: 0.5 },

  // Active Home
  scrollContent: { padding: 24, paddingTop: 64, paddingBottom: 120 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  dateLabel: { fontSize: 12, color: G.gold, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 4 },
  dateText: { fontSize: 32, color: G.text },

  streakBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: G.goldDim, paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 30, gap: 6, borderWidth: 1, borderColor: G.goldBorder,
  },
  streakText: { fontSize: 18, color: G.gold, fontFamily: 'Georgia' },
  streakLabel: { fontSize: 11, color: G.textMuted },

  // Verse
  verseCardHome: { marginBottom: 28 },
  verseHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  verseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: G.gold },
  verseLabelText: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 1.5 },
  verseTextHome: { fontSize: 18, color: G.text, fontStyle: 'italic', lineHeight: 30, marginBottom: 10 },
  verseRefHome: { fontSize: 13, color: G.gold, letterSpacing: 0.5 },

  // Ring
  ringSection: { alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  ringGlow: {
    position: 'absolute', width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(232,146,74,0.06)',
    shadowColor: '#E8924A', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 80,
  },
  ringTextContainer: { position: 'absolute', alignItems: 'center' },
  percentageText: { fontSize: 54, color: G.text },
  completeText: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 2.5 },
  chaptersReadText: { fontSize: 12, color: G.textMuted, marginTop: 4 },
});

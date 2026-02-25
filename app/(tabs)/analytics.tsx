import React, { useEffect, useRef } from 'react';
import { StyleSheet, ScrollView, View, Animated as RNAnimated } from 'react-native';
import { useReadingStore } from '@/store/readingStore';
import { SerifText, BodyText } from '@/components/StyledText';
import { subDays, format } from 'date-fns';
import GradientBackground from '@/components/GradientBackground';
import GlassView from '@/components/GlassView';
import { FontAwesome } from '@expo/vector-icons';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    withSpring,
    Easing,
} from 'react-native-reanimated';

// ─── Constants ────────────────────────────────────────────────────────────────
const G = {
    gold: '#F0A500', goldLight: '#F5C842',
    goldDim: 'rgba(240,165,0,0.14)', goldBorder: 'rgba(240,165,0,0.2)',
    text: '#F8F0E3', textMuted: 'rgba(248,240,227,0.5)',
};

// ─── Animated number counter ──────────────────────────────────────────────────
function AnimatedNumber({ value, style, suffix = '' }: { value: number; style: any; suffix?: string }) {
    const anim = useRef(new RNAnimated.Value(0)).current;
    const [display, setDisplay] = React.useState('0');

    useEffect(() => {
        const id = anim.addListener(({ value: v }) => {
            setDisplay(Math.round(v).toString());
        });
        RNAnimated.timing(anim, {
            toValue: value,
            duration: 900,
            delay: 300,
            easing: (t) => 1 - Math.pow(1 - t, 3),
            useNativeDriver: false,
        }).start();
        return () => anim.removeListener(id);
    }, [value]);

    return <RNAnimated.Text style={style}>{display}{suffix}</RNAnimated.Text>;
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ icon, value, label, delay, suffix, isCenter }: {
    icon: string; value: number; label: string; delay: number; suffix?: string; isCenter?: boolean;
}) {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(28);
    useEffect(() => {
        opacity.value = withDelay(delay, withTiming(1, { duration: 550, easing: Easing.out(Easing.cubic) }));
        translateY.value = withDelay(delay, withTiming(0, { duration: 550, easing: Easing.out(Easing.cubic) }));
    }, []);
    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));
    return (
        <Animated.View style={[styles.bigStatCard, isCenter && styles.bigStatCardCenter, animStyle]}>
            <View style={styles.bigStatIconRow}>
                <FontAwesome name={icon as any} size={16} color={G.gold} />
            </View>
            <AnimatedNumber
                value={value}
                suffix={suffix}
                style={[styles.bigStatValue, { fontFamily: 'Georgia', color: G.text }]}
            />
            <BodyText style={styles.bigStatLabel}>{label}</BodyText>
        </Animated.View>
    );
}

// ─── Animated bar ─────────────────────────────────────────────────────────────
function AnimatedBar({ active, index }: { active: boolean; index: number }) {
    const height = useSharedValue(0);

    useEffect(() => {
        height.value = withDelay(
            index * 70 + 200,
            withTiming(active ? 100 : 12, { duration: 600, easing: Easing.out(Easing.cubic) })
        );
    }, [active]);

    const barStyle = useAnimatedStyle(() => ({
        height: `${height.value}%` as any,
        backgroundColor: active ? G.gold : 'rgba(240,165,0,0.15)',
    }));

    return (
        <View style={styles.barTrack}>
            <Animated.View style={[styles.bar, barStyle]} />
        </View>
    );
}

// ─── Fade+slide entrance ──────────────────────────────────────────────────────
function useFadeSlide(delay: number) {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(28);
    useEffect(() => {
        opacity.value = withDelay(delay, withTiming(1, { duration: 550, easing: Easing.out(Easing.cubic) }));
        translateY.value = withDelay(delay, withTiming(0, { duration: 550, easing: Easing.out(Easing.cubic) }));
    }, []);
    return useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));
}

// ─── Animated progress fill ───────────────────────────────────────────────────
function AnimatedProgressFill({ progress }: { progress: number }) {
    const width = useSharedValue(0);
    useEffect(() => {
        width.value = withDelay(400, withTiming(progress * 100, { duration: 1200, easing: Easing.out(Easing.cubic) }));
    }, [progress]);
    const style = useAnimatedStyle(() => ({
        width: `${width.value}%` as any,
    }));
    return <Animated.View style={[styles.progressBarFill, style]} />;
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function AnalyticsScreen() {
    const { streak, completedChapters, plan } = useReadingStore();

    const today = new Date();
    const graphData = Array.from({ length: 7 }).map((_, i) => {
        const date = subDays(today, 6 - i);
        const isActive = (6 - i) < streak;
        return { day: format(date, 'EEE'), active: isActive };
    });

    const progress = plan ? completedChapters.length / plan.totalChapters : 0;
    const pct = (progress * 100).toFixed(1);

    const headerAnim = useFadeSlide(0);
    const card2Anim = useFadeSlide(200);
    const card3Anim = useFadeSlide(300);
    const milestoneAnim = useFadeSlide(380);

    // Milestone spring bounce
    const milestoneScale = useSharedValue(0.88);
    useEffect(() => {
        milestoneScale.value = withDelay(400, withSpring(1, { damping: 12, stiffness: 120 }));
    }, []);
    const milestoneSpringStyle = useAnimatedStyle(() => ({
        transform: [{ scale: milestoneScale.value }],
    }));

    return (
        <GradientBackground style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Header */}
                <Animated.View style={headerAnim}>
                    <View style={styles.header}>
                        <BodyText style={styles.headerLabel}>Overview</BodyText>
                        <SerifText style={styles.title}>Your Progress</SerifText>
                    </View>
                </Animated.View>

                {/* Big Stat Cards */}
                <View style={styles.bigStatsRow}>
                    <StatCard icon="star" value={streak} label="Day Streak" delay={80} />
                    <StatCard icon="book" value={completedChapters.length} label="Chapters" delay={160} isCenter />
                    <StatCard icon="pie-chart" value={Number(pct)} label="Complete" delay={240} suffix="%" />
                </View>

                {/* Weekly Activity Graph */}
                <Animated.View style={card2Anim}>
                    <GlassView style={styles.card} animate={false}>
                        <BodyText style={styles.cardLabel}>WEEKLY ACTIVITY</BodyText>
                        <SerifText style={styles.cardTitle}>Last 7 Days</SerifText>
                        <View style={styles.graphContainer}>
                            {graphData.map((d, i) => (
                                <View key={i} style={styles.barWrapper}>
                                    <AnimatedBar active={d.active} index={i} />
                                    <BodyText style={[styles.dayLabel, d.active && { color: G.gold, opacity: 1 }]}>
                                        {d.day}
                                    </BodyText>
                                </View>
                            ))}
                        </View>
                    </GlassView>
                </Animated.View>

                {/* Bible Completion */}
                <Animated.View style={card3Anim}>
                    <GlassView style={styles.card} animate={false}>
                        <BodyText style={styles.cardLabel}>OVERALL PROGRESS</BodyText>
                        <View style={styles.completionHeader}>
                            <SerifText style={styles.cardTitle}>Bible Completion</SerifText>
                            <SerifText style={styles.completionPct}>{pct}%</SerifText>
                        </View>
                        <View style={styles.progressBarBg}>
                            <AnimatedProgressFill progress={progress} />
                        </View>
                        <BodyText style={styles.progressCaption}>
                            {`${completedChapters.length} of ${plan?.totalChapters ?? 1189} chapters read`}
                        </BodyText>
                    </GlassView>
                </Animated.View>

                {/* Milestone Banner */}
                <Animated.View style={[milestoneAnim, milestoneSpringStyle]}>
                    <View style={styles.milestoneBanner}>
                        <View style={styles.milestoneIconBox}>
                            <FontAwesome name="trophy" size={22} color="#080E1A" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <SerifText style={styles.milestoneTitle}>
                                {streak >= 30 ? 'Legendary Reader' : streak >= 7 ? 'Building Fire' : streak >= 3 ? 'Building Momentum' : 'Keep Going!'}
                            </SerifText>
                            <BodyText style={styles.milestoneText}>
                                {streak >= 7
                                    ? `${streak} days strong. You're unstoppable.`
                                    : streak >= 3
                                        ? `${streak} days in a row. Keep it up!`
                                        : 'Start a streak by reading today.'}
                            </BodyText>
                        </View>
                    </View>
                </Animated.View>

            </ScrollView>
        </GradientBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 24, paddingTop: 64, paddingBottom: 120 },

    header: { marginBottom: 28 },
    headerLabel: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 },
    title: { fontSize: 42, color: G.text },

    bigStatsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    bigStatCard: {
        flex: 1, alignItems: 'center', paddingVertical: 20,
        backgroundColor: 'rgba(15,29,53,0.8)',
        borderRadius: 20, borderWidth: 1, borderColor: 'rgba(240,165,0,0.15)',
    },
    bigStatCardCenter: {
        borderColor: G.gold,
        backgroundColor: 'rgba(240,165,0,0.08)',
    },
    bigStatIconRow: { marginBottom: 10 },
    bigStatValue: { fontSize: 28, marginBottom: 4 },
    bigStatLabel: { fontSize: 11, color: G.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },

    card: { marginBottom: 4 },
    cardLabel: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 6 },
    cardTitle: { fontSize: 22, color: G.text, marginBottom: 22 },
    completionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    completionPct: { fontSize: 28, color: G.gold },

    graphContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 110 },
    barWrapper: { alignItems: 'center', flex: 1 },
    barTrack: { width: 10, height: 80, borderRadius: 5, overflow: 'hidden', marginBottom: 10, backgroundColor: 'rgba(255,255,255,0.04)' },
    bar: { width: '100%', borderRadius: 5, position: 'absolute', bottom: 0 },
    dayLabel: { fontSize: 11, color: G.textMuted },

    progressBarBg: { height: 6, backgroundColor: 'rgba(240,165,0,0.1)', borderRadius: 3, overflow: 'hidden', marginBottom: 10 },
    progressBarFill: { height: '100%', borderRadius: 3, backgroundColor: G.gold },
    progressCaption: { fontSize: 13, color: G.textMuted },

    milestoneBanner: {
        flexDirection: 'row', alignItems: 'center', gap: 16,
        backgroundColor: G.goldDim, borderRadius: 20,
        padding: 20, borderWidth: 1, borderColor: G.goldBorder,
        marginTop: 8,
    },
    milestoneIconBox: {
        width: 48, height: 48, borderRadius: 24,
        backgroundColor: G.gold, alignItems: 'center', justifyContent: 'center',
    },
    milestoneTitle: { fontSize: 18, color: G.text, marginBottom: 4 },
    milestoneText: { fontSize: 13, color: G.textMuted, lineHeight: 20 },
});

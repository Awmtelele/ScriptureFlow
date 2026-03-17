import React, { useEffect, useRef } from 'react';
import { StyleSheet, ScrollView, View, Animated as RNAnimated } from 'react-native';
import { useReadingStore } from '@/store/readingStore';
import { SerifText, BodyText } from '@/components/StyledText';
import { subDays, format } from 'date-fns';
import GradientBackground from '@/components/GradientBackground';
import GlassView from '@/components/GlassView';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome } from '@expo/vector-icons';
import Animated, {
    useSharedValue, useAnimatedStyle, withTiming, withDelay, withSpring, Easing,
} from 'react-native-reanimated';

const G = {
    accent: '#cea763', accentLight: '#ecbf6f',
    accentDim: 'rgba(206,167,99,0.12)', accentBorder: 'rgba(206,167,99,0.28)',
    dark: '#6B5630', text: '#1f170a', textMuted: '#7A6940',
    surface: '#FFFDF7',
};

function AnimatedNumber({ value, style, suffix = '' }: { value: number; style: any; suffix?: string }) {
    const anim = useRef(new RNAnimated.Value(0)).current;
    const [display, setDisplay] = React.useState('0');
    useEffect(() => {
        const id = anim.addListener(({ value: v }) => setDisplay(Math.round(v).toString()));
        RNAnimated.timing(anim, { toValue: value, duration: 900, delay: 300, easing: (t) => 1 - Math.pow(1 - t, 3), useNativeDriver: false }).start();
        return () => anim.removeListener(id);
    }, [value]);
    return <RNAnimated.Text style={style}>{display}{suffix}</RNAnimated.Text>;
}

function StatCard({ icon, value, label, delay, suffix, isCenter }: {
    icon: string; value: number; label: string; delay: number; suffix?: string; isCenter?: boolean;
}) {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(28);
    const scaleVal = useSharedValue(0.88);
    useEffect(() => {
        opacity.value = withDelay(delay, withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }));
        scaleVal.value = withDelay(delay, withSpring(1, { damping: 14, stiffness: 160, mass: 0.8 }));
        translateY.value = withDelay(delay, withSpring(0, { damping: 16, stiffness: 140, mass: 0.8 }));
    }, []);
    const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: translateY.value }, { scale: scaleVal.value }] }));
    return (
        <Animated.View style={[styles.bigStatCard, isCenter && styles.bigStatCardCenter, animStyle]}>
            {/* Top-left highlight */}
            <View style={styles.statHighlightTop} />
            <View style={styles.statHighlightLeft} />
            <View style={styles.bigStatIconRow}>
                <View style={styles.statIconCircle}>
                    <FontAwesome name={icon as any} size={15} color={G.surface} />
                </View>
            </View>
            <AnimatedNumber value={value} suffix={suffix} style={[styles.bigStatValue, { fontFamily: 'Georgia', color: G.text }]} />
            <BodyText style={styles.bigStatLabel}>{label}</BodyText>
        </Animated.View>
    );
}

function AnimatedBar({ active, index }: { active: boolean; index: number }) {
    const height = useSharedValue(0);
    useEffect(() => {
        height.value = withDelay(index * 70 + 200, withTiming(active ? 100 : 12, { duration: 600, easing: Easing.out(Easing.cubic) }));
    }, [active]);
    const fillStyle = useAnimatedStyle(() => ({ height: `${height.value}%` as any, backgroundColor: active ? G.dark : G.accentLight }));
    return (
        <View style={styles.liquidBarContainer}>
            <LinearGradient
                colors={['#DCCFA8', '#EAE1CE', '#FFFFFF']} // Concave lighting map for track floor
                locations={[0, 0.2, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            <View style={styles.liquidTrackCasing} pointerEvents="none" />
            <Animated.View style={[styles.liquidBarFill, fillStyle]} />
        </View>
    );
}

function useBounceIn(delay: number) {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(28);
    const scaleVal = useSharedValue(0.88);
    useEffect(() => {
        opacity.value = withDelay(delay, withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }));
        scaleVal.value = withDelay(delay, withSpring(1, { damping: 14, stiffness: 160, mass: 0.8 }));
        translateY.value = withDelay(delay, withSpring(0, { damping: 16, stiffness: 140, mass: 0.8 }));
    }, []);
    return useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: translateY.value }, { scale: scaleVal.value }] }));
}

function AnimatedProgressFill({ progress }: { progress: number }) {
    const width = useSharedValue(0);
    useEffect(() => { width.value = withDelay(400, withTiming(progress * 100, { duration: 1200, easing: Easing.out(Easing.cubic) })); }, [progress]);
    const style = useAnimatedStyle(() => ({ width: `${width.value}%` as any }));
    return <Animated.View style={[styles.progressBarFill, style]} />;
}

function AnalyticsDashboard({ plan, streak, completedChapters }: { plan: any, streak: number, completedChapters: string[] }) {
    const today = new Date();
    const graphData = Array.from({ length: 7 }).map((_, i) => {
        const date = subDays(today, 6 - i);
        return { day: format(date, 'EEE'), active: (6 - i) < streak };
    });
    const progress = plan ? completedChapters.length / plan.totalChapters : 0;
    const pct = (progress * 100).toFixed(1);
    const headerAnim = useBounceIn(0);
    const card2Anim = useBounceIn(180);
    const card3Anim = useBounceIn(280);
    const milestoneAnim = useBounceIn(360);
    const milestoneScale = useSharedValue(0.88);
    useEffect(() => { milestoneScale.value = withDelay(400, withSpring(1, { damping: 12, stiffness: 120 })); }, []);
    const milestoneSpringStyle = useAnimatedStyle(() => ({ transform: [{ scale: milestoneScale.value }] }));

    return (
        <GradientBackground style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <Animated.View style={headerAnim}>
                    <View style={styles.header}>
                        <BodyText style={styles.headerLabel}>Overview</BodyText>
                        <SerifText style={styles.title}>Your Progress</SerifText>
                    </View>
                </Animated.View>

                <View style={styles.bigStatsRow}>
                    <StatCard icon="star" value={streak} label="Day Streak" delay={80} />
                    <StatCard icon="book" value={completedChapters.length} label="Chapters" delay={160} isCenter />
                    <StatCard icon="pie-chart" value={Number(pct)} label="Complete" delay={240} suffix="%" />
                </View>

                <Animated.View style={card2Anim}>
                    <GlassView style={styles.card} animate={false}>
                        <BodyText style={styles.cardLabel}>WEEKLY ACTIVITY</BodyText>
                        <SerifText style={styles.cardTitle}>Last 7 Days</SerifText>
                        <View style={styles.graphContainer}>
                            {graphData.map((d, i) => (
                                <View key={i} style={styles.barWrapper}>
                                    <AnimatedBar active={d.active} index={i} />
                                    <BodyText style={[styles.dayLabel, d.active && { color: G.dark, opacity: 1 }]}>{d.day}</BodyText>
                                </View>
                            ))}
                        </View>
                    </GlassView>
                </Animated.View>

                <Animated.View style={card3Anim}>
                    <GlassView style={styles.card} animate={false}>
                        <BodyText style={styles.cardLabel}>OVERALL PROGRESS</BodyText>
                        <View style={styles.completionHeader}>
                            <SerifText style={styles.cardTitle}>Bible Completion</SerifText>
                            <SerifText style={styles.completionPct}>{pct}%</SerifText>
                        </View>
                        {/* Recessed liquid fill track */}
                        <View style={styles.progressBarBg}>
                            <AnimatedProgressFill progress={progress} />
                        </View>
                        <BodyText style={styles.progressCaption}>{`${completedChapters.length} of ${plan.totalChapters} chapters read`}</BodyText>
                    </GlassView>
                </Animated.View>

                <Animated.View style={[milestoneAnim, milestoneSpringStyle]}>
                    <View style={styles.milestoneBanner}>
                        <View style={styles.milestoneHighlightTop} />
                        <View style={styles.milestoneIconBox}>
                            <FontAwesome name="trophy" size={22} color="#1f170a" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <SerifText style={styles.milestoneTitle}>
                                {streak >= 30 ? 'Legendary Reader' : streak >= 7 ? 'Building Fire' : streak >= 3 ? 'Building Momentum' : 'Keep Going!'}
                            </SerifText>
                            <BodyText style={styles.milestoneText}>
                                {streak >= 7 ? `${streak} days strong. You're unstoppable.` : streak >= 3 ? `${streak} days in a row. Keep it up!` : 'Start a streak by reading today.'}
                            </BodyText>
                        </View>
                    </View>
                </Animated.View>
            </ScrollView>
        </GradientBackground>
    );
}

export default function AnalyticsScreen() {
    const { streak, completedChapters, plan } = useReadingStore();
    
    if (!plan) {
        return (
            <GradientBackground style={styles.container}>
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
                    <FontAwesome name="bar-chart" size={48} color={G.accentDim} style={{ marginBottom: 24 }} />
                    <SerifText style={{ fontSize: 24, color: G.text, marginBottom: 8 }}>No Data Yet</SerifText>
                    <BodyText style={{ fontSize: 15, color: G.textMuted, textAlign: 'center' }}>
                        Create a reading plan on the Home tab to start tracking your progress.
                    </BodyText>
                </View>
            </GradientBackground>
        );
    }

    return <AnalyticsDashboard plan={plan} streak={streak} completedChapters={completedChapters} />;
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 24, paddingTop: 64, paddingBottom: 120 },
    header: { marginBottom: 28 },
    headerLabel: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 6 },
    title: { fontSize: 42, color: G.text },

    bigStatsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    bigStatCard: {
        flex: 1, alignItems: 'center', paddingVertical: 22,
        backgroundColor: G.surface, borderRadius: 24, overflow: 'hidden',
        shadowColor: '#4A3A1C', shadowOffset: { width: 5, height: 7 }, shadowOpacity: 0.22, shadowRadius: 16, elevation: 10,
    },
    bigStatCardCenter: { /* accent card — slightly different feel via icon */ },
    statHighlightTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 1.5, backgroundColor: 'rgba(255,255,255,0.80)', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    statHighlightLeft: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.40)', borderTopLeftRadius: 24, borderBottomLeftRadius: 24 },
    statIconCircle: {
        width: 30, height: 30, borderRadius: 15,
        backgroundColor: G.dark, alignItems: 'center', justifyContent: 'center',
        shadowColor: '#594727', shadowOffset: { width: 2, height: 3 }, shadowOpacity: 0.22, shadowRadius: 4, elevation: 4,
    },
    bigStatIconRow: { marginBottom: 10 },
    bigStatValue: { fontSize: 28, marginBottom: 4 },
    bigStatLabel: { fontSize: 11, color: G.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },

    card: { marginBottom: 4 },
    cardLabel: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 },
    cardTitle: { fontSize: 22, color: G.text, marginBottom: 22 },
    completionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    completionPct: { fontSize: 28, color: G.dark },

    graphContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 110 },
    barWrapper: { alignItems: 'center', flex: 1 },
    liquidBarContainer: {
        width: 10, height: 80, borderRadius: 5, overflow: 'hidden', marginBottom: 10,
        backgroundColor: '#EAE1CE', position: 'relative',
    },
    liquidTrackCasing: {
        ...StyleSheet.absoluteFillObject, borderRadius: 5,
        borderWidth: 1,
        borderTopColor: 'rgba(64,46,12,0.18)', borderLeftColor: 'rgba(64,46,12,0.14)',
        borderBottomColor: 'rgba(255,255,255,0.7)', borderRightColor: 'rgba(255,255,255,0.5)',
        zIndex: 2,
    },
    liquidBarFill: {
        width: '100%', borderRadius: 5, position: 'absolute', bottom: 0, zIndex: 1,
    },
    dayLabel: { fontSize: 11, color: G.textMuted },

    // Recessed liquid fill track
    progressBarBg: {
        height: 8, backgroundColor: '#EAE1CE', borderRadius: 4, overflow: 'hidden', marginBottom: 10,
        borderWidth: 1,
        borderTopColor: 'rgba(64,46,12,0.16)', borderLeftColor: 'rgba(64,46,12,0.12)',
        borderBottomColor: 'rgba(255,255,255,0.75)', borderRightColor: 'rgba(255,255,255,0.6)',
    },
    progressBarFill: {
        height: '100%', borderRadius: 4,
        backgroundColor: G.dark,
        // Fill has its own raised look inside the recessed track
        shadowColor: '#7A6330',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 0.15,
        shadowRadius: 2,
    },
    progressCaption: { fontSize: 13, color: G.textMuted },

    milestoneBanner: {
        flexDirection: 'row', alignItems: 'center', gap: 16,
        backgroundColor: G.surface, borderRadius: 24,
        padding: 20, marginTop: 8, overflow: 'hidden',
        shadowColor: '#4A3A1C', shadowOffset: { width: 5, height: 8 }, shadowOpacity: 0.22, shadowRadius: 18, elevation: 10,
    },
    milestoneHighlightTop: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
        backgroundColor: 'rgba(255,255,255,0.80)', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    },
    milestoneIconBox: {
        width: 48, height: 48, borderRadius: 24,
        backgroundColor: '#ecbf6f', alignItems: 'center', justifyContent: 'center',
        shadowColor: '#594727', shadowOffset: { width: 3, height: 4 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 5,
    },
    milestoneTitle: { fontSize: 18, color: G.text, marginBottom: 4 },
    milestoneText: { fontSize: 13, color: G.textMuted, lineHeight: 20 },
});

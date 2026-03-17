import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Pressable, Text } from 'react-native';
import { useReadingStore } from '@/store/readingStore';
import { BIBLE_BOOKS } from '@/constants/BibleBooks';
import GradientBackground from '@/components/GradientBackground';
import { SerifText, BodyText } from '@/components/StyledText';
import Badge from '@/components/Badge';
import { FontAwesome } from '@expo/vector-icons';
import Animated, {
    useSharedValue, useAnimatedStyle, withDelay, withSpring, withTiming, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const G = {
    accent: '#cea763', accentBorder: 'rgba(206,167,99,0.28)',
    accentDim: 'rgba(206,167,99,0.12)',
    dark: '#6B5630', text: '#1f170a', textMuted: '#7A6940',
    surface: '#FFFDF7', ot: '#6B5630', nt: '#cea763',
};

type Filter = 'all' | 'unlocked' | 'locked';

function useBounceIn(delay: number) {
    const scale = useSharedValue(0.85);
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(30);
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

export default function AchievementsScreen() {
    const { completedChapters } = useReadingStore();
    const [filter, setFilter] = useState<Filter>('all');

    const bookUnlocked = (bookId: string, chapters: number) =>
        Array.from({ length: chapters }, (_, i) => `${bookId}-${i + 1}`).every(id => completedChapters.includes(id));

    const otBooks = BIBLE_BOOKS.filter(b => b.testament === 'OT');
    const ntBooks = BIBLE_BOOKS.filter(b => b.testament === 'NT');
    const otDone = otBooks.filter(b => bookUnlocked(b.id, b.chapters)).length;
    const ntDone = ntBooks.filter(b => bookUnlocked(b.id, b.chapters)).length;
    const otUnlocked = otDone === otBooks.length;
    const ntUnlocked = ntDone === ntBooks.length;
    const totalUnlocked = BIBLE_BOOKS.filter(b => bookUnlocked(b.id, b.chapters)).length + (otUnlocked ? 1 : 0) + (ntUnlocked ? 1 : 0);

    const filterBook = (books: typeof BIBLE_BOOKS) =>
        books.filter(b => { const done = bookUnlocked(b.id, b.chapters); return filter === 'all' || (filter === 'unlocked' && done) || (filter === 'locked' && !done); });

    const filteredOT = filterBook(otBooks);
    const filteredNT = filterBook(ntBooks);

    const headerAnim = useBounceIn(0);
    const statsAnim = useBounceIn(80);
    const grandAnim = useBounceIn(160);
    const filtersAnim = useBounceIn(240);
    const gridAnim = useBounceIn(320);

    return (
        <GradientBackground style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

                {/* Header */}
                <Animated.View style={headerAnim}>
                    <View style={styles.header}>
                        <BodyText style={styles.headerLabel}>Your Achievements</BodyText>
                        <SerifText style={styles.headerTitle}>Badge Collection</SerifText>
                    </View>
                </Animated.View>

                {/* Stats summary bar */}
                <Animated.View style={[styles.statsBar, statsAnim]}>
                    <View style={styles.statItem}>
                        <SerifText style={styles.statNumber}>{totalUnlocked}</SerifText>
                        <BodyText style={styles.statDesc}>Earned</BodyText>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <SerifText style={styles.statNumber}>{BIBLE_BOOKS.length + 2 - totalUnlocked}</SerifText>
                        <BodyText style={styles.statDesc}>Remaining</BodyText>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <SerifText style={styles.statNumber}>{Math.round((totalUnlocked / (BIBLE_BOOKS.length + 2)) * 100)}%</SerifText>
                        <BodyText style={styles.statDesc}>Progress</BodyText>
                    </View>
                </Animated.View>

                {/* Overall progress bar */}
                <Animated.View style={statsAnim}>
                    <View style={styles.overallProgressBg}>
                        <View style={[styles.overallProgressFill, { width: `${Math.round((totalUnlocked / (BIBLE_BOOKS.length + 2)) * 100)}%` }]} />
                    </View>
                </Animated.View>

                {/* Grand Badges */}
                <Animated.View style={grandAnim}>
                    <BodyText style={styles.sectionLabel}>Grand Badges</BodyText>
                    <View style={styles.grandRow}>
                        <View style={{ flex: 1 }}>
                            <Badge variant="ot" name={"Old\nTestament"} subtitle={`${otDone} of ${otBooks.length} books complete`} unlocked={otUnlocked} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Badge variant="nt" name={"New\nTestament"} subtitle={`${ntDone} of ${ntBooks.length} books complete`} unlocked={ntUnlocked} />
                        </View>
                    </View>
                </Animated.View>

                {/* Filter pills */}
                <Animated.View style={filtersAnim}>
                    <BodyText style={[styles.sectionLabel, { marginTop: 28 }]}>Book Badges</BodyText>
                    <View style={styles.filterRow}>
                        {(['all', 'unlocked', 'locked'] as Filter[]).map(f => {
                            const label = f === 'all' ? `All (${BIBLE_BOOKS.length})` : f === 'unlocked' ? `Earned (${totalUnlocked - (otUnlocked ? 1 : 0) - (ntUnlocked ? 1 : 0)})` : `Locked (${BIBLE_BOOKS.length - totalUnlocked + (otUnlocked ? 1 : 0) + (ntUnlocked ? 1 : 0)})`;
                            return (
                                <Pressable key={f} onPress={() => setFilter(f)}
                                    style={[styles.filterPillInner, filter === f && styles.filterPillActive]}>
                                    {filter === f ? (
                                        <Text style={styles.filterTextActive}>{label}</Text>
                                    ) : (
                                        <Text style={styles.filterTextInactive}>{label}</Text>
                                    )}
                                </Pressable>
                            );
                        })}
                    </View>
                </Animated.View>

                {/* Badge grids */}
                <Animated.View style={gridAnim}>
                    {filteredOT.length > 0 && (
                        <>
                            <View style={styles.testamentRow}>
                                <View style={[styles.testamentDot, { backgroundColor: G.ot }]} />
                                <BodyText style={[styles.testamentLabel, { color: G.ot }]}>Old Testament</BodyText>
                                <BodyText style={styles.testamentCount}>{otDone}/{otBooks.length}</BodyText>
                            </View>
                            <View style={styles.badgeGrid}>
                                {filteredOT.map(book => <Badge key={book.id} variant="book" name={book.name} unlocked={bookUnlocked(book.id, book.chapters)} />)}
                            </View>
                        </>
                    )}
                    {filteredNT.length > 0 && (
                        <>
                            <View style={[styles.testamentRow, { marginTop: filteredOT.length > 0 ? 24 : 0 }]}>
                                <View style={[styles.testamentDot, { backgroundColor: G.nt }]} />
                                <BodyText style={[styles.testamentLabel, { color: G.nt }]}>New Testament</BodyText>
                                <BodyText style={styles.testamentCount}>{ntDone}/{ntBooks.length}</BodyText>
                            </View>
                            <View style={styles.badgeGrid}>
                                {filteredNT.map(book => <Badge key={book.id} variant="book" name={book.name} unlocked={bookUnlocked(book.id, book.chapters)} />)}
                            </View>
                        </>
                    )}
                    {filteredOT.length === 0 && filteredNT.length === 0 && (
                        <View style={styles.emptyState}>
                            <View style={styles.emptyIconCircle}>
                                <FontAwesome name="trophy" size={28} color={G.accent} />
                            </View>
                            <SerifText style={styles.emptyTitle}>{filter === 'unlocked' ? 'No Badges Yet' : 'All Complete!'}</SerifText>
                            <BodyText style={styles.emptyText}>{filter === 'unlocked' ? 'Start marking chapters as read\nto earn your first badge.' : 'You\'ve completed every book.\nIncredible achievement!'}</BodyText>
                        </View>
                    )}
                </Animated.View>

                {/* Motivational footer */}
                <View style={styles.footerCard}>
                    <View style={styles.footerHighlightTop} />
                    <FontAwesome name="bookmark" size={16} color={G.dark} style={{ marginBottom: 10 }} />
                    <BodyText style={styles.footerText}>
                        {totalUnlocked === 0 ? '"The journey of a thousand miles begins with a single step." — Start reading today!'
                            : totalUnlocked < 10 ? `You've earned ${totalUnlocked} badge${totalUnlocked > 1 ? 's' : ''}! Keep the momentum going.`
                            : `${totalUnlocked} badges earned — you're a dedicated reader!`}
                    </BodyText>
                </View>
            </ScrollView>
        </GradientBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { padding: 24, paddingTop: 64, paddingBottom: 120 },
    header: { marginBottom: 20 },
    headerLabel: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 6 },
    headerTitle: { fontSize: 42, color: G.text },

    // Stats summary bar
    statsBar: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
        backgroundColor: G.surface, borderRadius: 24, paddingVertical: 18, marginBottom: 16,
        shadowColor: '#4A3A1C', shadowOffset: { width: 5, height: 7 }, shadowOpacity: 0.22, shadowRadius: 16, elevation: 10,
        overflow: 'hidden',
    },
    statItem: { alignItems: 'center', flex: 1 },
    statNumber: { fontSize: 28, color: G.text, marginBottom: 2 },
    statDesc: { fontSize: 11, color: G.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
    statDivider: { width: 1.5, height: 32, backgroundColor: 'rgba(206,167,99,0.20)', borderRadius: 1 },

    // Overall progress bar (recessed cavity)
    overallProgressBg: {
        height: 8, borderRadius: 4, marginBottom: 28, overflow: 'hidden',
        backgroundColor: '#EAE1CE',
        borderWidth: 1,
        borderTopColor: 'rgba(64,46,12,0.18)',
        borderBottomColor: 'rgba(255,255,255,0.75)',
        borderLeftColor: 'rgba(64,46,12,0.14)',
        borderRightColor: 'rgba(255,255,255,0.65)',
    },
    overallProgressFill: {
        height: '100%', borderRadius: 4, backgroundColor: G.dark,
    },

    sectionLabel: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 10 },
    grandRow: { flexDirection: 'row', gap: 12, marginBottom: 4 },

    filterRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
    filterPillInner: {
        paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22,
        backgroundColor: '#FFFDF7', overflow: 'hidden',
        borderWidth: 1, borderColor: '#F0E8D4',
        shadowColor: '#4A3A1C', shadowOffset: { width: 2, height: 4 }, shadowOpacity: 0.18, shadowRadius: 8, elevation: 6,
    },
    filterPillActive: {
        backgroundColor: '#EAE1CE', borderColor: '#D4C8B1',
        shadowOpacity: 0, elevation: 0,
    },
    filterTextInactive: { fontFamily: 'Nunito_400Regular', fontSize: 12, color: '#7A6940' },
    filterTextActive: { fontFamily: 'Nunito_600SemiBold', fontSize: 12, color: '#1f170a' },

    testamentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
    testamentDot: { width: 8, height: 8, borderRadius: 4 },
    testamentLabel: { flex: 1, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
    testamentCount: { fontSize: 12, color: G.textMuted },
    badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },

    // Empty state
    emptyState: { alignItems: 'center', paddingVertical: 50 },
    emptyIconCircle: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: G.accentDim, alignItems: 'center', justifyContent: 'center',
        marginBottom: 16,
        shadowColor: '#4A3A1C', shadowOffset: { width: 3, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 4,
    },
    emptyTitle: { fontSize: 22, color: G.text, marginBottom: 8 },
    emptyText: { fontSize: 14, color: G.textMuted, textAlign: 'center', lineHeight: 22 },

    // Motivational footer
    footerCard: {
        marginTop: 32, alignItems: 'center', padding: 24, borderRadius: 24,
        backgroundColor: G.surface, overflow: 'hidden',
        shadowColor: '#4A3A1C', shadowOffset: { width: 4, height: 6 }, shadowOpacity: 0.18, shadowRadius: 14, elevation: 8,
    },
    footerHighlightTop: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        backgroundColor: 'rgba(255,255,255,0.85)', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    },
    footerText: { fontSize: 13, color: G.textMuted, textAlign: 'center', lineHeight: 21, fontStyle: 'italic' },
});

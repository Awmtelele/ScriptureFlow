import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Pressable } from 'react-native';
import { useReadingStore } from '@/store/readingStore';
import { BIBLE_BOOKS } from '@/constants/BibleBooks';
import GradientBackground from '@/components/GradientBackground';
import { SerifText, BodyText } from '@/components/StyledText';
import Badge from '@/components/Badge';
import { FontAwesome } from '@expo/vector-icons';

const G = {
    gold: '#E8924A', goldDim: 'rgba(232,146,74,0.12)', goldBorder: 'rgba(232,146,74,0.22)',
    text: '#F5EAD2', textMuted: 'rgba(245,234,210,0.52)',
    ot: '#A87BD4', nt: '#E8924A',  // amethyst for OT, copper for NT
};

type Filter = 'all' | 'unlocked' | 'locked';

export default function AchievementsScreen() {
    const { completedChapters } = useReadingStore();
    const [filter, setFilter] = useState<Filter>('all');

    const bookUnlocked = (bookId: string, chapters: number) =>
        Array.from({ length: chapters }, (_, i) => `${bookId}-${i + 1}`)
            .every(id => completedChapters.includes(id));

    const otBooks = BIBLE_BOOKS.filter(b => b.testament === 'OT');
    const ntBooks = BIBLE_BOOKS.filter(b => b.testament === 'NT');

    const otDone = otBooks.filter(b => bookUnlocked(b.id, b.chapters)).length;
    const ntDone = ntBooks.filter(b => bookUnlocked(b.id, b.chapters)).length;
    const otUnlocked = otDone === otBooks.length;
    const ntUnlocked = ntDone === ntBooks.length;

    const totalUnlocked =
        BIBLE_BOOKS.filter(b => bookUnlocked(b.id, b.chapters)).length
        + (otUnlocked ? 1 : 0)
        + (ntUnlocked ? 1 : 0);

    const filterBook = (books: typeof BIBLE_BOOKS) =>
        books.filter(b => {
            const done = bookUnlocked(b.id, b.chapters);
            return filter === 'all' || (filter === 'unlocked' && done) || (filter === 'locked' && !done);
        });

    const filteredOT = filterBook(otBooks);
    const filteredNT = filterBook(ntBooks);

    return (
        <GradientBackground style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

                {/* Header */}
                <View style={styles.header}>
                    <BodyText style={styles.headerLabel}>Your Achievements</BodyText>
                    <SerifText style={styles.headerTitle}>Badge Collection</SerifText>
                    <BodyText style={styles.headerSub}>
                        {`${totalUnlocked} badge${totalUnlocked !== 1 ? 's' : ''} earned · ${BIBLE_BOOKS.length + 2} total`}
                    </BodyText>
                </View>

                {/* Grand Badges */}
                <BodyText style={styles.sectionLabel}>Grand Badges</BodyText>
                <View style={styles.grandRow}>
                    <View style={{ flex: 1 }}>
                        <Badge
                            variant="ot"
                            name="Old Testament"
                            subtitle={`${otDone} of ${otBooks.length} books complete`}
                            unlocked={otUnlocked}
                        />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Badge
                            variant="nt"
                            name="New Testament"
                            subtitle={`${ntDone} of ${ntBooks.length} books complete`}
                            unlocked={ntUnlocked}
                        />
                    </View>
                </View>

                {/* Book Badges */}
                <BodyText style={[styles.sectionLabel, { marginTop: 28 }]}>Book Badges</BodyText>

                {/* Filter Pills */}
                <View style={styles.filterRow}>
                    {(['all', 'unlocked', 'locked'] as Filter[]).map(f => (
                        <Pressable
                            key={f}
                            onPress={() => setFilter(f)}
                            style={[styles.filterPill, filter === f && styles.filterPillActive]}
                        >
                            <BodyText style={[styles.filterText, filter === f && styles.filterTextActive]}>
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </BodyText>
                        </Pressable>
                    ))}
                </View>

                {/* OT Books */}
                {filteredOT.length > 0 && (
                    <>
                        <View style={styles.testamentRow}>
                            <View style={[styles.testamentDot, { backgroundColor: G.ot }]} />
                            <BodyText style={[styles.testamentLabel, { color: G.ot }]}>Old Testament</BodyText>
                            <BodyText style={styles.testamentCount}>{otDone}/{otBooks.length}</BodyText>
                        </View>
                        <View style={styles.badgeGrid}>
                            {filteredOT.map(book => (
                                <Badge
                                    key={book.id}
                                    variant="book"
                                    name={book.name}
                                    unlocked={bookUnlocked(book.id, book.chapters)}
                                />
                            ))}
                        </View>
                    </>
                )}

                {/* NT Books */}
                {filteredNT.length > 0 && (
                    <>
                        <View style={[styles.testamentRow, { marginTop: filteredOT.length > 0 ? 24 : 0 }]}>
                            <View style={[styles.testamentDot, { backgroundColor: G.nt }]} />
                            <BodyText style={[styles.testamentLabel, { color: G.nt }]}>New Testament</BodyText>
                            <BodyText style={styles.testamentCount}>{ntDone}/{ntBooks.length}</BodyText>
                        </View>
                        <View style={styles.badgeGrid}>
                            {filteredNT.map(book => (
                                <Badge
                                    key={book.id}
                                    variant="book"
                                    name={book.name}
                                    unlocked={bookUnlocked(book.id, book.chapters)}
                                />
                            ))}
                        </View>
                    </>
                )}

                {/* Empty state */}
                {filteredOT.length === 0 && filteredNT.length === 0 && (
                    <View style={styles.emptyState}>
                        <FontAwesome name="trophy" size={36} color={G.gold} style={{ opacity: 0.3, marginBottom: 12 }} />
                        <BodyText style={styles.emptyText}>
                            {filter === 'unlocked'
                                ? 'No badges earned yet.\nStart marking chapters as read!'
                                : 'All books completed!'}
                        </BodyText>
                    </View>
                )}

            </ScrollView>
        </GradientBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { padding: 24, paddingTop: 64, paddingBottom: 120 },

    header: { marginBottom: 28 },
    headerLabel: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 },
    headerTitle: { fontSize: 42, color: G.text, marginBottom: 6 },
    headerSub: { fontSize: 13, color: G.textMuted },

    sectionLabel: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 },

    grandRow: { flexDirection: 'row', gap: 12, marginBottom: 4 },

    filterRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
    filterPill: {
        paddingHorizontal: 16, paddingVertical: 7,
        borderRadius: 20, borderWidth: 1, borderColor: G.goldBorder,
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    filterPillActive: { backgroundColor: G.gold, borderColor: G.gold },
    filterText: { fontSize: 13, color: G.textMuted },
    filterTextActive: { color: '#100820', fontWeight: '700' },

    testamentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
    testamentDot: { width: 8, height: 8, borderRadius: 4 },
    testamentLabel: { flex: 1, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
    testamentCount: { fontSize: 12, color: G.textMuted },

    badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },

    emptyState: { alignItems: 'center', paddingVertical: 60 },
    emptyText: { fontSize: 14, color: G.textMuted, textAlign: 'center', lineHeight: 22 },
});

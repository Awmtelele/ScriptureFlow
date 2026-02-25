import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
    StyleSheet, ScrollView, Platform, Pressable,
    TouchableOpacity, View, FlatList, TextInput,
    LayoutAnimation, UIManager, Modal, KeyboardAvoidingView,
    TouchableWithoutFeedback, Keyboard,
} from 'react-native';
import { useReadingStore, PlanType } from '@/store/readingStore';
import Button from '@/components/Button';
import { BodyText, SerifText } from '@/components/StyledText';
import { FontAwesome } from '@expo/vector-icons';
import { addDays } from 'date-fns';
import GradientBackground from '@/components/GradientBackground';
import GlassView from '@/components/GlassView';
import { BIBLE_BOOKS, Book } from '@/constants/BibleBooks';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    withSequence,
    withSpring,
    Easing,
} from 'react-native-reanimated';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const G = {
    gold: '#E8924A', goldLight: '#F2B86A',
    goldDim: 'rgba(232,146,74,0.12)', goldBorder: 'rgba(232,146,74,0.22)',
    amethyst: '#A87BD4', amethystDim: 'rgba(168,123,212,0.15)',
    text: '#F5EAD2', textMuted: 'rgba(245,234,210,0.52)',
    surface: '#1A0B32', card: '#200D3C',
    inputBg: 'rgba(232,146,74,0.07)',
};

type Tab = 'reading' | 'browser';

// ─── Animated progress bar helper ──────────────────────────────────────────────
function AnimatedMiniBar({ progress, delay = 0 }: { progress: number; delay?: number }) {
    const width = useSharedValue(0);
    useEffect(() => {
        width.value = withDelay(delay, withTiming(progress, { duration: 900, easing: Easing.out(Easing.cubic) }));
    }, [progress]);
    const style = useAnimatedStyle(() => ({ width: `${width.value}%` as any }));
    return <Animated.View style={[styles.miniProgressFill, style]} />;
}

// ─── Animated chapter grid item ─────────────────────────────────────────────
function GridItem({
    id, num, isRead, hasNote, onPress, onLongPress,
}: {
    id: string; num: number; isRead: boolean; hasNote: boolean;
    onPress: () => void; onLongPress: () => void;
}) {
    const scale = useSharedValue(1);

    const handlePress = () => {
        scale.value = withSequence(
            withTiming(0.82, { duration: 90, easing: Easing.out(Easing.quad) }),
            withSpring(1.1, { damping: 8, stiffness: 300 }),
            withTiming(1, { duration: 120 }),
        );
        onPress();
    };

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View style={animStyle}>
            <Pressable
                onPress={handlePress}
                onLongPress={onLongPress}
                delayLongPress={400}
                style={[styles.gridItem, isRead && styles.gridItemRead]}
            >
                <BodyText style={[styles.gridText, isRead && styles.gridTextRead]}>{num}</BodyText>
                {isRead && (
                    <FontAwesome name="check" size={8} color="#080E1A" style={styles.gridCheck} />
                )}
                {hasNote && (
                    <View style={[styles.noteBadge, isRead && styles.noteBadgeRead]}>
                        <FontAwesome name="pencil" size={6} color={isRead ? '#080E1A' : G.gold} />
                    </View>
                )}
            </Pressable>
        </Animated.View>
    );
}

// ─── Tab cross-fade wrapper ──────────────────────────────────────────────────
function TabFade({ children, visible }: { children: React.ReactNode; visible: boolean }) {
    const opacity = useSharedValue(visible ? 1 : 0);

    useEffect(() => {
        opacity.value = withTiming(visible ? 1 : 0, { duration: 220, easing: Easing.inOut(Easing.quad) });
    }, [visible]);

    const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

    return (
        <Animated.View style={[{ flex: 1 }, style]}>
            {children}
        </Animated.View>
    );
}

// ─── Book row with press ripple ──────────────────────────────────────────────
function BookRow({ item, onPress, completedChapters }: { item: Book; onPress: () => void; completedChapters: string[] }) {
    const scale = useSharedValue(1);
    const readCount = Array.from({ length: item.chapters }, (_, i) => `${item.id}-${i + 1}`)
        .filter(id => completedChapters.includes(id)).length;
    const pct = Math.round((readCount / item.chapters) * 100);

    return (
        <Pressable
            onPressIn={() => { scale.value = withTiming(0.97, { duration: 80 }); }}
            onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
            onPress={onPress}
        >
            <Animated.View style={[styles.bookRow, useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))]}>
                <View style={styles.bookRowLeft}>
                    <SerifText style={styles.bookName}>{item.name}</SerifText>
                    <BodyText style={styles.bookMeta}>{item.chapters} chapters · {readCount} read</BodyText>
                    {readCount > 0 && (
                        <View style={styles.bookProgressBg}>
                            <AnimatedMiniBar progress={pct} />
                        </View>
                    )}
                </View>
                <FontAwesome name="chevron-right" size={11} color={G.gold} style={{ opacity: 0.6 }} />
            </Animated.View>
        </Pressable>
    );
}

export default function PlanScreen() {
    const { plan, createPlan, completedChapters, markChapterRead, chapterNotes, setChapterNote } = useReadingStore();
    const [selectedType, setSelectedType] = useState<PlanType>('1-Year');
    const [activeTab, setActiveTab] = useState<Tab>('reading');
    const [selectedBook, setSelectedBook] = useState<Book | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const [noteModalVisible, setNoteModalVisible] = useState(false);
    const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
    const [editingChapterLabel, setEditingChapterLabel] = useState('');
    const [noteText, setNoteText] = useState('');

    const openNoteModal = (chapterId: string, label: string) => {
        setEditingChapterId(chapterId);
        setEditingChapterLabel(label);
        setNoteText(chapterNotes[chapterId] ?? '');
        setNoteModalVisible(true);
    };
    const saveNote = () => {
        if (editingChapterId) setChapterNote(editingChapterId, noteText);
        setNoteModalVisible(false);
    };
    const deleteNote = () => {
        if (editingChapterId) setChapterNote(editingChapterId, '');
        setNoteText('');
        setNoteModalVisible(false);
    };
    const handleCreatePlan = () => {
        const targetDate = addDays(new Date(), selectedType === '90-Day' ? 90 : 365);
        createPlan(selectedType, targetDate);
    };

    // ── No Plan ──────────────────────────────────────────────────────────────
    if (!plan) {
        return (
            <GradientBackground style={styles.container}>
                <ScrollView contentContainerStyle={styles.creationScroll}>
                    <View style={styles.creationHeader}>
                        <SerifText style={styles.creationTitle}>Choose Your Path</SerifText>
                        <BodyText style={styles.creationSubtitle}>Select a reading pace that fits your life.</BodyText>
                    </View>

                    {([
                        { type: '1-Year' as PlanType, title: '1-Year Plan', desc: '~3 chapters per day', icon: 'calendar' as const },
                        { type: '90-Day' as PlanType, title: '90-Day Plan', desc: '~12 chapters per day', icon: 'bolt' as const },
                    ]).map(({ type, title, desc, icon }) => (
                        <Pressable key={type} onPress={() => setSelectedType(type)}>
                            <View style={[styles.optionCard, selectedType === type && styles.optionCardActive]}>
                                <View style={[styles.optionIconBox, selectedType === type && styles.optionIconBoxActive]}>
                                    <FontAwesome name={icon} size={20} color={selectedType === type ? '#080E1A' : G.gold} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <SerifText style={styles.optionTitle}>{title}</SerifText>
                                    <BodyText style={styles.optionDesc}>{desc}</BodyText>
                                </View>
                                {selectedType === type && (
                                    <View style={styles.checkCircle}>
                                        <FontAwesome name="check" size={12} color={G.gold} />
                                    </View>
                                )}
                            </View>
                        </Pressable>
                    ))}

                    <Button title="Create My Plan" onPress={handleCreatePlan} style={styles.createBtn} />
                </ScrollView>
            </GradientBackground>
        );
    }

    // ── Reading Tab ──────────────────────────────────────────────────────────
    const totalRead = completedChapters.length;
    const totalChapters = plan.totalChapters;

    const toggle = (chapterId: string) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        markChapterRead(chapterId);
    };

    const renderReading = () => (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.planHeader}>
                <View>
                    <BodyText style={styles.planLabel}>Your Progress</BodyText>
                    <SerifText style={styles.planTitle}>Reading Log</SerifText>
                </View>
                <View style={styles.progressPill}>
                    <BodyText style={styles.progressPillText}>{totalRead}/{totalChapters}</BodyText>
                </View>
            </View>

            <View style={styles.miniProgressBg}>
                <AnimatedMiniBar progress={(totalRead / totalChapters) * 100} />
            </View>
            <BodyText style={styles.progressHint}>
                Tap any chapter in the Browse tab to mark it as read.
            </BodyText>

            {(['OT', 'NT'] as const).map((testament, idx) => {
                const label = testament === 'OT' ? 'Old Testament' : 'New Testament';
                const books = BIBLE_BOOKS.filter(b => b.testament === testament);
                const testamentTotal = books.reduce((s, b) => s + b.chapters, 0);
                const testamentRead = books.reduce((s, b) => {
                    return s + Array.from({ length: b.chapters }, (_, i) => `${b.id}-${i + 1}`)
                        .filter(id => completedChapters.includes(id)).length;
                }, 0);
                const pct = Math.round((testamentRead / testamentTotal) * 100);

                return (
                    <GlassView key={testament} style={styles.testamentCard} delay={idx * 100}>
                        <View style={styles.testamentHeader}>
                            <SerifText style={styles.testamentTitle}>{label}</SerifText>
                            <BodyText style={styles.testamentCount}>{testamentRead}/{testamentTotal}</BodyText>
                        </View>
                        <View style={styles.miniProgressBg}>
                            <AnimatedMiniBar progress={pct} delay={idx * 120 + 200} />
                        </View>
                        <BodyText style={styles.testamentPct}>{pct}% complete</BodyText>
                    </GlassView>
                );
            })}

            {completedChapters.length > 0 && (
                <View style={{ marginTop: 8 }}>
                    <BodyText style={styles.sectionLabel}>Recently Marked</BodyText>
                    {[...completedChapters].reverse().slice(0, 8).map((id) => {
                        const [bookId, chNum] = id.split('-');
                        const book = BIBLE_BOOKS.find(b => b.id === bookId);
                        return (
                            <TouchableOpacity
                                key={id}
                                onPress={() => toggle(id)}
                                activeOpacity={0.7}
                                style={styles.recentRow}
                            >
                                <View style={styles.checkboxDone}>
                                    <FontAwesome name="check" size={10} color="#080E1A" />
                                </View>
                                <BodyText style={styles.recentText}>
                                    {book?.name ?? bookId} {chNum}
                                </BodyText>
                                <BodyText style={styles.tapToUnmark}>tap to unmark</BodyText>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            )}
        </ScrollView>
    );

    // ── Browse Tab ───────────────────────────────────────────────────────────
    const filteredBooks = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return BIBLE_BOOKS;
        return BIBLE_BOOKS.filter(b => b.name.toLowerCase().includes(q));
    }, [searchQuery]);

    const chapterSearch = searchQuery.trim();
    const filteredChapters = useMemo(() => {
        if (!selectedBook) return [];
        const nums = Array.from({ length: selectedBook.chapters }, (_, i) => i + 1);
        if (!chapterSearch) return nums;
        return nums.filter(n => String(n).startsWith(chapterSearch));
    }, [selectedBook, chapterSearch]);

    const renderBrowser = () => {
        const searchBar = (
            <View style={styles.searchRow}>
                <FontAwesome name="search" size={13} color={G.gold} style={{ opacity: 0.7 }} />
                <TextInput
                    style={styles.searchInput}
                    placeholder={selectedBook ? 'Search chapter number…' : 'Search book name…'}
                    placeholderTextColor={G.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    returnKeyType="search"
                    clearButtonMode="while-editing"
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <FontAwesome name="times-circle" size={14} color={G.textMuted} />
                    </TouchableOpacity>
                )}
            </View>
        );

        if (selectedBook) {
            return (
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <TouchableOpacity onPress={() => { setSelectedBook(null); setSearchQuery(''); }} style={styles.backBtn}>
                        <FontAwesome name="arrow-left" size={14} color={G.gold} />
                        <BodyText style={styles.backText}>All Books</BodyText>
                    </TouchableOpacity>
                    <SerifText style={styles.planTitle}>{selectedBook.name}</SerifText>
                    <BodyText style={styles.planLabel}>{selectedBook.chapters} chapters</BodyText>

                    {searchBar}

                    <View style={styles.chapterGrid}>
                        {filteredChapters.map((num) => {
                            const id = `${selectedBook.id}-${num}`;
                            const isRead = completedChapters.includes(id);
                            const hasNote = !!chapterNotes[id];
                            return (
                                <GridItem
                                    key={id}
                                    id={id}
                                    num={num}
                                    isRead={isRead}
                                    hasNote={hasNote}
                                    onPress={() => toggle(id)}
                                    onLongPress={() => openNoteModal(id, `${selectedBook.name} ${num}`)}
                                />
                            );
                        })}
                        {filteredChapters.length === 0 && (
                            <BodyText style={styles.noResults}>{`No chapters match "${searchQuery}"`}</BodyText>
                        )}
                    </View>
                </ScrollView>
            );
        }

        return (
            <View style={{ flex: 1 }}>
                <View style={styles.browserHeader}>
                    {searchBar}
                </View>
                <FlatList
                    data={filteredBooks}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.bookList}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <BodyText style={styles.noResults}>{`No books match "${searchQuery}"`}</BodyText>
                    }
                    renderItem={({ item }) => (
                        <BookRow
                            item={item}
                            completedChapters={completedChapters}
                            onPress={() => { setSelectedBook(item); setSearchQuery(''); }}
                        />
                    )}
                />
            </View>
        );
    };

    return (
        <GradientBackground style={styles.container}>
            {/* Tab Toggle */}
            <View style={styles.tabBar}>
                {([
                    { key: 'reading', label: 'My Reading' },
                    { key: 'browser', label: 'Browse' },
                ] as { key: Tab; label: string }[]).map(({ key, label }) => (
                    <Pressable
                        key={key}
                        onPress={() => { setActiveTab(key); setSearchQuery(''); setSelectedBook(null); }}
                        style={[styles.tab, activeTab === key && styles.activeTab]}
                    >
                        <BodyText style={[styles.tabText, activeTab === key && styles.activeTabText]}>
                            {label}
                        </BodyText>
                    </Pressable>
                ))}
            </View>

            {activeTab === 'reading'
                ? <TabFade visible={activeTab === 'reading'}>{renderReading()}</TabFade>
                : <TabFade visible={activeTab === 'browser'}>{renderBrowser()}</TabFade>
            }

            {/* Note Editor Modal */}
            <Modal
                visible={noteModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setNoteModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.modalOverlay}>
                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            style={styles.modalSheet}
                        >
                            <View style={styles.modalHandle} />
                            <View style={styles.modalHeader}>
                                <SerifText style={styles.modalTitle}>{editingChapterLabel}</SerifText>
                                <TouchableOpacity onPress={() => setNoteModalVisible(false)} style={styles.modalClose}>
                                    <FontAwesome name="times" size={16} color={G.textMuted} />
                                </TouchableOpacity>
                            </View>
                            <BodyText style={styles.modalSubtitle}>Chapter Notes</BodyText>
                            <TextInput
                                style={styles.noteTextArea}
                                multiline
                                placeholder="Write your thoughts, insights, reflections…"
                                placeholderTextColor={G.textMuted}
                                value={noteText}
                                onChangeText={setNoteText}
                                autoFocus
                                textAlignVertical="top"
                            />
                            <View style={styles.modalActions}>
                                {chapterNotes[editingChapterId ?? ''] && (
                                    <TouchableOpacity onPress={deleteNote} style={styles.deleteBtn}>
                                        <FontAwesome name="trash" size={14} color="#E05C5C" />
                                        <BodyText style={styles.deleteBtnText}>Delete</BodyText>
                                    </TouchableOpacity>
                                )}
                                <Button title="Save Note" onPress={saveNote} style={styles.saveBtn} />
                            </View>
                        </KeyboardAvoidingView>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </GradientBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 52 },

    // Creation
    creationScroll: { padding: 28, paddingBottom: 120 },
    creationHeader: { marginBottom: 32 },
    creationTitle: { fontSize: 40, color: G.text, marginBottom: 10 },
    creationSubtitle: { fontSize: 15, color: G.textMuted },
    optionCard: {
        flexDirection: 'row', alignItems: 'center', gap: 16,
        padding: 20, borderRadius: 20, marginBottom: 12,
        backgroundColor: 'rgba(15,29,53,0.8)',
        borderWidth: 1, borderColor: 'rgba(240,165,0,0.15)',
    },
    optionCardActive: { borderColor: G.gold, backgroundColor: 'rgba(240,165,0,0.08)' },
    optionIconBox: {
        width: 44, height: 44, borderRadius: 14,
        backgroundColor: G.goldDim, alignItems: 'center', justifyContent: 'center',
    },
    optionIconBoxActive: { backgroundColor: G.gold },
    optionTitle: { fontSize: 22, color: G.text, marginBottom: 4 },
    optionDesc: { fontSize: 13, color: G.textMuted },
    checkCircle: {
        width: 26, height: 26, borderRadius: 13,
        borderWidth: 1.5, borderColor: G.gold,
        alignItems: 'center', justifyContent: 'center',
    },
    createBtn: { marginTop: 16, shadowColor: G.gold, shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },

    // Tabs
    tabBar: {
        flexDirection: 'row', marginHorizontal: 24, marginBottom: 16,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderRadius: 28, padding: 4,
        borderWidth: 1, borderColor: 'rgba(240,165,0,0.15)',
    },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 24 },
    activeTab: { backgroundColor: G.gold },
    tabText: { color: G.textMuted, fontSize: 14 },
    activeTabText: { color: '#080E1A', fontWeight: '700' },

    // Shared
    scrollContent: { padding: 24, paddingBottom: 120 },
    planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
    planLabel: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 4 },
    planTitle: { fontSize: 34, color: G.text },
    progressPill: {
        backgroundColor: G.goldDim, paddingHorizontal: 14, paddingVertical: 6,
        borderRadius: 20, borderWidth: 1, borderColor: G.goldBorder,
    },
    progressPillText: { color: G.gold, fontSize: 13 },
    miniProgressBg: { height: 3, backgroundColor: 'rgba(240,165,0,0.1)', borderRadius: 2, overflow: 'hidden' },
    miniProgressFill: { height: '100%', backgroundColor: G.gold, borderRadius: 2 },
    progressHint: { fontSize: 12, color: G.textMuted, marginTop: 10, marginBottom: 20, lineHeight: 18 },

    // Testament cards
    testamentCard: { marginBottom: 4 },
    testamentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    testamentTitle: { fontSize: 20, color: G.text },
    testamentCount: { fontSize: 13, color: G.gold },
    testamentPct: { fontSize: 11, color: G.textMuted, marginTop: 6 },

    // Recent
    sectionLabel: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 2 },
    recentRow: {
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: 14, paddingHorizontal: 16,
        marginBottom: 6, borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1, borderColor: 'rgba(240,165,0,0.1)',
        gap: 12,
    },
    recentText: { flex: 1, fontSize: 15, color: G.text },
    tapToUnmark: { fontSize: 11, color: G.textMuted },
    checkboxDone: {
        width: 22, height: 22, borderRadius: 11,
        backgroundColor: G.gold, alignItems: 'center', justifyContent: 'center',
    },

    // Search
    searchRow: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: G.inputBg,
        borderWidth: 1, borderColor: G.goldBorder,
        borderRadius: 16, paddingHorizontal: 14,
        paddingVertical: 10, gap: 10,
        marginBottom: 20,
    },
    searchInput: { flex: 1, color: G.text, fontSize: 15 },

    // Browser
    browserHeader: { paddingHorizontal: 24, paddingTop: 4 },
    bookList: { paddingHorizontal: 24, paddingBottom: 120 },
    bookRow: {
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1, borderBottomColor: 'rgba(240,165,0,0.08)',
    },
    bookRowLeft: { flex: 1, marginRight: 12 },
    bookName: { fontSize: 18, color: G.text, marginBottom: 2 },
    bookMeta: { fontSize: 12, color: G.gold, opacity: 0.8, marginBottom: 6 },
    bookProgressBg: { height: 2, backgroundColor: 'rgba(240,165,0,0.1)', borderRadius: 1, overflow: 'hidden', marginTop: 2 },

    // Chapter grid
    backBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
    backText: { color: G.gold, fontSize: 15 },
    chapterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 40 },
    gridItem: {
        width: 52, height: 52, borderRadius: 26,
        borderWidth: 1, borderColor: 'rgba(240,165,0,0.18)',
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    gridItemRead: { backgroundColor: G.gold, borderColor: G.gold },
    gridText: { color: G.text, fontSize: 14 },
    gridTextRead: { color: '#080E1A', fontWeight: '700' },
    gridCheck: { position: 'absolute', bottom: 5 },
    noteBadge: {
        position: 'absolute', top: 3, right: 3,
        width: 14, height: 14, borderRadius: 7,
        backgroundColor: G.goldDim,
        borderWidth: 1, borderColor: G.goldBorder,
        alignItems: 'center', justifyContent: 'center',
    },
    noteBadgeRead: { backgroundColor: 'rgba(8,14,26,0.3)', borderColor: 'rgba(8,14,26,0.2)' },

    // Note modal
    modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
    modalSheet: {
        backgroundColor: '#0F1D35',
        borderTopLeftRadius: 28, borderTopRightRadius: 28,
        padding: 24, paddingBottom: 40,
        borderWidth: 1, borderColor: 'rgba(240,165,0,0.2)',
        borderBottomWidth: 0,
    },
    modalHandle: {
        width: 36, height: 4, borderRadius: 2,
        backgroundColor: 'rgba(240,165,0,0.3)',
        alignSelf: 'center', marginBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', marginBottom: 4,
    },
    modalTitle: { fontSize: 26, color: G.text },
    modalClose: { padding: 4 },
    modalSubtitle: { fontSize: 12, color: G.gold, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 16 },
    noteTextArea: {
        backgroundColor: 'rgba(240,165,0,0.06)',
        borderWidth: 1, borderColor: 'rgba(240,165,0,0.2)',
        borderRadius: 16, padding: 16,
        color: G.text, fontSize: 15, lineHeight: 24,
        minHeight: 160, maxHeight: 260,
        marginBottom: 20,
    },
    modalActions: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'flex-end', gap: 12,
    },
    deleteBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 16, paddingVertical: 10,
        borderRadius: 14, borderWidth: 1, borderColor: 'rgba(224,92,92,0.35)',
        backgroundColor: 'rgba(224,92,92,0.1)',
    },
    deleteBtnText: { color: '#E05C5C', fontSize: 14 },
    saveBtn: { flex: 1 },

    noResults: { color: G.textMuted, fontSize: 14, padding: 20, textAlign: 'center' },
});

import React, { useState, useMemo, useEffect } from 'react';
import {
    StyleSheet, ScrollView, Platform, Pressable,
    TouchableOpacity, View, FlatList, TextInput, Text,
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
import { LinearGradient } from 'expo-linear-gradient';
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
    accent: '#cea763', accentLight: '#ecbf6f',
    accentDim: 'rgba(206,167,99,0.12)', accentBorder: 'rgba(206,167,99,0.28)',
    dark: '#6B5630', darker: '#594727',
    text: '#1f170a', textMuted: '#7A6940',
    surface: '#FFFDF7', bg: '#FFF8E7',
    danger: '#C0392B',
};

function AnimatedMiniBar({ progress, delay = 0 }: { progress: number; delay?: number }) {
    const width = useSharedValue(0);
    useEffect(() => { width.value = withDelay(delay, withTiming(progress, { duration: 900, easing: Easing.out(Easing.cubic) })); }, [progress]);
    const style = useAnimatedStyle(() => ({ width: `${width.value}%` as any }));
    return <Animated.View style={[styles.miniProgressFill, style]} />;
}

function GridItem({ id, num, isRead, hasNote, onPress, onLongPress }: {
    id: string; num: number; isRead: boolean; hasNote: boolean; onPress: () => void; onLongPress: () => void;
}) {
    const scale = useSharedValue(1);
    const handlePress = () => {
        scale.value = withSequence(
            withTiming(0.82, { duration: 90, easing: Easing.out(Easing.quad) }),
            withSpring(1.08, { damping: 8, stiffness: 300 }),
            withTiming(1, { duration: 120 }),
        );
        onPress();
    };
    const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    return (
        <Animated.View style={animStyle}>
            <Pressable onPress={handlePress} onLongPress={onLongPress} delayLongPress={400}
                style={[styles.gridItem, isRead && styles.gridItemRead]}>
                {isRead ? (
                    <Text key="read" style={styles.gridTextRead}>{num}</Text>
                ) : (
                    <Text key="unread" style={styles.gridText}>{num}</Text>
                )}
                {isRead && <FontAwesome name="check" size={8} color="#1f170a" style={styles.gridCheck} />}
                {hasNote && (
                    <View style={[styles.noteBadge, isRead && styles.noteBadgeRead]}>
                        <FontAwesome name="pencil" size={6} color={isRead ? '#1f170a' : G.dark} />
                    </View>
                )}
            </Pressable>
        </Animated.View>
    );
}

function TabFade({ children, visible }: { children: React.ReactNode; visible: boolean }) {
    const opacity = useSharedValue(visible ? 1 : 0);
    useEffect(() => { opacity.value = withTiming(visible ? 1 : 0, { duration: 220, easing: Easing.inOut(Easing.quad) }); }, [visible]);
    const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
    return <Animated.View style={[{ flex: 1 }, style]}>{children}</Animated.View>;
}

function BookRow({ item, onPress, completedChapters }: { item: Book; onPress: () => void; completedChapters: string[] }) {
    const scale = useSharedValue(1);
    const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    const readCount = Array.from({ length: item.chapters }, (_, i) => `${item.id}-${i + 1}`)
        .filter(id => completedChapters.includes(id)).length;
    const pct = Math.round((readCount / item.chapters) * 100);
    return (
        <Pressable
            onPressIn={() => { scale.value = withTiming(0.97, { duration: 80 }); }}
            onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
            onPress={onPress}
        >
            <Animated.View style={[styles.bookRow, scaleStyle]}>
                <View style={styles.bookRowLeft}>
                    <SerifText style={styles.bookName}>{item.name}</SerifText>
                    <BodyText style={styles.bookMeta}>{item.chapters} chapters · {readCount} read</BodyText>
                    {readCount > 0 && (
                        <View style={styles.bookProgressBg}>
                            <AnimatedMiniBar progress={pct} />
                        </View>
                    )}
                </View>
                <FontAwesome name="chevron-right" size={11} color={G.dark} style={{ opacity: 0.5 }} />
            </Animated.View>
        </Pressable>
    );
}

function PlanCreationForm() {
    const { createPlan } = useReadingStore();
    const [selectedType, setSelectedType] = useState<PlanType>('1-Year');
    
    const handleCreatePlan = () => {
        const targetDate = addDays(new Date(), selectedType === '90-Day' ? 90 : 365);
        createPlan(selectedType, targetDate);
    };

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
                ]).map(({ type, title, desc, icon }) => {
                    const isSelected = selectedType === type;
                    return (
                        <Pressable key={type} onPress={() => setSelectedType(type)}>
                            <View style={[
                                styles.optionCard,
                                isSelected ? styles.optionCardPressed : styles.optionCardFloating,
                            ]}>
                                {/* Unselected convex casing volume */}
                                {!isSelected && (
                                    <LinearGradient
                                        colors={['#FFFFFF', '#FDF8EC', '#F4E8CF']} locations={[0, 0.6, 1]}
                                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill}
                                        pointerEvents="none"
                                    />
                                )}
                                {/* Selected concave recessed volume */}
                                {isSelected && (
                                    <LinearGradient
                                        colors={['#E8DFCC', '#F0E8D4', '#FFFFFF']} locations={[0, 0.5, 1]}
                                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill}
                                        pointerEvents="none"
                                    />
                                )}

                                {/* Highlight edges for floating cards */}
                                {!isSelected && <View style={styles.optionHighlightTop} />}
                                {!isSelected && <View style={styles.optionHighlightLeft} />}
                                {/* Inset edges for pressed card */}
                                {isSelected && <View style={styles.optionInsetTop} />}
                                {isSelected && <View style={styles.optionInsetLeft} />}
                                {isSelected && <View style={styles.optionInsetHighlightBottom} />}

                                <View style={[styles.optionIconBox, isSelected && styles.optionIconBoxActive]}>
                                    <FontAwesome name={icon} size={20} color={isSelected ? '#1f170a' : G.dark} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <SerifText style={styles.optionTitle}>{title}</SerifText>
                                    <BodyText style={styles.optionDesc}>{desc}</BodyText>
                                </View>
                                {isSelected && (
                                    <View style={styles.checkCircle}>
                                        <FontAwesome name="check" size={12} color={G.dark} />
                                    </View>
                                )}
                            </View>
                        </Pressable>
                    );
                })}
                <Button title="Create My Plan" onPress={handleCreatePlan} style={styles.createBtn} />
            </ScrollView>
        </GradientBackground>
    );
}

function ActivePlanView({ plan }: { plan: any }) {
    const { createPlan, completedChapters, markChapterRead, chapterNotes, setChapterNote } = useReadingStore();
    const [selectedType, setSelectedType] = useState<PlanType>('1-Year');
    const [activeTab, setActiveTab] = useState<'reading' | 'browser'>('reading');
    const [selectedBook, setSelectedBook] = useState<Book | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [noteModalVisible, setNoteModalVisible] = useState(false);
    const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
    const [editingChapterLabel, setEditingChapterLabel] = useState('');
    const [noteText, setNoteText] = useState('');

    const openNoteModal = (chapterId: string, label: string) => {
        setEditingChapterId(chapterId); setEditingChapterLabel(label);
        setNoteText(chapterNotes[chapterId] ?? ''); setNoteModalVisible(true);
    };
    const saveNote = () => { if (editingChapterId) setChapterNote(editingChapterId, noteText); setNoteModalVisible(false); };
    const deleteNote = () => { if (editingChapterId) setChapterNote(editingChapterId, ''); setNoteText(''); setNoteModalVisible(false); };




    const totalRead = completedChapters.length;
    const totalChapters = plan.totalChapters;
    const toggle = (chapterId: string) => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); markChapterRead(chapterId); };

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
            <BodyText style={styles.progressHint}>Tap any chapter in the Browse tab to mark it as read.</BodyText>

            {(['OT', 'NT'] as const).map((testament, idx) => {
                const label = testament === 'OT' ? 'Old Testament' : 'New Testament';
                const books = BIBLE_BOOKS.filter(b => b.testament === testament);
                const testamentTotal = books.reduce((s, b) => s + b.chapters, 0);
                const testamentRead = books.reduce((s, b) =>
                    s + Array.from({ length: b.chapters }, (_, i) => `${b.id}-${i + 1}`).filter(id => completedChapters.includes(id)).length, 0);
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
                            <TouchableOpacity key={id} onPress={() => toggle(id)} activeOpacity={0.7} style={styles.recentRow}>
                                <View style={styles.checkboxDone}><FontAwesome name="check" size={10} color="#1f170a" /></View>
                                <BodyText style={styles.recentText}>{book?.name ?? bookId} {chNum}</BodyText>
                                <BodyText style={styles.tapToUnmark}>tap to unmark</BodyText>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            )}
        </ScrollView>
    );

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
                <FontAwesome name="search" size={13} color={G.dark} style={{ opacity: 0.6 }} />
                <TextInput style={styles.searchInput} placeholder={selectedBook ? 'Search chapter number…' : 'Search book name…'}
                    placeholderTextColor={G.textMuted} value={searchQuery} onChangeText={setSearchQuery}
                    returnKeyType="search" clearButtonMode="while-editing" />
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
                        <FontAwesome name="arrow-left" size={14} color={G.dark} />
                        <BodyText style={styles.backText}>All Books</BodyText>
                    </TouchableOpacity>
                    <SerifText style={styles.planTitle}>{selectedBook.name}</SerifText>
                    <BodyText style={styles.planLabel}>{selectedBook.chapters} chapters</BodyText>
                    {searchBar}
                    <View style={styles.chapterGrid}>
                        {filteredChapters.map((num) => {
                            const id = `${selectedBook.id}-${num}`;
                            return <GridItem key={id} id={id} num={num} isRead={completedChapters.includes(id)}
                                hasNote={!!chapterNotes[id]} onPress={() => toggle(id)}
                                onLongPress={() => openNoteModal(id, `${selectedBook.name} ${num}`)} />;
                        })}
                        {filteredChapters.length === 0 && <BodyText style={styles.noResults}>{`No chapters match "${searchQuery}"`}</BodyText>}
                    </View>
                </ScrollView>
            );
        }
        return (
            <View style={{ flex: 1 }}>
                <View style={styles.browserHeader}>{searchBar}</View>
                <FlatList data={filteredBooks} keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.bookList} showsVerticalScrollIndicator={false}
                    ListEmptyComponent={<BodyText style={styles.noResults}>{`No books match "${searchQuery}"`}</BodyText>}
                    renderItem={({ item }) => <BookRow item={item} completedChapters={completedChapters}
                        onPress={() => { setSelectedBook(item); setSearchQuery(''); }} />} />
            </View>
        );
    };

    return (
        <GradientBackground style={styles.container}>
            {/* Neumorphic tab switcher */}
            <View style={styles.tabBar}>
                {([
                    { key: 'reading' as const, label: 'My Reading' },
                    { key: 'browser' as const, label: 'Browse' },
                ]).map(({ key, label }) => (
                    <Pressable key={key}
                        onPress={() => { setActiveTab(key); setSearchQuery(''); setSelectedBook(null); }}
                        style={[styles.tab, activeTab === key ? styles.activeTab : styles.inactiveTab]}>
                        {activeTab === key ? (
                            <Text style={styles.tabTextActive}>{label}</Text>
                        ) : (
                            <Text style={styles.tabTextInactive}>{label}</Text>
                        )}
                    </Pressable>
                ))}
            </View>
            {activeTab === 'reading'
                ? <TabFade visible={activeTab === 'reading'}>{renderReading()}</TabFade>
                : <TabFade visible={activeTab === 'browser'}>{renderBrowser()}</TabFade>}

            <Modal visible={noteModalVisible} transparent animationType="slide" onRequestClose={() => setNoteModalVisible(false)}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.modalOverlay}>
                        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalSheet}>
                            <View style={styles.modalHandle} />
                            <View style={styles.modalHeader}>
                                <SerifText style={styles.modalTitle}>{editingChapterLabel}</SerifText>
                                <TouchableOpacity onPress={() => setNoteModalVisible(false)} style={styles.modalClose}>
                                    <FontAwesome name="times" size={16} color={G.textMuted} />
                                </TouchableOpacity>
                            </View>
                            <BodyText style={styles.modalSubtitle}>Chapter Notes</BodyText>
                            <TextInput style={styles.noteTextArea} multiline placeholder="Write your thoughts, insights, reflections…"
                                placeholderTextColor={G.textMuted} value={noteText} onChangeText={setNoteText} autoFocus textAlignVertical="top" />
                            <View style={styles.modalActions}>
                                {chapterNotes[editingChapterId ?? ''] && (
                                    <TouchableOpacity onPress={deleteNote} style={styles.deleteBtn}>
                                        <FontAwesome name="trash" size={14} color={G.danger} />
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

export default function PlanScreen() {
    const { plan } = useReadingStore();
    return plan ? <ActivePlanView plan={plan} /> : <PlanCreationForm />;
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 52 },

    // ─── Plan creation ───────────────────────────────
    creationScroll: { padding: 28, paddingBottom: 120 },
    creationHeader: { marginBottom: 36 },
    creationTitle: { fontSize: 42, color: G.text, marginBottom: 10 },
    creationSubtitle: { fontSize: 15, color: G.textMuted },

    // Plan option card — floating (unselected) vs pressed (selected)
    optionCard: {
        flexDirection: 'row', alignItems: 'center', gap: 16,
        padding: 22, borderRadius: 24, marginBottom: 14,
        overflow: 'hidden', position: 'relative',
    },
    // We remove the basic bg color because the LinearGradient covers it
    optionCardFloating: {
        backgroundColor: '#FFFDF7',
        shadowColor: '#4A3A1C', shadowOffset: { width: 5, height: 8 }, shadowOpacity: 0.22, shadowRadius: 18, elevation: 12,
    },
    optionCardPressed: {
        backgroundColor: '#F0E8D4',
        shadowOpacity: 0, elevation: 0,
    },
    optionHighlightTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: 'rgba(255,255,255,0.95)', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    optionHighlightLeft: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 2, backgroundColor: 'rgba(255,255,255,0.65)', borderTopLeftRadius: 24, borderBottomLeftRadius: 24 },
    optionInsetTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, backgroundColor: 'rgba(64,46,12,0.18)', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    optionInsetLeft: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 3, backgroundColor: 'rgba(64,46,12,0.12)', borderTopLeftRadius: 24, borderBottomLeftRadius: 24 },
    optionInsetHighlightBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, backgroundColor: 'rgba(255,255,255,0.75)', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },

    optionIconBox: {
        width: 46, height: 46, borderRadius: 23,
        backgroundColor: '#EAE1CE', alignItems: 'center', justifyContent: 'center',
        // Concave track casing
        borderWidth: 1.5,
        borderTopColor: 'rgba(64,46,12,0.15)',
        borderLeftColor: 'rgba(64,46,12,0.10)',
        borderRightColor: 'rgba(255,255,255,0.60)',
        borderBottomColor: 'rgba(255,255,255,0.80)',
    },
    optionIconBoxActive: {
        backgroundColor: '#ecbf6f', // Unchanged inner fill style for active
        borderTopColor: 'rgba(255,255,255,0.60)',
        borderLeftColor: 'rgba(255,255,255,0.30)',
        borderRightColor: 'rgba(64,46,12,0.18)',
        borderBottomColor: 'rgba(64,46,12,0.25)',
        shadowColor: '#2B1C04', shadowOffset: { width: 2, height: 3 }, shadowOpacity: 0.30, shadowRadius: 5, elevation: 6,
    },
    optionTitle: { fontSize: 22, color: G.text, marginBottom: 4 },
    optionDesc: { fontSize: 13, color: G.textMuted },
    checkCircle: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: G.dark, alignItems: 'center', justifyContent: 'center' },
    createBtn: { marginTop: 20 },

    // ─── Tabs ────────────────────────────────────────
    tabBar: {
        flexDirection: 'row', marginHorizontal: 24, marginBottom: 16,
        backgroundColor: G.surface, borderRadius: 28, padding: 4,
        shadowColor: '#4A3A1C', shadowOffset: { width: 5, height: 7 }, shadowOpacity: 0.20, shadowRadius: 16, elevation: 10,
    },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 24, overflow: 'hidden' },
    activeTab: { backgroundColor: '#F0E8D4', borderWidth: 1, borderColor: '#E0D4BB' },
    inactiveTab: { 
        backgroundColor: '#FFFDF7', borderWidth: 1, borderColor: '#F0E8D4',
        shadowColor: '#4A3A1C', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 4 
    },
    tabTextInactive: { fontFamily: 'Nunito_400Regular', fontSize: 14, color: '#7A6940' },
    tabTextActive: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, color: '#1f170a' },

    // ─── Content ─────────────────────────────────────
    scrollContent: { padding: 24, paddingBottom: 120 },
    planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
    planLabel: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 4 },
    planTitle: { fontSize: 34, color: G.text },
    progressPill: {
        backgroundColor: G.surface, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
        shadowColor: '#7A6330', shadowOffset: { width: 2, height: 3 }, shadowOpacity: 0.10, shadowRadius: 4, elevation: 3,
    },
    progressPillText: { color: G.dark, fontSize: 13 },
    // Mini Progress Bars (Recessed Track Channels)
    miniProgressBg: {
        height: 6, backgroundColor: '#EAE1CE', borderRadius: 3, overflow: 'hidden',
        borderWidth: 1, 
        borderTopColor: 'rgba(64,46,12,0.14)', borderLeftColor: 'rgba(64,46,12,0.10)', 
        borderBottomColor: 'rgba(255,255,255,0.7)', borderRightColor: 'rgba(255,255,255,0.5)',
    },
    miniProgressFill: { height: '100%', backgroundColor: G.dark, borderRadius: 3 },
    progressHint: { fontSize: 12, color: G.textMuted, marginTop: 10, marginBottom: 20, lineHeight: 18 },

    testamentCard: { marginBottom: 4 },
    testamentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    testamentTitle: { fontSize: 20, color: G.text },
    testamentCount: { fontSize: 13, color: G.dark },
    testamentPct: { fontSize: 11, color: G.textMuted, marginTop: 6 },

    sectionLabel: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12, marginLeft: 2 },
    recentRow: {
        flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16,
        marginBottom: 6, borderRadius: 18, backgroundColor: G.surface, gap: 12, overflow: 'hidden',
        shadowColor: '#4A3A1C', shadowOffset: { width: 4, height: 5 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 6,
    },
    recentText: { flex: 1, fontSize: 15, color: G.text },
    tapToUnmark: { fontSize: 11, color: G.textMuted },
    checkboxDone: {
        width: 22, height: 22, borderRadius: 11, backgroundColor: '#ecbf6f',
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#594727', shadowOffset: { width: 1, height: 2 }, shadowOpacity: 0.20, shadowRadius: 2, elevation: 2,
    },

    searchRow: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#EAE1CE',
        borderWidth: 1.5,
        borderTopColor: 'rgba(64,46,12,0.15)',
        borderLeftColor: 'rgba(64,46,12,0.10)',
        borderRightColor: 'rgba(255,255,255,0.65)',
        borderBottomColor: 'rgba(255,255,255,0.85)',
        borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, gap: 10, marginBottom: 20,
    },
    searchInput: { flex: 1, color: G.text, fontSize: 15 },

    browserHeader: { paddingHorizontal: 24, paddingTop: 4 },
    bookList: { paddingHorizontal: 24, paddingBottom: 120 },
    bookRow: {
        flexDirection: 'row', alignItems: 'center', paddingVertical: 16,
        borderBottomWidth: 1, borderBottomColor: 'rgba(206,167,99,0.10)',
    },
    bookRowLeft: { flex: 1, marginRight: 12 },
    bookName: { fontSize: 18, color: G.text, marginBottom: 2 },
    bookMeta: { fontSize: 12, color: G.dark, opacity: 0.8, marginBottom: 6 },
    bookProgressBg: { height: 2, backgroundColor: '#F0E8D4', borderRadius: 1, overflow: 'hidden', marginTop: 2 },

    backBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
    backText: { color: G.dark, fontSize: 15 },

    chapterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 40 },
    gridItem: {
        width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
        backgroundColor: G.surface,
        borderWidth: 1, borderColor: '#ebd7b5',
        // Strong neumorphic float
        shadowColor: '#4A3A1C', shadowOffset: { width: 3, height: 5 }, shadowOpacity: 0.20, shadowRadius: 10, elevation: 8,
    },
    gridItemRead: {
        // Pressed inset look
        backgroundColor: '#EAE1CE',
        borderColor: '#D4C8B1',
        shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0, elevation: 0,
    },
    gridText: { fontFamily: 'Nunito_400Regular', color: G.text, fontSize: 14 },
    gridTextRead: { fontFamily: 'Nunito_600SemiBold', color: '#1f170a', fontSize: 14 },
    gridCheck: { position: 'absolute', bottom: 5 },
    noteBadge: {
        position: 'absolute', top: 3, right: 3, width: 14, height: 14, borderRadius: 7,
        backgroundColor: G.accentDim, borderWidth: 1, borderColor: G.accentBorder,
        alignItems: 'center', justifyContent: 'center',
    },
    noteBadgeRead: { backgroundColor: 'rgba(31,23,10,0.12)', borderColor: 'rgba(31,23,10,0.08)' },

    modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(31,23,10,0.30)' },
    modalSheet: {
        backgroundColor: G.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28,
        padding: 24, paddingBottom: 40, borderBottomWidth: 0,
        shadowColor: '#594727', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 16,
    },
    modalHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: G.accentBorder, alignSelf: 'center', marginBottom: 20 },
    modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
    modalTitle: { fontSize: 26, color: G.text },
    modalClose: { padding: 4 },
    modalSubtitle: { fontSize: 12, color: G.dark, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16 },
    noteTextArea: {
        backgroundColor: '#F0E8D4', borderWidth: 1,
        borderTopColor: 'rgba(89,71,39,0.08)', borderLeftColor: 'rgba(89,71,39,0.05)',
        borderRightColor: 'rgba(255,253,240,0.55)', borderBottomColor: 'rgba(255,253,240,0.60)',
        borderRadius: 18, padding: 16, color: G.text, fontSize: 15, lineHeight: 24,
        minHeight: 160, maxHeight: 260, marginBottom: 20,
    },
    modalActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 12 },
    deleteBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10,
        borderRadius: 14, borderWidth: 1, borderColor: 'rgba(192,57,43,0.35)', backgroundColor: 'rgba(192,57,43,0.08)',
    },
    deleteBtnText: { color: G.danger, fontSize: 14 },
    saveBtn: { flex: 1 },
    noResults: { color: G.textMuted, fontSize: 14, padding: 20, textAlign: 'center' },
});

import React from 'react';
import { StyleSheet, Alert, ScrollView, View } from 'react-native';
import { useReadingStore } from '@/store/readingStore';
import Button from '@/components/Button';
import { SerifText, BodyText } from '@/components/StyledText';
import GradientBackground from '@/components/GradientBackground';
import GlassView from '@/components/GlassView';
import { FontAwesome } from '@expo/vector-icons';

const G = {
    accent: '#cea763', accentDim: 'rgba(206,167,99,0.12)', accentBorder: 'rgba(206,167,99,0.28)',
    dark: '#6B5630', text: '#1f170a', textMuted: '#7A6940',
    surface: '#FFFDF7', danger: '#C0392B',
};

export default function SettingsScreen() {
    const { resetProgress } = useReadingStore();
    const handleReset = () => {
        Alert.alert("Reset Progress", "This will delete all your reading history and plans. This cannot be undone.",
            [{ text: "Cancel", style: "cancel" }, { text: "Reset", style: "destructive", onPress: resetProgress }]);
    };
    return (
        <GradientBackground style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <BodyText style={styles.headerLabel}>Preferences</BodyText>
                    <SerifText style={styles.title}>Settings</SerifText>
                </View>

                <BodyText style={styles.sectionLabel}>DATA</BodyText>
                <GlassView style={styles.settingsCard}>
                    <View style={styles.settingRow}>
                        <View style={[styles.settingIconBox, { backgroundColor: 'rgba(192,57,43,0.10)' }]}>
                            <FontAwesome name="trash" size={15} color={G.danger} />
                        </View>
                        <View style={styles.settingInfo}>
                            <BodyText style={styles.settingTitle}>Reset Progress</BodyText>
                            <BodyText style={styles.settingDesc}>Clear all history and plans</BodyText>
                        </View>
                        <Button title="Reset" onPress={handleReset} variant="danger"
                            style={styles.resetBtn} />
                    </View>
                </GlassView>

                <BodyText style={styles.sectionLabel}>ABOUT</BodyText>
                <GlassView style={styles.aboutCard}>
                    <SerifText style={styles.appName}>ScriptureFlow</SerifText>
                    <View style={styles.goldDivider} />
                    <BodyText style={styles.version}>v1.3.0</BodyText>
                    <BodyText style={styles.aboutText}>
                        A premium Bible reading companion designed to help you build a consistent, meaningful reading habit.
                    </BodyText>
                    <View style={styles.badgeRow}>
                        {['1189 Chapters', '66 Books', '31,102 Verses'].map((b) => (
                            <View key={b} style={styles.badge}>
                                <BodyText style={styles.badgeText}>{b}</BodyText>
                            </View>
                        ))}
                    </View>
                </GlassView>

                <BodyText style={styles.developerText}>developed by Vanlalchhuanawma</BodyText>
            </ScrollView>
        </GradientBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 24, paddingTop: 64, paddingBottom: 120 },
    header: { marginBottom: 32 },
    headerLabel: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 6 },
    title: { fontSize: 42, color: G.text },
    sectionLabel: { fontSize: 11, color: G.dark, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 10, marginLeft: 4, marginTop: 8 },
    settingsCard: { marginBottom: 8 },
    settingRow: { flexDirection: 'row', alignItems: 'center' },
    settingIconBox: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
    settingInfo: { flex: 1 },
    settingTitle: { fontSize: 16, color: G.text, marginBottom: 2 },
    settingDesc: { fontSize: 13, color: G.textMuted },
    resetBtn: {
        marginLeft: 'auto',
    },
    aboutCard: { alignItems: 'center', gap: 8 },
    appName: { fontSize: 34, color: G.dark, letterSpacing: 2 },
    goldDivider: { width: 30, height: 1.5, backgroundColor: G.accent, opacity: 0.6, marginVertical: 4 },
    version: { fontSize: 12, color: G.textMuted, letterSpacing: 0.5 },
    aboutText: { fontSize: 14, color: G.textMuted, textAlign: 'center', lineHeight: 22, marginTop: 4 },
    badgeRow: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' },
    badge: {
        backgroundColor: G.accentDim, paddingHorizontal: 12, paddingVertical: 5,
        borderRadius: 20,
        // Soft float
        shadowColor: '#7A6330', shadowOffset: { width: 2, height: 3 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
    },
    badgeText: { fontSize: 12, color: G.dark },
    developerText: { textAlign: 'center', fontSize: 12, color: G.textMuted, marginTop: 32, letterSpacing: 0.5 },
});

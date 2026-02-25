import React from 'react';
import { StyleSheet, Alert, ScrollView, View } from 'react-native';
import { useReadingStore } from '@/store/readingStore';
import Button from '@/components/Button';
import { SerifText, BodyText } from '@/components/StyledText';
import GradientBackground from '@/components/GradientBackground';
import GlassView from '@/components/GlassView';
import { FontAwesome } from '@expo/vector-icons';

const G = {
    gold: '#E8924A', goldDim: 'rgba(232,146,74,0.12)', goldBorder: 'rgba(232,146,74,0.22)',
    amethyst: '#A87BD4',
    text: '#F5EAD2', textMuted: 'rgba(245,234,210,0.52)',
    danger: '#E05C5C',
};

export default function SettingsScreen() {
    const { resetProgress } = useReadingStore();

    const handleReset = () => {
        Alert.alert(
            "Reset Progress",
            "This will delete all your reading history and plans. This cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Reset", style: "destructive", onPress: resetProgress }
            ]
        );
    };

    return (
        <GradientBackground style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Header */}
                <View style={styles.header}>
                    <BodyText style={styles.headerLabel}>Preferences</BodyText>
                    <SerifText style={styles.title}>Settings</SerifText>
                </View>

                {/* Data */}
                <BodyText style={styles.sectionLabel}>DATA</BodyText>
                <GlassView style={styles.settingsCard}>
                    <View style={styles.settingRow}>
                        <View style={[styles.settingIconBox, { backgroundColor: 'rgba(224,92,92,0.15)' }]}>
                            <FontAwesome name="trash" size={15} color={G.danger} />
                        </View>
                        <View style={styles.settingInfo}>
                            <BodyText style={styles.settingTitle}>Reset Progress</BodyText>
                            <BodyText style={styles.settingDesc}>Clear all history and plans</BodyText>
                        </View>
                        <Button
                            title="Reset"
                            onPress={handleReset}
                            variant="primary"
                            style={styles.resetBtn}
                            textStyle={{ fontSize: 13, color: '#fff' }}
                        />
                    </View>
                </GlassView>

                {/* About */}
                <BodyText style={styles.sectionLabel}>ABOUT</BodyText>
                <GlassView style={styles.aboutCard}>
                    <SerifText style={styles.appName}>ScriptureFlow</SerifText>
                    <View style={styles.goldDivider} />
                    <BodyText style={styles.version}>v1.3.0 · Celestial Parchment Edition</BodyText>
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

            </ScrollView>
        </GradientBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 24, paddingTop: 64, paddingBottom: 120 },

    header: { marginBottom: 32 },
    headerLabel: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 },
    title: { fontSize: 42, color: G.text },

    sectionLabel: { fontSize: 11, color: G.gold, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, marginLeft: 4, marginTop: 8 },
    settingsCard: { marginBottom: 8 },
    settingRow: { flexDirection: 'row', alignItems: 'center' },
    settingIconBox: {
        width: 38, height: 38, borderRadius: 12,
        backgroundColor: G.goldDim, alignItems: 'center', justifyContent: 'center', marginRight: 14,
    },
    settingInfo: { flex: 1 },
    settingTitle: { fontSize: 16, color: G.text, marginBottom: 2 },
    settingDesc: { fontSize: 13, color: G.textMuted },
    resetBtn: {
        backgroundColor: 'rgba(224,92,92,0.18)',
        borderWidth: 1, borderColor: 'rgba(224,92,92,0.35)',
        paddingHorizontal: 16, paddingVertical: 6,
        height: 'auto' as any, borderRadius: 12,
    },

    aboutCard: { alignItems: 'center', gap: 8 },
    appName: { fontSize: 32, color: G.gold, letterSpacing: 2 },
    goldDivider: { width: 30, height: 1.5, backgroundColor: G.gold, opacity: 0.4, marginVertical: 4 },
    version: { fontSize: 12, color: G.textMuted, letterSpacing: 0.5 },
    aboutText: { fontSize: 14, color: G.textMuted, textAlign: 'center', lineHeight: 22, marginTop: 4 },
    badgeRow: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' },
    badge: {
        backgroundColor: G.goldDim, paddingHorizontal: 12, paddingVertical: 5,
        borderRadius: 20, borderWidth: 1, borderColor: G.goldBorder,
    },
    badgeText: { fontSize: 12, color: G.gold },
});

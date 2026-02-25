import React from 'react';
import { View, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { BodyText, SerifText } from './StyledText';

const G = {
    gold: '#E8924A', goldLight: '#F2B86A', goldDim: 'rgba(232,146,74,0.16)',
    goldBorder: 'rgba(232,146,74,0.32)', text: '#F5EAD2', textMuted: 'rgba(245,234,210,0.52)',
    navy: '#100820', navyMid: '#1A0B32', navyCard: '#200D3C',
    ot: '#A87BD4',   // amethyst for Old Testament
    nt: '#E8924A',   // copper for New Testament
};

export type BadgeVariant = 'book' | 'ot' | 'nt';

interface Props {
    variant: BadgeVariant;
    name: string;
    subtitle?: string;
    unlocked: boolean;
}

export default function Badge({ variant, name, subtitle, unlocked }: Props) {
    if (variant === 'book') {
        return (
            <View style={[styles.bookBadge, !unlocked && styles.lockedBg]}>
                <View style={[styles.hexRing, !unlocked && styles.hexRingLocked]}>
                    <View style={[styles.hexInner, !unlocked && styles.hexInnerLocked]}>
                        <FontAwesome
                            name={unlocked ? 'check' : 'lock'}
                            size={unlocked ? 22 : 16}
                            color={unlocked ? G.gold : G.textMuted}
                        />
                    </View>
                </View>
                <BodyText style={[styles.bookBadgeName, !unlocked && styles.lockedText]} numberOfLines={2}>
                    {name}
                </BodyText>
                {unlocked && <BodyText style={styles.bookBadgeUnlocked}>✓ Complete</BodyText>}
            </View>
        );
    }

    // Grand badge — OT or NT
    const accent = variant === 'ot' ? G.ot : G.nt;
    const accentDim = variant === 'ot' ? 'rgba(168,123,212,0.16)' : 'rgba(232,146,74,0.16)';
    const accentBorder = variant === 'ot' ? 'rgba(168,123,212,0.40)' : 'rgba(232,146,74,0.40)';
    const icon = variant === 'ot' ? 'tablet' : 'star';
    const label = variant === 'ot' ? 'Old Testament' : 'New Testament';
    const latin = variant === 'ot' ? 'Vetus Testamentum' : 'Novum Testamentum';

    return (
        <View style={[
            styles.grandBadge,
            { borderColor: unlocked ? accentBorder : G.goldBorder },
            !unlocked && styles.lockedBg,
        ]}>
            {/* Corner ornaments */}
            <View style={[styles.corner, styles.cornerTL, { borderColor: unlocked ? accent : G.textMuted }]} />
            <View style={[styles.corner, styles.cornerTR, { borderColor: unlocked ? accent : G.textMuted }]} />
            <View style={[styles.corner, styles.cornerBL, { borderColor: unlocked ? accent : G.textMuted }]} />
            <View style={[styles.corner, styles.cornerBR, { borderColor: unlocked ? accent : G.textMuted }]} />

            {unlocked && <View style={[styles.grandGlow, { backgroundColor: accentDim }]} />}

            {/* Icon ring */}
            <View style={[
                styles.grandIconRing,
                {
                    borderColor: unlocked ? accentBorder : 'rgba(255,255,255,0.08)',
                    backgroundColor: unlocked ? accentDim : 'rgba(255,255,255,0.03)'
                },
            ]}>
                <View style={[styles.grandIconInner, { backgroundColor: unlocked ? accent : G.navyMid }]}>
                    <FontAwesome
                        name={unlocked ? icon : 'lock'}
                        size={unlocked ? 32 : 22}
                        color={unlocked ? G.navy : G.textMuted}
                    />
                </View>
            </View>

            <View style={[styles.grandSep, { backgroundColor: unlocked ? accent : 'rgba(255,255,255,0.07)' }]} />

            <BodyText style={[styles.grandLatin, { color: unlocked ? accent : G.textMuted }]}>{latin}</BodyText>
            <SerifText style={[styles.grandName, { color: unlocked ? G.text : G.textMuted }]}>{label}</SerifText>

            {unlocked ? (
                <>
                    <BodyText style={[styles.grandCompleted, { color: accent }]}>— Completed —</BodyText>
                    {subtitle && <BodyText style={styles.grandSubtitle}>{subtitle}</BodyText>}
                </>
            ) : (
                <BodyText style={styles.grandLocked}>{subtitle ?? 'Keep reading to unlock'}</BodyText>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    bookBadge: {
        width: 86, alignItems: 'center', paddingTop: 14, paddingBottom: 10,
        paddingHorizontal: 4, borderRadius: 18,
        backgroundColor: G.navyCard,
        borderWidth: 1, borderColor: G.goldBorder,
    },
    lockedBg: { opacity: 0.45 },
    hexRing: {
        width: 50, height: 50, borderRadius: 25,
        borderWidth: 2, borderColor: G.gold,
        alignItems: 'center', justifyContent: 'center',
        marginBottom: 8, backgroundColor: G.goldDim,
    },
    hexRingLocked: { borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.03)' },
    hexInner: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: G.goldDim, alignItems: 'center', justifyContent: 'center',
    },
    hexInnerLocked: { backgroundColor: 'rgba(255,255,255,0.04)' },
    bookBadgeName: { fontSize: 11, color: G.text, textAlign: 'center', lineHeight: 15 },
    lockedText: { color: G.textMuted },
    bookBadgeUnlocked: { fontSize: 9, color: G.gold, marginTop: 4, letterSpacing: 0.5 },

    grandBadge: {
        marginHorizontal: 2, paddingVertical: 40, paddingHorizontal: 32,
        borderRadius: 28, borderWidth: 1.5,
        alignItems: 'center', backgroundColor: G.navyCard,
        overflow: 'hidden', position: 'relative',
    },
    grandGlow: {
        position: 'absolute', width: 260, height: 260, borderRadius: 130,
        top: -40, alignSelf: 'center',
    },
    corner: { position: 'absolute', width: 20, height: 20, borderWidth: 2 },
    cornerTL: { top: 16, left: 16, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 6 },
    cornerTR: { top: 16, right: 16, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 6 },
    cornerBL: { bottom: 16, left: 16, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 6 },
    cornerBR: { bottom: 16, right: 16, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 6 },

    grandIconRing: {
        width: 110, height: 110, borderRadius: 55, borderWidth: 2,
        alignItems: 'center', justifyContent: 'center', marginBottom: 24,
    },
    grandIconInner: {
        width: 80, height: 80, borderRadius: 40,
        alignItems: 'center', justifyContent: 'center',
    },
    grandSep: { width: 48, height: 2, borderRadius: 1, marginBottom: 16, opacity: 0.7 },
    grandLatin: { fontSize: 11, letterSpacing: 2.5, textTransform: 'uppercase', marginBottom: 8 },
    grandName: { fontSize: 34, color: G.text, marginBottom: 12, textAlign: 'center' },
    grandCompleted: { fontSize: 14, letterSpacing: 1.5, marginBottom: 10 },
    grandSubtitle: { fontSize: 12, color: G.textMuted, textAlign: 'center', lineHeight: 18 },
    grandLocked: { fontSize: 13, color: G.textMuted, textAlign: 'center' },
});

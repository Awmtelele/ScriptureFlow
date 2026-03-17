import React from 'react';
import { StyleSheet, View } from 'react-native';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { BodyText, SerifText } from './StyledText';
import { LinearGradient } from 'expo-linear-gradient';

const S = {
    accent: '#cea763', accentLight: '#ecbf6f',
    dark: '#6B5630', text: '#1f170a', textMuted: '#7A6940',
};

interface Props {
    variant: 'book' | 'ot' | 'nt';
    name: string;
    subtitle?: string;
    unlocked: boolean;
}

export default function Badge({ variant, name, subtitle, unlocked }: Props) {
    if (variant === 'book') {
        return (
            <View style={[{ position: 'relative' }, !unlocked && styles.lockedBadge]}>
                <View style={styles.bookBadge}>
                    {/* Convex face volume */}
                    <LinearGradient
                        colors={['#FFFFFF', '#FDF8EC', '#F4E8CF']}
                        locations={[0, 0.6, 1]}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                    />

                    {/* Physical edge gleams */}
                    <View style={[styles.highlightTop, { borderRadius: 18 }]} pointerEvents="none" />
                    <View style={[styles.darkBottom, { borderRadius: 18 }]} pointerEvents="none" />

                    {/* Inset Circular Seal (the book icon background) */}
                    <View style={styles.sealContainer}>
                        {unlocked ? (
                            <FontAwesome5 name="book" size={12} color={S.dark} />
                        ) : (
                            <FontAwesome name="lock" size={13} color={S.textMuted} />
                        )}
                    </View>

                    <BodyText style={[styles.bookText, !unlocked && styles.lockedText]} numberOfLines={2}>
                        {name}
                    </BodyText>
                </View>
            </View>
        );
    }

    // Grand Badge
    return (
        <View style={[{ position: 'relative', flex: 1 }, !unlocked && styles.lockedBadge]}>
            <View style={styles.grandBadge}>
                {/* Convex face volume */}
                <LinearGradient
                    colors={['#FFFFFF', '#FDF8EC', '#F4E8CF']}
                    locations={[0, 0.6, 1]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
                
                {/* Main physical edge gleams */}
                <View style={[styles.highlightTop, { borderRadius: 28 }]} pointerEvents="none" />
                <View style={[styles.darkBottom, { borderRadius: 28 }]} pointerEvents="none" />

                {/* Embossed Corners */}
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />

                <FontAwesome name="trophy" size={32} color={S.dark} style={{ marginBottom: 12, opacity: unlocked ? 1 : 0.8 }} />
                <SerifText style={[styles.grandName, !unlocked && styles.grandNameLocked]}>{name}</SerifText>
                {subtitle && <BodyText style={styles.grandSub}>{subtitle}</BodyText>}

                {unlocked && (
                    <View style={styles.sealAwarded}>
                        <FontAwesome name="star" size={12} color="#FFFDF7" />
                    </View>
                )}
                {!unlocked && <FontAwesome name="lock" size={14} color={S.textMuted} style={styles.grandLock} />}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    // ─── Standard Book Badge ───────────────────────
    bookBadge: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12,
        borderRadius: 18, gap: 10, backgroundColor: '#FFFDF7', overflow: 'hidden',
        borderWidth: 1, borderColor: '#ebd7b5',
        shadowColor: '#4A3A1C', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.14, shadowRadius: 8, elevation: 5,
    },

    // Physical Edge Bevels
    highlightTop: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
    },
    darkBottom: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        backgroundColor: 'rgba(64, 46, 12, 0.12)',
    },

    sealContainer: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: '#EAE1CE', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
        borderWidth: 1, borderColor: '#DMC2A5'
    },

    bookText: { fontSize: 13, color: S.dark, fontWeight: '600' },
    lockedText: { color: S.textMuted, fontWeight: '400' },
    lockedBadge: { opacity: 0.65 },

    // ─── Grand Badge (OT/NT) ───────────────────────
    grandBadge: {
        marginHorizontal: 2, paddingVertical: 40, paddingHorizontal: 32,
        borderRadius: 28, alignItems: 'center', backgroundColor: '#FFFDF7',
        overflow: 'hidden', position: 'relative',
        shadowColor: '#4A3A1C', shadowOffset: { width: 3, height: 6 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 8,
    },
    corner: { position: 'absolute', width: 20, height: 20, borderWidth: 2, borderColor: 'rgba(206,167,99,0.35)' },
    cornerTL: { top: 16, left: 16, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 6 },
    cornerTR: { top: 16, right: 16, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 6 },
    cornerBL: { bottom: 16, left: 16, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 6 },
    cornerBR: { bottom: 16, right: 16, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 6 },
    grandName: { fontSize: 20, color: S.text, textAlign: 'center', marginBottom: 4 },
    grandNameLocked: { color: S.dark },
    grandSub: { fontSize: 12, color: S.textMuted, textAlign: 'center' },
    sealAwarded: {
        position: 'absolute', top: 16, right: 16, width: 24, height: 24, borderRadius: 12,
        backgroundColor: S.accent, alignItems: 'center', justifyContent: 'center',
        shadowColor: '#4A3A1C', shadowOffset: { width: 1, height: 2 }, shadowOpacity: 0.20, shadowRadius: 3, elevation: 3,
    },
    grandLock: { position: 'absolute', top: 20, right: 20 },
});

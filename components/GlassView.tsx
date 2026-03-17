import React, { useEffect } from 'react';
import { StyleSheet, ViewStyle, View, StyleProp, Pressable } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    contentStyle?: StyleProp<ViewStyle>;
    animate?: boolean;
    delay?: number;
    /** Set true for a "pressed mechanically into surface" inset look */
    inset?: boolean;
    onPress?: () => void;
}

export default function GlassView({
    children, style, contentStyle, animate = true, delay = 0, inset = false, onPress,
}: Props) {
    const opacity = useSharedValue(animate ? 0 : 1);
    const translateY = useSharedValue(animate ? 18 : 0);
    const scale = useSharedValue(1);

    useEffect(() => {
        if (!animate) return;
        const timer = setTimeout(() => {
            opacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
            translateY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });
        }, delay);
        return () => clearTimeout(timer);
    }, []);

    const handlePressIn = () => { scale.value = withTiming(0.98, { duration: 150, easing: Easing.out(Easing.quad) }); };
    const handlePressOut = () => { scale.value = withSpring(1, { damping: 14, stiffness: 250 }); };

    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }, { scale: scale.value }],
    }));

    if (inset) {
        return (
            <Animated.View style={[styles.insetCard, style, animStyle]}>
                <Pressable
                    onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}
                    android_ripple={{ color: 'rgba(206, 167, 99, 0.25)', foreground: true }}
                    style={{ width: '100%' }}
                >
                    {/* Concave surface volume (darker top-left to lighter bottom-right) */}
                <LinearGradient
                    colors={['#F0EAD6', '#F8F4EA', '#FFFFFF']}
                    locations={[0, 0.5, 1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
                
                {/* Hard mechanical inset casing shadow */}
                <View style={styles.insetShadowTop} pointerEvents="none" />
                <View style={styles.insetShadowLeft} pointerEvents="none" />
                <View style={styles.insetHighlightBottom} pointerEvents="none" />
                
                <View style={[styles.content, contentStyle]}>{children}</View>
                </Pressable>
            </Animated.View>
        );
    }

    return (
        <Animated.View style={[styles.cardWrapper, style, animStyle]}>
            {/* Dual Shadow System */}
            {/* 1. Ambient Drop Shadow (large spread, soft) */}
            <View style={styles.ambientShadow} pointerEvents="none" />
            
            {/* 2. Tight Contact Shadow (directly underneath, sharp) */}
            <View style={styles.contactShadow} pointerEvents="none" />

            <View style={styles.cardInner}>
                <Pressable
                    style={{ width: '100%' }}
                    onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}
                    android_ripple={{ color: 'rgba(206, 167, 99, 0.25)', foreground: true }}
                >
                    {/* Convex surface volume (bright top-left to shaded bottom-right) */}
                    <LinearGradient
                        colors={['#FFFFFF', '#FDF8EC', '#F4E8CF']}
                        locations={[0, 0.6, 1]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                    />

                    {/* Specular edge lighting (simulates physical light catching top-left edge) */}
                    <View style={styles.specularHighlightTop} pointerEvents="none" />
                    <View style={styles.specularHighlightLeft} pointerEvents="none" />
                    {/* Ambient occlusion edge (simulates physical shadow wrapping bottom-right edge) */}
                    <View style={styles.ambientOcclusionBottom} pointerEvents="none" />
                    <View style={styles.ambientOcclusionRight} pointerEvents="none" />

                    <View style={[styles.content, contentStyle]}>{children}</View>
                </Pressable>
            </View>
        </Animated.View>
    );
}

const RADIUS = 24;

const styles = StyleSheet.create({
    cardWrapper: {
        marginVertical: 8,
    },
    
    // ─── Dual Shadow System ────────────────────────
    ambientShadow: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFDF7',
        borderRadius: RADIUS,
        shadowColor: '#4A3A1C',
        shadowOffset: { width: 5, height: 12 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
        elevation: 10,
    },
    contactShadow: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFDF7',
        borderRadius: RADIUS,
        shadowColor: '#2B1C04',
        shadowOffset: { width: 1, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3,
        elevation: 5,
    },

    cardInner: {
        borderRadius: RADIUS,
        overflow: 'hidden',
    },

    // ─── Floating Card Lighting Edges ──────────────
    specularHighlightTop: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderTopLeftRadius: RADIUS, borderTopRightRadius: RADIUS,
    },
    specularHighlightLeft: {
        position: 'absolute', top: 0, left: 0, bottom: 0, width: 1.5,
        backgroundColor: 'rgba(255, 255, 255, 0.75)',
        borderTopLeftRadius: RADIUS, borderBottomLeftRadius: RADIUS,
    },
    ambientOcclusionBottom: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2.5,
        backgroundColor: 'rgba(43, 28, 4, 0.12)',
        borderBottomLeftRadius: RADIUS, borderBottomRightRadius: RADIUS,
    },
    ambientOcclusionRight: {
        position: 'absolute', top: 0, right: 0, bottom: 0, width: 2,
        backgroundColor: 'rgba(43, 28, 4, 0.08)',
        borderTopRightRadius: RADIUS, borderBottomRightRadius: RADIUS,
    },

    content: {
        padding: 22,
    },

    // ─── Inset card ────────────────────────────────
    insetCard: {
        borderRadius: RADIUS,
        marginVertical: 8,
        overflow: 'hidden',
    },
    insetShadowTop: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 4,
        backgroundColor: 'rgba(43, 28, 4, 0.18)',
        borderTopLeftRadius: RADIUS, borderTopRightRadius: RADIUS,
    },
    insetShadowLeft: {
        position: 'absolute', top: 0, left: 0, bottom: 0, width: 4,
        backgroundColor: 'rgba(43, 28, 4, 0.14)',
        borderTopLeftRadius: RADIUS, borderBottomLeftRadius: RADIUS,
    },
    insetHighlightBottom: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        borderBottomLeftRadius: RADIUS, borderBottomRightRadius: RADIUS,
    },
    insetHighlightRight: {
        position: 'absolute', top: 0, right: 0, bottom: 0, width: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.65)',
        borderTopRightRadius: RADIUS, borderBottomRightRadius: RADIUS,
    },
});

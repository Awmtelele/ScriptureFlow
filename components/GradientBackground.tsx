import React, { useEffect } from 'react';
import { StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    Easing,
} from 'react-native-reanimated';

interface Props {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
}

export default function GradientBackground({ children, style }: Props) {
    const scaleTop = useSharedValue(1);
    const translateXTop = useSharedValue(0);
    const scaleBottom = useSharedValue(1);
    const translateXBottom = useSharedValue(0);

    useEffect(() => {
        // Top warm copper glow — breathe & drift
        scaleTop.value = withRepeat(
            withSequence(
                withTiming(1.14, { duration: 3800, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.90, { duration: 3800, easing: Easing.inOut(Easing.sin) }),
            ),
            -1, true
        );
        translateXTop.value = withRepeat(
            withSequence(
                withTiming(20, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
                withTiming(-20, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
            ),
            -1, true
        );
        // Bottom amethyst glow — offset phase
        scaleBottom.value = withRepeat(
            withSequence(
                withTiming(0.88, { duration: 4600, easing: Easing.inOut(Easing.sin) }),
                withTiming(1.18, { duration: 4600, easing: Easing.inOut(Easing.sin) }),
            ),
            -1, true
        );
        translateXBottom.value = withRepeat(
            withSequence(
                withTiming(-26, { duration: 5200, easing: Easing.inOut(Easing.sin) }),
                withTiming(26, { duration: 5200, easing: Easing.inOut(Easing.sin) }),
            ),
            -1, true
        );
    }, []);

    const topStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scaleTop.value }, { translateX: translateXTop.value }],
    }));
    const bottomStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scaleBottom.value }, { translateX: translateXBottom.value }],
    }));

    return (
        <LinearGradient
            // Byzantine Dusk: deep violet → dark mahogany → midnight sapphire
            colors={['#100820', '#1E0B10', '#0B1535']}
            style={[styles.container, style]}
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 1.0, y: 1.0 }}
        >
            {/* Warm copper glow — top center */}
            <Animated.View style={[styles.glowTop, topStyle]} pointerEvents="none" />
            {/* Amethyst glow — bottom right */}
            <Animated.View style={[styles.glowBottom, bottomStyle]} pointerEvents="none" />
            {/* Subtle mahogany warmth — mid left */}
            <Animated.View style={styles.glowMid} pointerEvents="none" />
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    glowTop: {
        position: 'absolute',
        top: -100,
        alignSelf: 'center',
        width: 380,
        height: 380,
        borderRadius: 190,
        backgroundColor: 'rgba(232, 146, 74, 0.07)',
        shadowColor: '#E8924A',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 120,
    },
    glowBottom: {
        position: 'absolute',
        bottom: 40,
        right: -80,
        width: 260,
        height: 260,
        borderRadius: 130,
        backgroundColor: 'rgba(168, 123, 212, 0.12)',
        shadowColor: '#A87BD4',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 100,
    },
    glowMid: {
        position: 'absolute',
        top: '35%',
        left: -60,
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: 'rgba(160, 50, 30, 0.08)',
        shadowColor: '#A0321E',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 80,
    },
});

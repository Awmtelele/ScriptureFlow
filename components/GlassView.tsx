import React, { useEffect } from 'react';
import { StyleSheet, ViewStyle, Platform, View, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    Easing,
} from 'react-native-reanimated';

interface Props {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    intensity?: number;
    animate?: boolean;
    delay?: number;
}

export default function GlassView({ children, style, intensity = 20, animate = true, delay = 0 }: Props) {
    const opacity = useSharedValue(animate ? 0 : 1);
    const translateY = useSharedValue(animate ? 18 : 0);

    useEffect(() => {
        if (!animate) return;
        const timer = setTimeout(() => {
            opacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
            translateY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });
        }, delay);
        return () => clearTimeout(timer);
    }, []);

    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    if (Platform.OS === 'android') {
        return (
            <Animated.View style={[styles.androidContainer, style, animStyle]}>
                {children}
            </Animated.View>
        );
    }

    return (
        <Animated.View style={[{ borderRadius: 22, marginVertical: 8 }, style, animStyle]}>
            <BlurView intensity={45} tint="dark" style={styles.blurContainer}>
                <View style={styles.content}>
                    {children}
                </View>
            </BlurView>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    blurContainer: {
        borderRadius: 22,
        overflow: 'hidden',
        shadowColor: '#A87BD4',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 12,
    },
    content: {
        padding: 22,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: 'rgba(232, 146, 74, 0.20)',
        backgroundColor: 'rgba(16, 6, 32, 0.72)',
    },
    androidContainer: {
        backgroundColor: 'rgba(22, 9, 44, 0.97)',
        padding: 22,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: 'rgba(232, 146, 74, 0.20)',
        marginVertical: 8,
        elevation: 10,
    }
});

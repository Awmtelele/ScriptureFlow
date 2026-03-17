import React from 'react';
import { StyleSheet, Pressable, ViewStyle, StyleProp, View, ActivityIndicator } from 'react-native';
import { BodyText } from '@/components/StyledText';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
    title: string;
    onPress: () => void;
    style?: StyleProp<ViewStyle>;
    variant?: 'primary' | 'secondary' | 'danger';
    loading?: boolean;
    disabled?: boolean;
}

export default function Button({ title, onPress, style, variant = 'primary', loading = false, disabled = false }: Props) {
    const scale = useSharedValue(1);
    const pressedDepth = useSharedValue(0);

    const handlePressIn = () => {
        scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
        pressedDepth.value = withTiming(1, { duration: 80 });
    };
    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 12, stiffness: 200 });
        pressedDepth.value = withTiming(0, { duration: 150 });
    };

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    // Fade the outer glow and convex gradient out, fade the concave gradient and inner shadow in
    const unpressedStyle = useAnimatedStyle(() => ({ opacity: 1 - pressedDepth.value }));
    const pressedStyle = useAnimatedStyle(() => ({ opacity: pressedDepth.value }));

    // Mechanical contact shadow — shrinks a tiny bit on press
    const contactShadowStyle = useAnimatedStyle(() => ({
        opacity: 1 - (pressedDepth.value * 0.5),
        transform: [{ scale: 1 - (pressedDepth.value * 0.04) }, { translateY: pressedDepth.value * 2 }],
    }));

    return (
        <View style={style}>
            <Animated.View style={[animStyle, { borderRadius: 20 }]}>
                {/* 1. Global Ambient Shadow */}
                <Animated.View style={[{ ...StyleSheet.absoluteFillObject }, unpressedStyle]} pointerEvents="none">
                    <View style={styles.ambientShadow} />
                </Animated.View>

                {/* 2. Tight Contact Shadow (directly underneath) */}
                <Animated.View style={[{ ...StyleSheet.absoluteFillObject }, contactShadowStyle]} pointerEvents="none">
                    <View style={styles.contactShadow} />
                </Animated.View>

                <Pressable
                    onPress={onPress}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    disabled={disabled || loading}
                    style={styles.buttonInner}
                >
                    {/* --- UNPRESSED STATE (Convex Volume) --- */}
                    <Animated.View style={[StyleSheet.absoluteFill, unpressedStyle]} pointerEvents="none">
                        <LinearGradient
                            colors={['#EBC176', '#E2B25A', '#CC9933']}
                            locations={[0, 0.4, 1]}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            style={StyleSheet.absoluteFill}
                        />
                        {/* Top specular glossy lip */}
                        <View style={styles.specularTop} />
                        <View style={styles.ambientBottom} />
                    </Animated.View>

                    {/* --- PRESSED STATE (Concave Volume) --- */}
                    <Animated.View style={[StyleSheet.absoluteFill, pressedStyle]} pointerEvents="none">
                        <LinearGradient
                            colors={['#B88A2E', '#D19E3A', '#EBC176']} // reversed, darker at top
                            locations={[0, 0.3, 1]}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            style={StyleSheet.absoluteFill}
                        />
                        {/* Deep mechanical casing shadow */}
                        <View style={styles.depressedShadowTop} />
                        <View style={styles.depressedShadowLeft} />
                        <View style={styles.depressedHighlightBottom} />
                    </Animated.View>

                    {/* Content */}
                    <View style={{ opacity: (disabled || loading) ? 0.6 : 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                        {loading && <ActivityIndicator color="#594727" style={{ marginRight: 8 }} size="small" />}
                        <BodyText style={styles.text}>{title}</BodyText>
                    </View>
                </Pressable>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    buttonInner: {
        paddingVertical: 16,
        paddingHorizontal: 24,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
        overflow: 'hidden',
    },
    
    // Shadows
    ambientShadow: {
        flex: 1, borderRadius: 20, backgroundColor: '#ecbf6f',
        shadowColor: '#4A3A1C', shadowOffset: { width: 5, height: 7 }, shadowOpacity: 0.30, shadowRadius: 12, elevation: 12,
    },
    contactShadow: {
        flex: 1, borderRadius: 20, backgroundColor: '#ecbf6f',
        shadowColor: '#2B1C04', shadowOffset: { width: 1, height: 2 }, shadowOpacity: 0.35, shadowRadius: 3, elevation: 6,
    },

    // Unpressed Edges (Convex)
    specularTop: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
        backgroundColor: 'rgba(255, 255, 255, 0.65)', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    },
    ambientBottom: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        backgroundColor: 'rgba(64, 46, 12, 0.25)', borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
    },

    // Pressed Edges (Concave / Deep Casing)
    depressedShadowTop: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 4,
        backgroundColor: 'rgba(64, 46, 12, 0.35)', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    },
    depressedShadowLeft: {
        position: 'absolute', top: 0, left: 0, bottom: 0, width: 3,
        backgroundColor: 'rgba(64, 46, 12, 0.25)', borderTopLeftRadius: 20, borderBottomLeftRadius: 20,
    },
    depressedHighlightBottom: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
    },

    text: {
        color: '#342610',
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
});

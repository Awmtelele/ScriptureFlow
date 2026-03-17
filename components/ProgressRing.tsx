import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import Animated, {
    useAnimatedProps,
    useSharedValue,
    withTiming,
    withDelay,
    Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
    progress: number;
    size?: number;
    strokeWidth?: number;
    children?: React.ReactNode;
}

export default function ProgressRing({ progress, size = 260, strokeWidth = 14, children }: Props) {
    const center = size / 2;
    // The animated fill arc sits inside the recessed track
    const radius = (size - strokeWidth) / 2 - 16;
    const circumference = 2 * Math.PI * radius;
    const outerRadius = size / 2 - 2;
    const outerCircumference = 2 * Math.PI * outerRadius;

    const fillAnim = useSharedValue(0);

    useEffect(() => {
        fillAnim.value = withDelay(400, withTiming(progress, {
            duration: 1200,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        }));
    }, [progress]);

    const animatedProps = useAnimatedProps(() => ({
        strokeDashoffset: circumference - fillAnim.value * circumference,
    }));

    // Bezel is the outer casing ring
    const bezelSize = size;
    const bezelRadius = bezelSize / 2;

    // Inner platform is the raised center piece the text sits on
    const innerSize = size - strokeWidth * 2 - 38;
    const innerRadius = innerSize / 2;

    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            
            {/* 1. Outer Bezel Shadow Group */}
            <View style={[styles.ambientShadow, { width: bezelSize, height: bezelSize, borderRadius: bezelRadius }]} pointerEvents="none" />
            <View style={[styles.contactShadow, { width: bezelSize, height: bezelSize, borderRadius: bezelRadius }]} pointerEvents="none" />

            {/* 2. Outer Bezel Body (Physical Dial Housing) */}
            <View style={[styles.outerBezel, { width: bezelSize, height: bezelSize, borderRadius: bezelRadius }]}>
                {/* Sloped bezel housing volume gradient */}
                <LinearGradient
                    colors={['#FFFFFF', '#FDF8EC', '#F4E8CF']}
                    locations={[0, 0.5, 1]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
                <View style={[styles.ringHighlightTop, { borderRadius: bezelRadius }]} />
                <View style={[styles.ringHighlightLeft, { borderRadius: bezelRadius }]} />
                <View style={[styles.ringDarkBottom, { borderRadius: bezelRadius }]} />
            </View>

            {/* 3. Recessed Track + SVG Fill Arc */}
            <View style={[styles.recessedTrack, { width: size - 20, height: size - 20, borderRadius: (size - 20) / 2 }]}>
                <Svg width={size} height={size} style={{ position: 'absolute', top: -10, left: -10, transform: [{ rotate: '-90deg' }] }}>
                    <Defs>
                        <SvgLinearGradient id="fillGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <Stop offset="0%" stopColor="#ecbf6f" />
                            <Stop offset="50%" stopColor="#cea763" />
                            <Stop offset="100%" stopColor="#836a3e" />
                        </SvgLinearGradient>
                    </Defs>
                    {/* The track floor */}
                    <Circle cx={center} cy={center} r={radius} stroke="#F0E8D4" strokeWidth={strokeWidth} fill="transparent" />
                    
                    {/* The animated fill */}
                    <AnimatedCircle
                        cx={center} cy={center} r={radius}
                        stroke="url(#fillGradient)" strokeWidth={strokeWidth}
                        fill="transparent"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        animatedProps={animatedProps}
                    />
                </Svg>
                {/* Deep casing shadow for recessed track */}
                <View style={[styles.recessedShadowInnerTop, { borderRadius: (size - 20) / 2 }]} />
            </View>

            {/* 4. Raised Inner Platform */}
            <View style={[styles.innerPlatform, { width: innerSize, height: innerSize, borderRadius: innerRadius }]}>
                {/* Convex face volume */}
                <LinearGradient
                    colors={['#FFFFFF', '#FDF8EC', '#F4E8CF']}
                    locations={[0, 0.5, 1]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
                <View style={[styles.ringHighlightTop, { borderRadius: innerRadius }]} />
                <View style={[styles.ringDarkBottom, { borderRadius: innerRadius }]} />
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    {children}
                </View>
            </View>

            {/* 5. Interactive Ripple Overlay */}
            <Pressable
                style={[StyleSheet.absoluteFill, { borderRadius: center, overflow: 'hidden' }]}
                android_ripple={{ color: 'rgba(206, 167, 99, 0.35)', foreground: true }}
                onPress={() => {}}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    // Shadows
    ambientShadow: {
        position: 'absolute', backgroundColor: '#FFFDF7',
        shadowColor: '#4A3A1C', shadowOffset: { width: 6, height: 12 }, shadowOpacity: 0.20, shadowRadius: 20, elevation: 12,
    },
    contactShadow: {
        position: 'absolute', backgroundColor: '#FFFDF7',
        shadowColor: '#2B1C04', shadowOffset: { width: 1, height: 3 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 6,
    },

    outerBezel: {
        position: 'absolute', overflow: 'hidden',
    },
    recessedTrack: {
        position: 'absolute', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#EAE1CE', // darker recessed floor
    },
    recessedShadowInnerTop: {
        ...StyleSheet.absoluteFillObject, borderWidth: 4,
        borderTopColor: 'rgba(64, 46, 12, 0.20)', borderLeftColor: 'rgba(64, 46, 12, 0.15)',
        borderRightColor: 'transparent', borderBottomColor: 'rgba(255, 255, 255, 0.4)',
    },
    innerPlatform: {
        position: 'absolute', alignItems: 'center', justifyContent: 'center',
        shadowColor: '#4A3A1C', shadowOffset: { width: 4, height: 6 }, shadowOpacity: 0.18, shadowRadius: 10, elevation: 6,
        overflow: 'hidden',
    },

    // Material Edges
    ringHighlightTop: {
        ...StyleSheet.absoluteFillObject, borderWidth: 2,
        borderTopColor: 'rgba(255, 255, 255, 0.95)', borderLeftColor: 'rgba(255, 255, 255, 0.7)',
        borderRightColor: 'transparent', borderBottomColor: 'transparent',
    },
    ringHighlightLeft: {
        ...StyleSheet.absoluteFillObject, borderWidth: 1.5,
        borderLeftColor: 'rgba(255, 255, 255, 0.6)', borderTopColor: 'transparent',
        borderRightColor: 'transparent', borderBottomColor: 'transparent',
    },
    ringDarkBottom: {
        ...StyleSheet.absoluteFillObject, borderWidth: 2,
        borderBottomColor: 'rgba(64, 46, 12, 0.12)', borderRightColor: 'rgba(64, 46, 12, 0.08)',
        borderTopColor: 'transparent', borderLeftColor: 'transparent',
    },
});

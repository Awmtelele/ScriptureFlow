import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import Animated, {
    useAnimatedProps,
    useSharedValue,
    withTiming,
    withRepeat,
    withSequence,
    Easing,
    useAnimatedStyle,
} from 'react-native-reanimated';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
    radius?: number;
    stroke?: number;
    progress: number;
    color?: string;
    trackColor?: string;
}

export default function ProgressRing({
    radius = 100,
    stroke = 12,
    progress,
    color,
    trackColor,
}: ProgressRingProps) {
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const animatedProgress = useSharedValue(0);
    const outerRotate = useSharedValue(0);
    const pulseScale = useSharedValue(1);
    const outerOpacity = useSharedValue(0.25);

    useEffect(() => {
        animatedProgress.value = withTiming(progress, {
            duration: 1600,
            easing: Easing.out(Easing.cubic),
        });

        // Spinning outer arc
        outerRotate.value = withRepeat(
            withTiming(360, { duration: 9000, easing: Easing.linear }),
            -1, false
        );

        // Breathing outer opacity
        outerOpacity.value = withRepeat(
            withSequence(
                withTiming(0.6, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.12, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
            ),
            -1, true
        );

        // Pulse after arc completes
        setTimeout(() => {
            pulseScale.value = withSequence(
                withTiming(1.04, { duration: 200, easing: Easing.out(Easing.quad) }),
                withTiming(0.97, { duration: 150, easing: Easing.in(Easing.quad) }),
                withTiming(1.0, { duration: 220, easing: Easing.out(Easing.quad) }),
            );
        }, 1700);
    }, [progress]);

    const arcProps = useAnimatedProps(() => ({
        strokeDashoffset: circumference - animatedProgress.value * circumference,
    }));

    const outerArcProps = useAnimatedProps(() => ({
        strokeDashoffset: circumference * 0.38,
        strokeOpacity: outerOpacity.value,
    }));

    const containerStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }],
    }));

    const outerRingStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${outerRotate.value}deg` }],
        position: 'absolute',
    }));

    const bigCircumference = normalizedRadius * 2 * Math.PI;

    return (
        <Animated.View
            style={[{
                width: radius * 2,
                height: radius * 2,
                alignItems: 'center',
                justifyContent: 'center',
            }, containerStyle]}
        >
            {/* Spinning outer glow arc */}
            <Animated.View style={[outerRingStyle, { width: radius * 2, height: radius * 2 }]}>
                <Svg height={radius * 2} width={radius * 2}
                    viewBox={`0 0 ${radius * 2} ${radius * 2}`}
                    style={{ transform: [{ rotate: '-90deg' }] }}>
                    <Defs>
                        <SvgGradient id="outerGrad" x1="0" y1="0" x2="1" y2="1">
                            <Stop offset="0" stopColor="#A87BD4" stopOpacity="0" />
                            <Stop offset="0.5" stopColor="#F2B86A" stopOpacity="1" />
                            <Stop offset="1" stopColor="#A87BD4" stopOpacity="0" />
                        </SvgGradient>
                    </Defs>
                    <AnimatedCircle
                        cx={radius} cy={radius} r={normalizedRadius + stroke + 5}
                        stroke="url(#outerGrad)"
                        strokeWidth={2.5}
                        fill="transparent"
                        strokeDasharray={bigCircumference}
                        animatedProps={outerArcProps}
                        strokeLinecap="round"
                    />
                </Svg>
            </Animated.View>

            {/* Main ring */}
            <Svg height={radius * 2} width={radius * 2}
                viewBox={`0 0 ${radius * 2} ${radius * 2}`}
                style={{ transform: [{ rotate: '-90deg' }] }}
            >
                <Defs>
                    {/* Copper → Amethyst → Copper gradient */}
                    <SvgGradient id="duskGrad" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor="#E8924A" stopOpacity="1" />
                        <Stop offset="0.4" stopColor="#F2B86A" stopOpacity="1" />
                        <Stop offset="0.7" stopColor="#A87BD4" stopOpacity="1" />
                        <Stop offset="1" stopColor="#E8924A" stopOpacity="1" />
                    </SvgGradient>
                </Defs>
                {/* Track */}
                <Circle
                    cx={radius} cy={radius} r={normalizedRadius}
                    stroke={trackColor || 'rgba(232, 146, 74, 0.08)'}
                    strokeWidth={stroke}
                    fill="transparent"
                />
                {/* Animated arc */}
                <AnimatedCircle
                    cx={radius} cy={radius} r={normalizedRadius}
                    stroke="url(#duskGrad)"
                    strokeWidth={stroke}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeLinecap="round"
                    animatedProps={arcProps}
                    origin={`${radius}, ${radius}`}
                />
            </Svg>
        </Animated.View>
    );
}

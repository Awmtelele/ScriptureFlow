import React from 'react';
import { Pressable, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { BodyText } from './StyledText';

const G = { gold: '#E8924A', text: '#F5EAD2', surface: '#1A0B32' };

interface ButtonProps {
    title: string;
    onPress: () => void;
    style?: ViewStyle;
    textStyle?: TextStyle;
    variant?: 'primary' | 'secondary' | 'outline';
}

export default function Button({ title, onPress, style, textStyle, variant = 'primary' }: ButtonProps) {
    const getBackgroundColor = () => {
        switch (variant) {
            case 'primary': return G.gold;
            case 'secondary': return 'rgba(232,146,74,0.18)';
            case 'outline': return 'transparent';
            default: return G.gold;
        }
    };

    const getTextColor = () => {
        if (variant === 'primary') return '#080E1A';
        return G.gold;
    };

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.container,
                { backgroundColor: getBackgroundColor(), opacity: pressed ? 0.75 : 1 },
                variant === 'outline' && { borderWidth: 1, borderColor: 'rgba(232,146,74,0.35)' },
                style
            ]}>
            <BodyText style={[styles.text, { color: getTextColor() }, textStyle]}>
                {title}
            </BodyText>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 14,
        paddingHorizontal: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 120,
    },
    text: {
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
});

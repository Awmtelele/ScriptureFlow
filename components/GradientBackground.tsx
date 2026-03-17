import React from 'react';
import { StyleSheet, View, ImageBackground, Dimensions, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const { width, height } = Dimensions.get('window');

// Ultra-subtle micro-noise texture (seamless base64) to simulate matte plastic/paper grain.
// Very low opacity so it only provides tactile feel, not visible pattern.
const NOISE_PATTERN = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyBAMAAADsEZWCAAAAGFBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P0e0AAAABnRSTlMA//////96eeD+AAABLUlEQVR42mJgYGDsYWAQEIAQOEA4QEBAAMKBiD3BwMACAQK8QOQzEMEEBAQBEYIAQQYGCACRAEAEHwOIAOEBxAGEBxAHII4gHIA4gnEAEUACIAwgIUA4AOEAxAGEAxAHIAwgIUA4AGEACQHCAYgDEAcgHEAEkAAIA4gHEAcgHEAEkAAIAxAHEAcgHIA4AGEA4gDEAcQAHA4AIAzgcDAwgPAA4gDEARwOIBwAhxM4IByAcAAcTgAQA8PhAA5XwAGIAzgA4XAFhys4gDhcAWEADhcA4QDEAcThAogDkMNxnAI4DiCO4wDCAMRxHHEchzgA4ThOAFgOII4TiMMAxHEA4jiBcQBxHEEchwGI4wTiAcRxBHEcwDiAcBwnEI4DiOM4gDiOM4jjAOK4gjiOI46LgOI44jkSAQDQ5oP130L3JgAAAABJRU5ErkJggg==';

export default function GradientBackground({ children, style }: Props) {
  return (
    <View style={[styles.container, style]}>
      {/* 
        Global Illumination Gradient 
        Simulates a soft pool of light hitting a curved matte surface.
        Brightest near top-left, shading gently to bottom-right.
      */}
      <LinearGradient
        colors={['#FFFDF7', '#FDF5E6', '#F7EBD3', '#EEDAB5', '#E3C99C']}
        locations={[0, 0.2, 0.5, 0.8, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      
      {/* 
        Micro-noise texture 
        Blended over the gradient to give it a physical material feel. 
      */}
      <ImageBackground
        source={{ uri: NOISE_PATTERN }}
        resizeMode="repeat"
        style={[StyleSheet.absoluteFill, { opacity: 0.35 }]} /* Very subtle opacity */
      />

      {/* 
        Vignette 
        Darkens the extreme edges to focus the light pool in the center.
      */}
      <View style={styles.vignette} pointerEvents="none" />
      
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF5E6', // fallback
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 60,
    borderColor: 'rgba(74, 58, 28, 0.05)',
    borderRadius: Math.max(width, height) / 2,
    opacity: 0.8,
  },
});

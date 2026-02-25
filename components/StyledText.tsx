import { Text, TextProps } from './Themed';

export function SerifText(props: TextProps) {
  return <Text {...props} style={[props.style, { fontFamily: 'PlayfairDisplay_700Bold' }]} />;
}

export function BodyText(props: TextProps) {
  return <Text {...props} style={[props.style, { fontFamily: 'Inter_400Regular' }]} />;
}

export function MonoText(props: TextProps) {
  return <Text {...props} style={[props.style, { fontFamily: 'SpaceMono' }]} />;
}

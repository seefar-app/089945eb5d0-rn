import { View, ViewProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ThemedViewProps extends ViewProps {
  variant?: 'default' | 'card' | 'cardAlt';
}

export function ThemedView({ style, variant = 'default', ...props }: ThemedViewProps) {
  const theme = useTheme();
  
  const backgroundColor = {
    default: theme.background,
    card: theme.card,
    cardAlt: theme.cardAlt,
  }[variant];

  return <View style={[{ backgroundColor }, style]} {...props} />;
}
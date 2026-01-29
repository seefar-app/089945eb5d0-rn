import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  style?: ViewStyle;
  pulse?: boolean;
}

export function Badge({
  label,
  variant = 'default',
  size = 'md',
  style,
  pulse = false,
}: BadgeProps) {
  const theme = useTheme();

  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return { bg: theme.successBg, text: theme.success, dot: theme.success };
      case 'warning':
        return { bg: theme.warningBg, text: theme.warning, dot: theme.warning };
      case 'error':
        return { bg: theme.errorBg, text: theme.error, dot: theme.error };
      case 'info':
        return { bg: theme.infoBg, text: theme.info, dot: theme.info };
      case 'primary':
        return { bg: `${theme.primary}20`, text: theme.primary, dot: theme.primary };
      default:
        return { bg: theme.cardAlt, text: theme.textSecondary, dot: theme.textTertiary };
    }
  };

  const colors = getVariantStyles();
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bg,
          paddingHorizontal: isSmall ? 8 : 12,
          paddingVertical: isSmall ? 4 : 6,
        },
        style,
      ]}
    >
      {pulse && (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: colors.dot,
              width: isSmall ? 6 : 8,
              height: isSmall ? 6 : 8,
            },
          ]}
        />
      )}
      <Text
        style={[
          styles.text,
          {
            color: colors.text,
            fontSize: isSmall ? 11 : 13,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  dot: {
    borderRadius: 4,
    marginRight: 6,
  },
  text: {
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
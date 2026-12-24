import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface AppCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  variant?: 'default' | 'soft' | 'outlined';
  padding?: number;
}

export function AppCard({
  children,
  style,
  onPress,
  variant = 'default',
  padding = 16,
}: AppCardProps) {
  const { theme } = useTheme();

  const cardStyle: ViewStyle = {
    backgroundColor: variant === 'soft' ? theme.colors.surfaceAlt : theme.colors.card,
    borderColor: variant === 'outlined' ? theme.colors.primary + '38' : theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.radius.lg,
    padding,
    shadowColor: theme.colors.shadow,
    ...(variant === 'default' ? theme.shadows.card : {}),
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.base, cardStyle, pressed && styles.pressed, style]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.base, cardStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
});

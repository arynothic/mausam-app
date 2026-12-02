import type { ReactNode } from "react";
import {
  Pressable,
  type Insets,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

interface Props extends Omit<PressableProps, "style" | "children"> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  pressRetentionOffset?: Insets | number;
}

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * Lightweight Reanimated 4 UI-thread press feedback (110ms scale + opacity, zero React re-renders).
 * Degrades cleanly to subtle opacity fade only when system Reduce Motion is active.
 */
export function PressableScale({
  children,
  style,
  contentStyle,
  scaleTo = 0.97,
  disabled,
  hitSlop,
  pressRetentionOffset = 16,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const reducedMotion = useReducedMotion();
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    const t = pressed.get();
    if (reducedMotion) {
      return {
        opacity: interpolate(t, [0, 1], [1, 0.84]),
      };
    }
    return {
      opacity: interpolate(t, [0, 1], [1, 0.9]),
      transform: [{ scale: interpolate(t, [0, 1], [1, scaleTo]) }],
    };
  });

  return (
    <Pressable
      disabled={disabled}
      hitSlop={hitSlop}
      pressRetentionOffset={pressRetentionOffset}
      style={style}
      onPressIn={(e) => {
        pressed.set(withTiming(1, { duration: 110, easing: EASE_OUT }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pressed.set(withTiming(0, { duration: 140, easing: EASE_OUT }));
        onPressOut?.(e);
      }}
      {...rest}
    >
      <Animated.View style={[contentStyle, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

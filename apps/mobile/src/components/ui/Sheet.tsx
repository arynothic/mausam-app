import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import * as Haptics from "expo-haptics";
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { IconButton } from "@/components/ui/IconButton";
import { Icons } from "@/components/ui/icons";

interface Props {
  visible: boolean;
  onClose: () => void;
  title?: string;
  closeLabel?: string;
  children: ReactNode;
}

const SHEET_SLIDE_DISTANCE = 360;
const EASE_SHEET = Easing.bezier(0.32, 0.72, 0, 1);

function projectDisplacement(velocity: number, decelerationRate = 0.998): number {
  "worklet";
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  "worklet";
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * Editorial bottom sheet modal with accessible close button, safe-area padding,
 * UI-thread entrance/exit transitions, and velocity-aware drag-to-dismiss.
 */
export function Sheet({ visible, onClose, title, closeLabel = "Close", children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [rendered, setRendered] = useState(visible);

  const translateY = useSharedValue(SHEET_SLIDE_DISTANCE);
  const gestureContextY = useSharedValue(0);
  const measuredHeight = useSharedValue(SHEET_SLIDE_DISTANCE);

  const finishClose = useCallback(() => {
    setRendered(false);
    onClose();
  }, [onClose]);

  const animateDismiss = useCallback(() => {
    if (reducedMotion) {
      finishClose();
      return;
    }
    const target = Math.max(measuredHeight.get(), SHEET_SLIDE_DISTANCE);
    translateY.set(
      withTiming(target, { duration: 220, easing: EASE_SHEET }, (finished) => {
        if (finished) {
          scheduleOnRN(finishClose);
        }
      }),
    );
  }, [finishClose, measuredHeight, reducedMotion, translateY]);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      if (reducedMotion) {
        translateY.set(0);
      } else {
        translateY.set(SHEET_SLIDE_DISTANCE);
        translateY.set(withTiming(0, { duration: 280, easing: EASE_SHEET }));
      }
    } else if (rendered) {
      if (reducedMotion) {
        setRendered(false);
      } else {
        const target = Math.max(measuredHeight.get(), SHEET_SLIDE_DISTANCE);
        translateY.set(
          withTiming(target, { duration: 200, easing: EASE_SHEET }, (finished) => {
            if (finished) {
              scheduleOnRN(setRendered, false);
            }
          }),
        );
      }
    }
  }, [visible, rendered, reducedMotion, translateY, measuredHeight]);

  const pan = usePanGesture({
    activeOffsetY: [-10, 10],
    onActivate: () => {
      gestureContextY.set(translateY.get());
    },
    onUpdate: (e) => {
      const h = Math.max(measuredHeight.get(), 200);
      const next = gestureContextY.get() + e.translationY;
      translateY.set(next >= 0 ? next : rubberband(next, h));
    },
    onDeactivate: (e) => {
      const h = Math.max(measuredHeight.get(), 240);
      const projected = translateY.get() + projectDisplacement(e.velocityY);
      if (!e.canceled && projected > h * 0.38) {
        translateY.set(
          withSpring(
            h,
            {
              duration: 280,
              dampingRatio: 1,
              velocity: e.velocityY,
              overshootClamping: true,
            },
            (finished) => {
              if (finished) {
                scheduleOnRN(finishClose);
              }
            },
          ),
        );
      } else {
        translateY.set(
          withSpring(0, {
            duration: 300,
            dampingRatio: 0.85,
            velocity: e.velocityY,
          }),
        );
        scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Light);
      }
    },
  });

  const sheetAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  const backdropAnimStyle = useAnimatedStyle(() => {
    const h = Math.max(measuredHeight.get(), SHEET_SLIDE_DISTANCE);
    return {
      opacity: interpolate(translateY.get(), [0, h], [1, 0], Extrapolation.CLAMP),
    };
  });

  if (!rendered && !visible) {
    return null;
  }

  return (
    <Modal visible={rendered} animationType="none" transparent onRequestClose={animateDismiss}>
      <GestureHandlerRootView style={styles.overlay}>
        <Animated.View style={[StyleSheet.absoluteFill, backdropAnimStyle]}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.backdrop]}
            onPress={animateDismiss}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
          />
        </Animated.View>

        <GestureDetector gesture={pan}>
          <Animated.View
            onLayout={(e) => {
              measuredHeight.set(e.nativeEvent.layout.height);
            }}
            accessibilityViewIsModal
            style={[
              styles.sheet,
              sheetAnimStyle,
              {
                backgroundColor: theme.colors.surface,
                borderTopLeftRadius: theme.radii.xl,
                borderTopRightRadius: theme.radii.xl,
                borderCurve: "continuous",
                borderTopWidth: StyleSheet.hairlineWidth,
                borderColor: theme.colors.border,
                paddingHorizontal: theme.spacing[5],
                paddingTop: theme.spacing[3],
                paddingBottom: Math.max(theme.spacing[6], insets.bottom + theme.spacing[4]),
              },
            ]}
          >
            <View
              style={[
                styles.grabber,
                { backgroundColor: theme.colors.borderStrong, marginBottom: theme.spacing[3] },
              ]}
            />
            <View style={[styles.headerRow, { marginBottom: theme.spacing[3] }]}>
              <ThemedText variant="title2" accessibilityRole="header" style={styles.headerTitle}>
                {title ?? ""}
              </ThemedText>
              <IconButton icon={Icons.X} accessibilityLabel={closeLabel} onPress={animateDismiss} />
            </View>
            <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
              {children}
            </ScrollView>
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { backgroundColor: "rgba(14, 17, 22, 0.45)" },
  sheet: { maxHeight: "80%" },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerTitle: {
    flex: 1,
  },
  body: { flexGrow: 0 },
});

import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { useTheme } from "@/theme/ThemeProvider";

interface Props {
  weatherCode?: number;
  isDay?: boolean;
  size?: number;
  onDarkSky?: boolean;
  animated?: boolean;
}

/**
 * Editorial two-tone SVG atmospheric glyphs derived from real WMO weather codes.
 * Uses subtle Reanimated float/pulse/shimmer on wrapper views (UI thread, Reduced-Motion safe).
 * Intentionally decorative — screen readers read the adjacent condition text.
 */
export function WeatherIllustration({
  weatherCode = 0,
  isDay = true,
  size = 64,
  onDarkSky = false,
  animated = true,
}: Props) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const shouldAnimate = animated && !reducedMotion;

  const isStorm = weatherCode >= 95;
  const isSnow =
    (weatherCode >= 71 && weatherCode <= 77) || weatherCode === 85 || weatherCode === 86;
  const isDrizzle = weatherCode >= 51 && weatherCode <= 57;
  const isRain =
    isDrizzle ||
    (weatherCode >= 61 && weatherCode <= 67) ||
    (weatherCode >= 80 && weatherCode <= 82);
  const isFog = weatherCode === 45 || weatherCode === 48;
  const isPartlyCloudy = weatherCode === 1 || weatherCode === 2;
  const isOvercast = weatherCode === 3;
  const isClear = !isOvercast && !isFog && !isRain && !isStorm && !isSnow && !isPartlyCloudy;

  const driftX = useSharedValue(0);
  const floatY = useSharedValue(0);
  const pulse = useSharedValue(1);
  const precipOpacity = useSharedValue(1);

  useEffect(() => {
    if (!shouldAnimate) {
      driftX.value = 0;
      floatY.value = 0;
      pulse.value = 1;
      precipOpacity.value = 1;
      return;
    }

    if (isClear) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      );
      floatY.value = withRepeat(
        withSequence(
          withTiming(-1.5, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.5, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      );
      driftX.value = 0;
      precipOpacity.value = 1;
    } else {
      driftX.value = withRepeat(
        withSequence(
          withTiming(2, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
          withTiming(-2, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      );
      floatY.value = isRain || isStorm
        ? withRepeat(
            withSequence(
              withTiming(1.8, { duration: 950, easing: Easing.inOut(Easing.quad) }),
              withTiming(0, { duration: 950, easing: Easing.inOut(Easing.quad) }),
            ),
            -1,
            false,
          )
        : 0;
      pulse.value = 1;
      precipOpacity.value = isStorm
        ? withRepeat(
            withSequence(
              withTiming(1, { duration: 1800 }),
              withTiming(0.65, { duration: 160 }),
              withTiming(1, { duration: 220 }),
            ),
            -1,
            false,
          )
        : isRain || isSnow
          ? withRepeat(
              withSequence(
                withTiming(0.72, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
                withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
              ),
              -1,
              false,
            )
          : 1;
    }
  }, [shouldAnimate, isClear, isRain, isStorm, isSnow, driftX, floatY, pulse, precipOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: driftX.value },
      { translateY: floatY.value },
      { scale: pulse.value },
    ],
    opacity: precipOpacity.value,
  }));

  const cloudFill = onDarkSky
    ? "#E7EEF6"
    : theme.scheme === "dark"
      ? "#D5DDE7"
      : "#FFFFFF";
  const cloudStroke = onDarkSky
    ? "rgba(255,255,255,0.45)"
    : theme.scheme === "dark"
      ? "rgba(255,255,255,0.2)"
      : "rgba(20,21,19,0.14)";
  const sunTop = "#F5BA4B";
  const sunBottom = "#E08726";
  const rainColor = onDarkSky ? "#8AC4F8" : theme.colors.weather.rain;
  const moonFill = onDarkSky ? "#F2E9CE" : "#E6DEC3";

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
    >
      <Animated.View style={animatedStyle}>
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Defs>
            <LinearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={sunTop} />
              <Stop offset="1" stopColor={sunBottom} />
            </LinearGradient>
          </Defs>

          {isClear && isDay ? (
            <>
              <Circle cx="32" cy="32" r="21" fill={sunTop} opacity={0.18} />
              <Circle cx="32" cy="32" r="14.5" fill="url(#sunGrad)" />
            </>
          ) : null}

          {isClear && !isDay ? (
            <>
              <Path
                d="M38.5 16.5A15.5 15.5 0 1 0 47.5 41.2 12.5 12.5 0 0 1 38.5 16.5Z"
                fill={moonFill}
              />
              <Circle cx="46" cy="20" r="1.5" fill={moonFill} opacity={0.9} />
              <Circle cx="50" cy="27" r="1.1" fill={moonFill} opacity={0.65} />
            </>
          ) : null}

          {isPartlyCloudy ? (
            <>
              {isDay ? (
                <>
                  <Circle cx="41" cy="24" r="13" fill={sunTop} opacity={0.18} />
                  <Circle cx="41" cy="24" r="9.5" fill="url(#sunGrad)" />
                </>
              ) : (
                <Path
                  d="M44 14.5A10.5 10.5 0 1 0 50.5 31.2 8.5 8.5 0 0 1 44 14.5Z"
                  fill={moonFill}
                />
              )}
              <Path
                d="M20 44h23a8 8 0 0 0 .8-15.96A11 11 0 0 0 22.5 26.5 8.5 8.5 0 0 0 20 44Z"
                fill={cloudFill}
                stroke={cloudStroke}
                strokeWidth={1.2}
              />
            </>
          ) : null}

          {isOvercast ? (
            <>
              <Path
                d="M22 33h19a6.5 6.5 0 0 0 .6-12.97 9 9 0 0 0-17.4-1.2A7 7 0 0 0 22 33Z"
                fill={cloudFill}
                opacity={0.55}
              />
              <Path
                d="M16 45h28a8.5 8.5 0 0 0 .85-16.95A11.5 11.5 0 0 0 22.4 26.2 9 9 0 0 0 16 45Z"
                fill={cloudFill}
                stroke={cloudStroke}
                strokeWidth={1.2}
              />
            </>
          ) : null}

          {isFog ? (
            <>
              <Path
                d="M17 34h28a7.5 7.5 0 0 0 .7-14.96A10 10 0 0 0 26.2 17.5 8 8 0 0 0 17 34Z"
                fill={cloudFill}
                stroke={cloudStroke}
                strokeWidth={1.2}
              />
              <Path
                d="M15 41h34M19 47h26"
                stroke={onDarkSky ? "#CBD5E1" : theme.colors.textSecondary}
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={0.75}
              />
            </>
          ) : null}

          {isRain || isStorm || isSnow ? (
            <>
              <Path
                d="M17 37h28a8 8 0 0 0 .75-15.96A11 11 0 0 0 24.4 19.2 8.5 8.5 0 0 0 17 37Z"
                fill={cloudFill}
                stroke={cloudStroke}
                strokeWidth={1.2}
              />
              {isRain ? (
                <Path
                  d={
                    isDrizzle
                      ? "M24 43l-1.5 4.5M32 43l-1.5 4.5M40 43l-1.5 4.5"
                      : "M23 43l-2.5 7M32 43l-2.5 8.5M41 43l-2.5 7"
                  }
                  stroke={rainColor}
                  strokeWidth={isDrizzle ? 2 : 2.4}
                  strokeLinecap="round"
                />
              ) : null}
              {isStorm ? (
                <>
                  <Path
                    d="M34 39l-6 9h5.5l-2.5 8 8-10.5h-5.5L34 39Z"
                    fill={sunTop}
                  />
                  <Path
                    d="M22 43l-2 5.5M43 43l-2 5.5"
                    stroke={rainColor}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                  />
                </>
              ) : null}
              {isSnow ? (
                <>
                  <Circle cx="23" cy="45" r="2" fill={rainColor} />
                  <Circle cx="32" cy="48" r="2" fill={rainColor} />
                  <Circle cx="41" cy="45" r="2" fill={rainColor} />
                </>
              ) : null}
            </>
          ) : null}
        </Svg>
      </Animated.View>
    </View>
  );
}

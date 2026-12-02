import { useEffect, useId, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from "react-native-svg";
import { useTheme } from "@/theme/ThemeProvider";
import { isDrizzleCode, resolveWeatherConditionKind } from "@/lib/weatherCondition";

interface Props {
  weatherCode?: number;
  isDay?: boolean;
  size?: number;
  onDarkSky?: boolean;
  animated?: boolean;
}

const EASE_SINE = Easing.inOut(Easing.sin);
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * Editorial multi-layer SVG atmospheric glyphs mapped to Open-Meteo WMO codes.
 * Animates lightweight `transform` & `opacity` layers on the UI thread with
 * strict `useReducedMotion()` compliance.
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
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");

  const kind = resolveWeatherConditionKind(weatherCode);
  const drizzle = isDrizzleCode(weatherCode);

  const cloudDrift = useSharedValue(0);
  const backCloudDrift = useSharedValue(0);
  const sunPulse = useSharedValue(1);
  const sunSpin = useSharedValue(0);
  const precipPhase = useSharedValue(0.25);
  const flashOpacity = useSharedValue(0.85);
  const twinkle = useSharedValue(0.9);
  const entryScale = useSharedValue(1);
  const entryOpacity = useSharedValue(1);
  const prevKeyRef = useRef(`${kind}:${String(isDay)}`);

  useEffect(() => {
    const conditionKey = `${kind}:${String(isDay)}`;
    if (prevKeyRef.current !== conditionKey) {
      prevKeyRef.current = conditionKey;
      if (shouldAnimate) {
        entryScale.set(0.94);
        entryOpacity.set(0.75);
        entryScale.set(withTiming(1, { duration: 260, easing: EASE_OUT }));
        entryOpacity.set(withTiming(1, { duration: 240, easing: EASE_OUT }));
      }
    }
  }, [kind, isDay, shouldAnimate, entryScale, entryOpacity]);

  useEffect(() => {
    const stopAll = () => {
      cancelAnimation(cloudDrift);
      cancelAnimation(backCloudDrift);
      cancelAnimation(sunPulse);
      cancelAnimation(sunSpin);
      cancelAnimation(precipPhase);
      cancelAnimation(flashOpacity);
      cancelAnimation(twinkle);
    };

    if (!shouldAnimate) {
      stopAll();
      cloudDrift.set(0);
      backCloudDrift.set(0);
      sunPulse.set(1);
      sunSpin.set(0);
      precipPhase.set(0.35);
      flashOpacity.set(0.9);
      twinkle.set(0.85);
      return stopAll;
    }

    if (kind === "clear") {
      if (isDay) {
        sunPulse.set(0.96);
        sunPulse.set(
          withRepeat(withTiming(1.06, { duration: 2800, easing: EASE_SINE }), -1, true),
        );
        sunSpin.set(0);
        sunSpin.set(
          withRepeat(withTiming(360, { duration: 28000, easing: Easing.linear }), -1, false),
        );
      } else {
        sunPulse.set(0.98);
        sunPulse.set(
          withRepeat(withTiming(1.03, { duration: 3400, easing: EASE_SINE }), -1, true),
        );
        twinkle.set(0.45);
        twinkle.set(
          withRepeat(withTiming(1, { duration: 2200, easing: EASE_SINE }), -1, true),
        );
      }
    } else if (kind === "partly_cloudy") {
      sunPulse.set(0.97);
      sunPulse.set(
        withRepeat(withTiming(1.05, { duration: 2600, easing: EASE_SINE }), -1, true),
      );
      if (isDay) {
        sunSpin.set(0);
        sunSpin.set(
          withRepeat(withTiming(360, { duration: 32000, easing: Easing.linear }), -1, false),
        );
      }
      cloudDrift.set(-2);
      cloudDrift.set(
        withRepeat(withTiming(2.2, { duration: 3400, easing: EASE_SINE }), -1, true),
      );
    } else if (kind === "cloudy") {
      backCloudDrift.set(2);
      backCloudDrift.set(
        withRepeat(withTiming(-2, { duration: 4200, easing: EASE_SINE }), -1, true),
      );
      cloudDrift.set(-2.2);
      cloudDrift.set(
        withRepeat(withTiming(2.2, { duration: 3600, easing: EASE_SINE }), -1, true),
      );
    } else if (kind === "fog") {
      cloudDrift.set(-1.5);
      cloudDrift.set(
        withRepeat(withTiming(1.5, { duration: 3600, easing: EASE_SINE }), -1, true),
      );
      backCloudDrift.set(-3.2);
      backCloudDrift.set(
        withRepeat(withTiming(3.2, { duration: 3800, easing: EASE_SINE }), -1, true),
      );
      twinkle.set(0.55);
      twinkle.set(
        withRepeat(withTiming(0.95, { duration: 3000, easing: EASE_SINE }), -1, true),
      );
    } else if (kind === "rain") {
      cloudDrift.set(-1.5);
      cloudDrift.set(
        withRepeat(withTiming(1.5, { duration: 3000, easing: EASE_SINE }), -1, true),
      );
      precipPhase.set(0);
      precipPhase.set(
        withRepeat(
          withTiming(1, { duration: drizzle ? 1450 : 1100, easing: Easing.linear }),
          -1,
          false,
        ),
      );
    } else if (kind === "snow") {
      cloudDrift.set(-1.6);
      cloudDrift.set(
        withRepeat(withTiming(1.6, { duration: 3400, easing: EASE_SINE }), -1, true),
      );
      precipPhase.set(0);
      precipPhase.set(
        withRepeat(withTiming(1, { duration: 2400, easing: Easing.linear }), -1, false),
      );
    } else {
      // thunderstorm
      cloudDrift.set(-1.6);
      cloudDrift.set(
        withRepeat(withTiming(1.6, { duration: 2400, easing: EASE_SINE }), -1, true),
      );
      precipPhase.set(0);
      precipPhase.set(
        withRepeat(withTiming(1, { duration: 950, easing: Easing.linear }), -1, false),
      );
      flashOpacity.set(0.32);
      flashOpacity.set(
        withRepeat(
          withSequence(
            withDelay(1800, withTiming(1, { duration: 85 })),
            withTiming(0.45, { duration: 90 }),
            withTiming(0.95, { duration: 95 }),
            withTiming(0.32, { duration: 320, easing: EASE_OUT }),
          ),
          -1,
          false,
        ),
      );
    }

    return stopAll;
  }, [
    shouldAnimate,
    kind,
    isDay,
    drizzle,
    cloudDrift,
    backCloudDrift,
    sunPulse,
    sunSpin,
    precipPhase,
    flashOpacity,
    twinkle,
  ]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    opacity: entryOpacity.get(),
    transform: [{ scale: entryScale.get() }],
  }));

  const sunGlowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sunPulse.get() }],
  }));

  const sunRaysStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sunSpin.get().toFixed(2)}deg` }],
  }));

  const cloudStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: cloudDrift.get() }],
  }));

  const backCloudStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: backCloudDrift.get() }],
  }));

  const mistTopStyle = useAnimatedStyle(() => ({
    opacity: twinkle.get(),
    transform: [{ translateX: backCloudDrift.get() }],
  }));

  const mistBotStyle = useAnimatedStyle(() => ({
    opacity: interpolate(twinkle.get(), [0.55, 0.95], [0.92, 0.6], Extrapolation.CLAMP),
    transform: [{ translateX: -backCloudDrift.get() }],
  }));

  const starStyle = useAnimatedStyle(() => ({
    opacity: twinkle.get(),
  }));

  const starCounterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(twinkle.get(), [0.45, 1], [1, 0.45], Extrapolation.CLAMP),
  }));

  const dropPrimaryStyle = useAnimatedStyle(() => {
    const p = precipPhase.get();
    return {
      opacity: interpolate(p, [0, 0.2, 0.72, 1], [0, 1, 0.9, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(p, [0, 1], [1.4, -1.8]) },
        { translateY: interpolate(p, [0, 1], [-4.5, 6.5]) },
      ],
    };
  });

  const dropSecondaryStyle = useAnimatedStyle(() => {
    const p = (precipPhase.get() + 0.5) % 1;
    return {
      opacity: interpolate(p, [0, 0.2, 0.72, 1], [0, 1, 0.9, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(p, [0, 1], [1.4, -1.8]) },
        { translateY: interpolate(p, [0, 1], [-4.5, 6.5]) },
      ],
    };
  });

  const snowPrimaryStyle = useAnimatedStyle(() => {
    const p = precipPhase.get();
    return {
      opacity: interpolate(p, [0, 0.22, 0.75, 1], [0, 0.95, 0.9, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: Math.sin(p * Math.PI * 2) * 2.2 },
        { translateY: interpolate(p, [0, 1], [-3.5, 6.5]) },
      ],
    };
  });

  const snowSecondaryStyle = useAnimatedStyle(() => {
    const p = (precipPhase.get() + 0.5) % 1;
    return {
      opacity: interpolate(p, [0, 0.22, 0.75, 1], [0, 0.95, 0.9, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: Math.sin(p * Math.PI * 2 + Math.PI) * 2.2 },
        { translateY: interpolate(p, [0, 1], [-3.5, 6.5]) },
      ],
    };
  });

  const boltStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.get(),
  }));

  const cloudTop = onDarkSky
    ? "#F1F5FA"
    : theme.scheme === "dark"
      ? "#DCE4EE"
      : "#FFFFFF";
  const cloudBottom = onDarkSky
    ? "#D2DFEE"
    : theme.scheme === "dark"
      ? "#BCC8D8"
      : "#EEF2F7";
  const cloudStroke = onDarkSky
    ? "rgba(255,255,255,0.45)"
    : theme.scheme === "dark"
      ? "rgba(255,255,255,0.22)"
      : "rgba(20,21,19,0.14)";
  const sunTop = "#F7C65E";
  const sunBottom = "#E08726";
  const rainColor = onDarkSky ? "#8AC4F8" : theme.colors.weather.rain;
  const snowColor = onDarkSky ? "#E6F2FF" : theme.colors.weather.rain;
  const moonFill = onDarkSky ? "#F2E9CE" : "#E6DEC3";
  const fogStroke = onDarkSky ? "#CBD5E1" : theme.colors.textSecondary;

  const sunGradId = `sunGrad_${uid}`;
  const cloudGradId = `cloudGrad_${uid}`;
  const sunRaysOrigin = kind === "clear" ? { cx: 32, cy: 32 } : { cx: 41, cy: 23 };

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { width: size, height: size }]}
    >
      <Animated.View style={[styles.frame, { width: size, height: size }, containerAnimStyle]}>
        {/* Sunny (Clear Day) */}
        {kind === "clear" && isDay ? (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, sunGlowStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Circle cx="32" cy="32" r="24" fill={sunTop} opacity={0.14} />
                <Circle cx="32" cy="32" r="18.5" fill={sunTop} opacity={0.22} />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, sunRaysStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const x1 = sunRaysOrigin.cx + Math.cos(rad) * 16.5;
                  const y1 = sunRaysOrigin.cy + Math.sin(rad) * 16.5;
                  const x2 = sunRaysOrigin.cx + Math.cos(rad) * 21.5;
                  const y2 = sunRaysOrigin.cy + Math.sin(rad) * 21.5;
                  return (
                    <Line
                      key={deg}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={sunTop}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      opacity={0.75}
                    />
                  );
                })}
              </Svg>
            </Animated.View>
            <View style={StyleSheet.absoluteFill}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Defs>
                  <LinearGradient id={sunGradId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={sunTop} />
                    <Stop offset="1" stopColor={sunBottom} />
                  </LinearGradient>
                </Defs>
                <Circle cx="32" cy="32" r="13.5" fill={`url(#${sunGradId})`} />
              </Svg>
            </View>
          </>
        ) : null}

        {/* Clear Night */}
        {kind === "clear" && !isDay ? (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, sunGlowStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Circle cx="32" cy="32" r="21" fill={moonFill} opacity={0.1} />
                <Path
                  d="M38.5 16.5A15.5 15.5 0 1 0 47.5 41.2 12.5 12.5 0 0 1 38.5 16.5Z"
                  fill={moonFill}
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, starStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Circle cx="46" cy="18" r="1.7" fill={moonFill} />
                <Circle cx="18" cy="21" r="1.2" fill={moonFill} />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, starCounterStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Circle cx="50" cy="27" r="1.3" fill={moonFill} />
                <Circle cx="43" cy="48" r="1.1" fill={moonFill} />
              </Svg>
            </Animated.View>
          </>
        ) : null}

        {/* Partly Cloudy */}
        {kind === "partly_cloudy" ? (
          <>
            {isDay ? (
              <>
                <Animated.View style={[StyleSheet.absoluteFill, sunRaysStyle]}>
                  <Svg width={size} height={size} viewBox="0 0 64 64">
                    {[0, 60, 120, 180, 240, 300].map((deg) => {
                      const rad = (deg * Math.PI) / 180;
                      const x1 = 41 + Math.cos(rad) * 11.5;
                      const y1 = 23 + Math.sin(rad) * 11.5;
                      const x2 = 41 + Math.cos(rad) * 15;
                      const y2 = 23 + Math.sin(rad) * 15;
                      return (
                        <Line
                          key={deg}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={sunTop}
                          strokeWidth={1.8}
                          strokeLinecap="round"
                          opacity={0.7}
                        />
                      );
                    })}
                  </Svg>
                </Animated.View>
                <Animated.View style={[StyleSheet.absoluteFill, sunGlowStyle]}>
                  <Svg width={size} height={size} viewBox="0 0 64 64">
                    <Defs>
                      <LinearGradient id={sunGradId} x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={sunTop} />
                        <Stop offset="1" stopColor={sunBottom} />
                      </LinearGradient>
                    </Defs>
                    <Circle cx="41" cy="23" r="13.5" fill={sunTop} opacity={0.18} />
                    <Circle cx="41" cy="23" r="9.5" fill={`url(#${sunGradId})`} />
                  </Svg>
                </Animated.View>
              </>
            ) : (
              <Animated.View style={[StyleSheet.absoluteFill, sunGlowStyle]}>
                <Svg width={size} height={size} viewBox="0 0 64 64">
                  <Path
                    d="M44 13.5A10.5 10.5 0 1 0 50.5 30.2 8.5 8.5 0 0 1 44 13.5Z"
                    fill={moonFill}
                  />
                  <Circle cx="51" cy="17" r="1.2" fill={moonFill} opacity={0.85} />
                </Svg>
              </Animated.View>
            )}
            <Animated.View style={[StyleSheet.absoluteFill, cloudStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Defs>
                  <LinearGradient id={cloudGradId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={cloudTop} />
                    <Stop offset="1" stopColor={cloudBottom} />
                  </LinearGradient>
                </Defs>
                <Path
                  d="M19 45h24a8 8 0 0 0 .8-15.96A11 11 0 0 0 22 27.5 8.5 8.5 0 0 0 19 45Z"
                  fill={`url(#${cloudGradId})`}
                  stroke={cloudStroke}
                  strokeWidth={1.2}
                />
              </Svg>
            </Animated.View>
          </>
        ) : null}

        {/* Cloudy / Overcast */}
        {kind === "cloudy" ? (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, backCloudStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Path
                  d="M23 32h19a6.5 6.5 0 0 0 .6-12.97 9 9 0 0 0-17.4-1.2A7 7 0 0 0 23 32Z"
                  fill={cloudBottom}
                  opacity={0.72}
                  stroke={cloudStroke}
                  strokeWidth={1}
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, cloudStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Defs>
                  <LinearGradient id={cloudGradId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={cloudTop} />
                    <Stop offset="1" stopColor={cloudBottom} />
                  </LinearGradient>
                </Defs>
                <Path
                  d="M16 45h28a8.5 8.5 0 0 0 .85-16.95A11.5 11.5 0 0 0 22.4 26.2 9 9 0 0 0 16 45Z"
                  fill={`url(#${cloudGradId})`}
                  stroke={cloudStroke}
                  strokeWidth={1.2}
                />
              </Svg>
            </Animated.View>
          </>
        ) : null}

        {/* Fog */}
        {kind === "fog" ? (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, cloudStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Defs>
                  <LinearGradient id={cloudGradId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={cloudTop} />
                    <Stop offset="1" stopColor={cloudBottom} />
                  </LinearGradient>
                </Defs>
                <Path
                  d="M17 34h28a7.5 7.5 0 0 0 .7-14.96A10 10 0 0 0 26.2 17.5 8 8 0 0 0 17 34Z"
                  fill={`url(#${cloudGradId})`}
                  stroke={cloudStroke}
                  strokeWidth={1.2}
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, mistTopStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Path
                  d="M15 40.5h32"
                  stroke={fogStroke}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
                <Path
                  d="M21 51.5h22"
                  stroke={fogStroke}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  opacity={0.7}
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, mistBotStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Path
                  d="M19 46h28"
                  stroke={fogStroke}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
              </Svg>
            </Animated.View>
          </>
        ) : null}

        {/* Rain / Drizzle */}
        {kind === "rain" ? (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, dropPrimaryStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Path
                  d={
                    drizzle
                      ? "M23 41l-1.3 4.2M34 41l-1.3 4.2"
                      : "M22 40l-2 6.5M32 40.5l-2 7M42 40l-2 6.5"
                  }
                  stroke={rainColor}
                  strokeWidth={drizzle ? 2 : 2.3}
                  strokeLinecap="round"
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, dropSecondaryStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Path
                  d={
                    drizzle
                      ? "M28.5 42.5l-1.3 4.2M39.5 42.5l-1.3 4.2"
                      : "M27 42l-2 6.5M37 42l-2 6.5"
                  }
                  stroke={rainColor}
                  strokeWidth={drizzle ? 1.8 : 2.1}
                  strokeLinecap="round"
                  opacity={0.85}
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, cloudStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Defs>
                  <LinearGradient id={cloudGradId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={cloudTop} />
                    <Stop offset="1" stopColor={cloudBottom} />
                  </LinearGradient>
                </Defs>
                <Path
                  d="M17 37h28a8 8 0 0 0 .75-15.96A11 11 0 0 0 24.4 19.2 8.5 8.5 0 0 0 17 37Z"
                  fill={`url(#${cloudGradId})`}
                  stroke={cloudStroke}
                  strokeWidth={1.2}
                />
              </Svg>
            </Animated.View>
          </>
        ) : null}

        {/* Snow */}
        {kind === "snow" ? (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, snowPrimaryStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Circle cx="23" cy="43" r="2.1" fill={snowColor} />
                <Circle cx="33" cy="45.5" r="2.2" fill={snowColor} />
                <Circle cx="42" cy="42.5" r="1.9" fill={snowColor} />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, snowSecondaryStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Circle cx="28" cy="44" r="1.8" fill={snowColor} opacity={0.85} />
                <Circle cx="38" cy="46.5" r="2" fill={snowColor} opacity={0.85} />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, cloudStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Defs>
                  <LinearGradient id={cloudGradId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={cloudTop} />
                    <Stop offset="1" stopColor={cloudBottom} />
                  </LinearGradient>
                </Defs>
                <Path
                  d="M17 37h28a8 8 0 0 0 .75-15.96A11 11 0 0 0 24.4 19.2 8.5 8.5 0 0 0 17 37Z"
                  fill={`url(#${cloudGradId})`}
                  stroke={cloudStroke}
                  strokeWidth={1.2}
                />
              </Svg>
            </Animated.View>
          </>
        ) : null}

        {/* Thunderstorm */}
        {kind === "thunderstorm" ? (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, dropPrimaryStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Path
                  d="M21 41l-1.8 5.5M43 41l-1.8 5.5"
                  stroke={rainColor}
                  strokeWidth={2.1}
                  strokeLinecap="round"
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, dropSecondaryStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Path
                  d="M25 43l-1.8 5M40 43l-1.8 5"
                  stroke={rainColor}
                  strokeWidth={1.9}
                  strokeLinecap="round"
                  opacity={0.8}
                />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, boltStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Circle cx="32" cy="40" r="14" fill={sunTop} opacity={0.14} />
                <Path d="M34 38l-6 9.5h5.2l-2.3 8 8.1-10.5h-5.3L34 38Z" fill={sunTop} />
              </Svg>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, cloudStyle]}>
              <Svg width={size} height={size} viewBox="0 0 64 64">
                <Defs>
                  <LinearGradient id={cloudGradId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={cloudTop} />
                    <Stop offset="1" stopColor={cloudBottom} />
                  </LinearGradient>
                </Defs>
                <Path
                  d="M17 37h28a8 8 0 0 0 .75-15.96A11 11 0 0 0 24.4 19.2 8.5 8.5 0 0 0 17 37Z"
                  fill={`url(#${cloudGradId})`}
                  stroke={cloudStroke}
                  strokeWidth={1.2}
                />
              </Svg>
            </Animated.View>
          </>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: "center",
    justifyContent: "center",
  },
});

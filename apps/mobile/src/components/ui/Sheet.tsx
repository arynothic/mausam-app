import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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

/** Editorial bottom sheet modal with accessible close button and safe-area padding. */
export function Sheet({ visible, onClose, title, closeLabel = "Close", children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={[StyleSheet.absoluteFill, styles.backdrop]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radii.xl,
              borderTopRightRadius: theme.radii.xl,
              borderCurve: "continuous",
              borderTopWidth: StyleSheet.hairlineWidth,
              borderColor: theme.colors.border,
              paddingHorizontal: theme.spacing[5],
              paddingTop: theme.spacing[5],
              paddingBottom: Math.max(theme.spacing[6], insets.bottom + theme.spacing[4]),
            },
          ]}
        >
          <View style={[styles.headerRow, { marginBottom: theme.spacing[3] }]}>
            <ThemedText variant="title2" accessibilityRole="header" style={styles.headerTitle}>
              {title ?? ""}
            </ThemedText>
            <IconButton icon={Icons.X} accessibilityLabel={closeLabel} onPress={onClose} />
          </View>
          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { backgroundColor: "rgba(14, 17, 22, 0.45)" },
  sheet: { maxHeight: "80%" },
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

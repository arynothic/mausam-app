import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";

interface Props {
  visible: boolean;
  onClose: () => void;
  title?: string;
  closeLabel?: string;
  children: ReactNode;
}

/** Lightweight bottom sheet (Modal). Replace with gorhom if we need drag-to-dismiss. */
export function Sheet({ visible, onClose, title, closeLabel = "Close", children }: Props) {
  const theme = useTheme();
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={[StyleSheet.absoluteFill, styles.backdrop]}
          onPress={onClose}
          accessibilityLabel={closeLabel}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radii.xxl,
              borderTopRightRadius: theme.radii.xxl,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderColor: theme.colors.border,
              paddingHorizontal: theme.spacing[5],
              paddingTop: theme.spacing[3],
              paddingBottom: theme.spacing[8],
            },
          ]}
        >
          <View
            style={[
              styles.handle,
              { backgroundColor: theme.colors.border, marginBottom: theme.spacing[4] },
            ]}
          />
          {title ? (
            <ThemedText variant="title2" accessibilityRole="header" style={{ marginBottom: theme.spacing[3] }}>
              {title}
            </ThemedText>
          ) : null}
          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            {children}
          </ScrollView>
          <View style={{ marginTop: theme.spacing[5] }}>
            <Button label={closeLabel} variant="secondary" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: { maxHeight: "82%" },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center" },
  body: { flexGrow: 0 },
});

import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
export const palette = {
  ink: "#172F29",
  green: "#154F43",
  muted: "#50635B",
  paper: "#FAF6EC",
  cream: "#FFFDF8",
  bronze: "#934A28",
  gold: "#FFC58A",
  mint: "#CDE6D6",
  line: "#D7DCD2",
};
const c = palette;
export const css = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.paper },
  shell: { flex: 1, width: "100%", alignSelf: "center", maxWidth: 740 },
  body: { padding: 20, gap: 16, paddingBottom: 42 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  space: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    flexWrap: "wrap",
  },
  hero: { backgroundColor: c.green, borderRadius: 26, padding: 22, gap: 11 },
  card: {
    backgroundColor: c.cream,
    padding: 17,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 20,
    gap: 9,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    color: c.ink,
    letterSpacing: -1.2,
    fontWeight: "800",
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "Georgia",
    }),
  },
  subtitle: { fontSize: 19, fontWeight: "700", color: c.ink },
  label: { fontSize: 15, color: c.ink, fontWeight: "700" },
  small: { fontSize: 14, color: c.muted, lineHeight: 21 },
  tag: { fontSize: 12, fontWeight: "800", letterSpacing: 1.5, color: c.bronze },
  big: {
    fontSize: 42,
    fontWeight: "800",
    color: c.cream,
    letterSpacing: -1.5,
    fontVariant: ["tabular-nums"],
  },
  light: { color: c.cream },
  gold: { color: c.gold },
  input: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#AEBAB1",
    backgroundColor: c.cream,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    color: c.ink,
  },
  pill: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.line,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    backgroundColor: c.cream,
  },
  primary: {
    minHeight: 54,
    padding: 14,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 18,
    backgroundColor: c.green,
  },
  error: { color: "#902E1E", fontSize: 16, fontWeight: "600" },
  line: { height: 1, backgroundColor: c.line },
  bar: {
    height: 8,
    backgroundColor: "#427367",
    borderRadius: 9,
    overflow: "hidden",
  },
});
export function Button({
  title,
  action,
  kind = "main",
  disabled = false,
}: {
  title: string;
  action: () => void;
  kind?: "main" | "soft" | "danger";
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={action}
      style={({ pressed }) => [
        css.primary,
        kind !== "main" && {
          backgroundColor: kind === "soft" ? c.mint : "#FAE3D8",
        },
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      <Text
        style={[
          css.label,
          { fontSize: 16 },
          kind === "main" ? css.light : kind === "danger" ? css.error : null,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Field({
  title,
  value,
  onChange,
  decimal = false,
  long = false,
}: {
  title: string;
  value: string;
  onChange: (s: string) => void;
  decimal?: boolean;
  long?: boolean;
}) {
  return (
    <View style={{ gap: 7 }}>
      <Text style={css.label}>{title}</Text>
      <TextInput
        accessibilityLabel={title}
        value={value}
        onChangeText={onChange}
        keyboardType={decimal ? "decimal-pad" : "default"}
        multiline={long}
        maxLength={long ? 240 : decimal ? 5 : 44}
        style={[
          css.input,
          long && { minHeight: 105, textAlignVertical: "top" },
        ]}
      />
    </View>
  );
}
export function Options<T extends number | string>({
  title,
  values,
  value,
  select,
  display = String,
}: {
  title: string;
  values: T[];
  value: T;
  select: (item: T) => void;
  display?: (item: T) => string;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={css.label}>{title}</Text>
      <View style={[css.row, { gap: 6 }]}>
        {values.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="radio"
            accessibilityLabel={title + ", " + display(item)}
            accessibilityState={{ checked: item === value }}
            onPress={() => select(item)}
            style={[
              css.pill,
              { flexGrow: 1 },
              item === value && { backgroundColor: c.ink, borderColor: c.ink },
            ]}
          >
            <Text style={[css.label, item === value && css.light]}>
              {display(item)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export function Message({ text }: { text: string }) {
  return text ? (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={css.error}
    >
      {text}
    </Text>
  ) : null;
}
export function Cup() {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{
        width: 84,
        height: 80,
        alignItems: "center",
        justifyContent: "flex-end",
      }}
    >
      <View
        style={{
          width: 29,
          height: 32,
          position: "absolute",
          right: 0,
          bottom: 14,
          borderWidth: 6,
          borderRadius: 18,
          borderColor: c.gold,
        }}
      />
      <View
        style={{
          width: 12,
          height: 15,
          backgroundColor: c.mint,
          borderRadius: 20,
          borderTopLeftRadius: 2,
          transform: [{ rotate: "45deg" }],
          marginBottom: 9,
        }}
      />
      <View
        style={{
          width: 62,
          height: 38,
          borderBottomLeftRadius: 29,
          borderBottomRightRadius: 29,
          borderTopLeftRadius: 4,
          borderTopRightRadius: 4,
          backgroundColor: c.gold,
        }}
      />
      <View
        style={{
          height: 5,
          width: 78,
          borderRadius: 4,
          backgroundColor: c.cream,
          marginTop: 4,
        }}
      />
    </View>
  );
}

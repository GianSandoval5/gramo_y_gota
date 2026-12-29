import React from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LabJournal } from "./src/features/brew/data/lab";
import { DiaryStore } from "./src/features/brew/presentation/store";
import { CoffeeApp } from "./src/features/brew/presentation/CoffeeApp";

const base =
  process.env.EXPO_PUBLIC_MOBILELAB_URL ||
  (Platform.OS === "android"
    ? "http://10.0.2.2:4566"
    : "http://127.0.0.1:4566");
const store = new DiaryStore(new LabJournal(base));
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <CoffeeApp store={store} />
    </SafeAreaProvider>
  );
}

// app/(tabs)/_layout.tsx
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import {
    AnimatedBottomTabBar,
    BottomTabBarVisibilityProvider,
} from "../../components/HideOnScrollTabBar";

export default function TabLayout() {
  return (
    <BottomTabBarVisibilityProvider>
      <Tabs
        tabBar={(props) => <AnimatedBottomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: "rgba(15, 23, 42, 0.96)",
            borderTopColor: "transparent",
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 16,
            elevation: 0,
            height: 78,
            borderRadius: 24,
            paddingBottom: 10,
            paddingTop: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 14 },
            shadowOpacity: 0.18,
            shadowRadius: 30,
          },
          tabBarActiveTintColor: "#ede9fe",
          tabBarInactiveTintColor: "#94a3b8",
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
            marginBottom: 4,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Mood",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="emoticon-excited-outline"
                color={color}
                size={size + 2}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="charts"
          options={{
            title: "Insights",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="chart-line"
                color={color}
                size={size + 2}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="history"
          options={{
            title: "History",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="history"
                color={color}
                size={size + 2}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="account-circle-outline"
                color={color}
                size={size + 2}
              />
            ),
          }}
        />
      </Tabs>
    </BottomTabBarVisibilityProvider>
  );
}

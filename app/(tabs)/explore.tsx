import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTabBarAutoHide } from "../../components/HideOnScrollTabBar";
import { API_BASE } from "../../utils/apiConfig";

interface InsightData {
  most_common_mood: string;
  top_trigger: string;
  best_activity: string;
  average_sleep_hours: number;
  positive_moods: number;
  negative_moods: number;
  recommendations: string[];
}

interface Card {
  title: string;
  value: string;
  subtitle: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}

export default function ExploreScreen() {
  const [loading, setLoading] = useState(true);

  const [insights, setInsights] = useState<InsightData | null>(null);

  const [userId, setUserId] = useState<string | null>(null);
  const { onScroll } = useTabBarAutoHide();

  useEffect(() => {
    const getUserId = async () => {
      const id = await AsyncStorage.getItem("user_id");
      setUserId(id);
      if (!id) {
        setLoading(false);
      }
    };
    getUserId();
  }, []);

  useEffect(() => {
    console.log("USER ID:", userId);

    if (userId) {
      fetchInsights();
    }
  }, [userId]);

  const fetchInsights = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/getinsights.php?user_id=${userId}`,
      );

      const data = await response.json();
      console.log("API RESPONSE:", data);

      if (data.status === "success") {
        setInsights(data.insights);
      }
    } catch (error) {
      console.log("Error fetching insights:", error);
    } finally {
      setLoading(false);
    }
  };

  const cards: Card[] = insights
    ? [
        {
          title: "Most Common Mood",
          value: insights.most_common_mood,
          subtitle: "Your dominant emotional state",
          icon: "emoticon-outline",
        },

        {
          title: "Top Trigger",
          value: insights.top_trigger,
          subtitle: "Most common mood trigger",
          icon: "alert-circle-outline",
        },

        {
          title: "Best Activity",
          value: insights.best_activity,
          subtitle: "Activity linked to positive moods",
          icon: "run",
        },

        {
          title: "Average Sleep",
          value: `${insights.average_sleep_hours} hrs`,
          subtitle: "Your average sleep duration",
          icon: "weather-night",
        },

        {
          title: "Positive Moods",
          value: insights.positive_moods.toString(),
          subtitle: "Positive mood entries logged",
          icon: "arrow-up-bold-circle-outline",
        },

        {
          title: "Negative Moods",
          value: insights.negative_moods.toString(),
          subtitle: "Negative mood entries logged",
          icon: "arrow-down-bold-circle-outline",
        },
      ]
    : [];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8b5cf6" />
        <Text style={styles.loadingText}>Loading insights...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      onScroll={onScroll}
      scrollEventThrottle={16}
    >
      {/* Hero Section */}
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Mood Insights Dashboard</Text>

        <Text style={styles.heroText}>
          Analyze emotional patterns, triggers, sleep habits, and activities
          affecting your mental wellness.
        </Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        {cards.map((card) => (
          <View key={card.title} style={styles.statCard}>
            <View style={styles.iconWrapper}>
              <MaterialCommunityIcons
                name={card.icon}
                size={24}
                color="#ede9fe"
              />
            </View>

            <Text style={styles.statLabel}>{card.title}</Text>

            <Text style={styles.statValue}>{card.value}</Text>

            <Text style={styles.statSubtitle}>{card.subtitle}</Text>
          </View>
        ))}
      </View>

      {/* Recommendations Section */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Personalized Recommendations</Text>

        {insights?.recommendations.map((recommendation, index) => (
          <View key={index} style={styles.recommendationItem}>
            <MaterialCommunityIcons
              name="lightbulb-on-outline"
              size={20}
              color="#a78bfa"
              style={{ marginTop: 2 }}
            />

            <Text style={styles.recommendationText}>{recommendation}</Text>
          </View>
        ))}

        <TouchableOpacity style={styles.summaryButton}>
          <Text style={styles.summaryButtonText}>Refresh Insights</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#08101f",
  },

  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: "#08101f",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#cbd5e1",
    marginTop: 12,
    fontSize: 16,
  },

  heroCard: {
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    borderRadius: 28,
    padding: 26,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 30,
    marginBottom: 24,
  },

  heroTitle: {
    color: "#eff2ff",
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 10,
  },

  heroText: {
    color: "#94a3b8",
    fontSize: 16,
    lineHeight: 24,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  statCard: {
    width: "48%",
    backgroundColor: "rgba(15, 23, 42, 0.92)",
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
  },

  iconWrapper: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: "rgba(79, 70, 229, 0.18)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  statLabel: {
    color: "#94a3b8",
    fontSize: 13,
    marginBottom: 8,
  },

  statValue: {
    color: "#eff2ff",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },

  statSubtitle: {
    color: "#cbd5e1",
    fontSize: 14,
    lineHeight: 20,
  },

  summaryCard: {
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 30,
    marginTop: 10,
  },

  summaryTitle: {
    color: "#eff2ff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 20,
  },

  recommendationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 18,
    gap: 12,
  },

  recommendationText: {
    color: "#cbd5e1",
    fontSize: 15,
    lineHeight: 24,
    flex: 1,
  },

  summaryButton: {
    backgroundColor: "#4f46e5",
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 12,
  },

  summaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

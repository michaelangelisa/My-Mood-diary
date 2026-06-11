import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BarChart, LineChart, PieChart } from "react-native-chart-kit";
import { useTabBarAutoHide } from "../../components/HideOnScrollTabBar";
import { API_BASE } from "../../utils/apiConfig";
import { getMoods } from "../../utils/moodApi";

interface Mood {
  id: number;
  mood: string;
  note?: string;
  activity?: string;
  mood_intensity?: string | number;
  sleep_hours?: string | number;
  trigger_reason?: string;
  created_at: string;
}

interface Insights {
  positive_moods: number;
  negative_moods: number;
}

// Function to convert mood string to numeric value
function getMoodValue(mood: string): number {
  const normalized = mood?.toLowerCase().trim() || "";
  if (normalized.includes("stressed")) return 1;
  if (normalized.includes("sad")) return 2;
  if (normalized.includes("neutral")) return 3;
  if (normalized.includes("happy")) return 4;
  if (normalized.includes("excited")) return 5;
  return 3; // default to neutral
}

// Function to format time from ISO string
function formatTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return "N/A";
  }
}

export default function ChartsScreen() {
  const [moods, setMoods] = useState<Mood[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const { onScroll } = useTabBarAutoHide();

  useEffect(() => {
    (async () => {
      try {
        const data = await getMoods();
        setMoods(data);
        const user_id = await AsyncStorage.getItem("user_id");
        if (!user_id) {
          throw new Error("Missing user id");
        }

        const insightsResponse = await fetch(
          `${API_BASE}/getinsights.php?user_id=${encodeURIComponent(user_id)}`,
        );
        const insightsJson = await insightsResponse.json();
        if (insightsJson.status === "success") {
          setInsights(insightsJson.insights);
        }
      } catch (error) {
        console.error(error);
        Alert.alert("Error", "Failed to load chart data");
      }
    })();
  }, []);

  if (moods.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No moods to display yet</Text>
      </View>
    );
  }

  const moodCategories = ["Sad", "Stressed", "Neutral", "Happy", "Excited"];
  const frequencyMap: Record<string, number> = {
    Sad: 0,
    Stressed: 0,
    Neutral: 0,
    Happy: 0,
    Excited: 0,
  };

  moods.forEach((mood) => {
    const normalized = mood.mood?.toLowerCase().trim();
    if (normalized?.includes("happy")) frequencyMap.Happy += 1;
    else if (normalized?.includes("excited")) frequencyMap.Excited += 1;
    else if (normalized?.includes("sad")) frequencyMap.Sad += 1;
    else if (normalized?.includes("stressed")) frequencyMap.Stressed += 1;
    else if (normalized?.includes("neutral")) frequencyMap.Neutral += 1;
  });

  const barData = {
    labels: moodCategories,
    datasets: [
      {
        data: moodCategories.map((category) => frequencyMap[category]),
      },
    ],
  };

  const positiveCount =
    insights?.positive_moods ??
    moods.filter((m) =>
      ["happy", "excited", "calm"].some((value) =>
        m.mood?.toLowerCase().includes(value),
      ),
    ).length;
  const negativeCount =
    insights?.negative_moods ??
    moods.filter((m) =>
      ["sad", "angry", "stressed"].some((value) =>
        m.mood?.toLowerCase().includes(value),
      ),
    ).length;

  const pieData = [
    {
      name: "Positive",
      count: positiveCount,
      color: "#22c55e",
      legendFontColor: "#e2e8f0",
      legendFontSize: 14,
    },
    {
      name: "Negative",
      count: negativeCount,
      color: "#ef4444",
      legendFontColor: "#e2e8f0",
      legendFontSize: 14,
    },
  ].filter((slice) => slice.count > 0);

  // Prepare data for line chart (mood over time)
  const sortedMoods = [...moods].sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );

  // Limit to last 24 moods or all if less than 24
  const limitedMoods = sortedMoods.slice(-24);

  const lineChartData = {
    labels: limitedMoods.map((mood) => formatTime(mood.created_at)),
    datasets: [
      {
        data: limitedMoods.map((mood) => getMoodValue(mood.mood)),
        color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      onScroll={onScroll}
      scrollEventThrottle={16}
    >
      <Text style={styles.header}>Mood frequency</Text>
      <BarChart
        data={barData}
        width={Dimensions.get("window").width - 32}
        height={300}
        fromZero
        yAxisLabel=""
        yAxisSuffix=""
        chartConfig={chartConfig}
        style={styles.chart}
        showValuesOnTopOfBars
      />

      <Text style={styles.header}>Mood over time</Text>
      {limitedMoods.length > 0 ? (
        <LineChart
          data={lineChartData}
          width={Dimensions.get("window").width - 32}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            ...chartConfig,
            decimalPlaces: 0,
          }}
          style={styles.chart}
          bezier
          segments={4}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No mood data available.</Text>
        </View>
      )}

      <Text style={styles.moodLegend}>
        1: Stressed • 2: Sad • 3: Neutral • 4: Happy • 5: Excited
      </Text>

      <Text style={styles.header}>Positive vs Negative moods</Text>
      {pieData.length > 0 ? (
        <PieChart
          data={pieData}
          width={Dimensions.get("window").width - 32}
          height={250}
          chartConfig={chartConfig}
          accessor="count"
          backgroundColor="transparent"
          paddingLeft="15"
          center={[0, 0]}
          absolute
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No mood insight data available.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const chartConfig = {
  backgroundGradientFrom: "#0b1224",
  backgroundGradientTo: "#08101f",
  color: (opacity = 1) => `rgba(79, 70, 229, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(226, 232, 255, ${opacity})`,
  decimalPlaces: 0,
  propsForBackgroundLines: {
    stroke: "rgba(148, 163, 184, 0.12)",
  },
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#08101f" },
  content: { paddingTop: 24, paddingBottom: 24, alignItems: "center" },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyText: {
    fontSize: 18,
    color: "#94a3b8",
    textAlign: "center",
  },
  header: {
    width: "100%",
    color: "#eff2ff",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 14,
    marginLeft: 16,
  },
  chart: {
    borderRadius: 24,
    marginBottom: 28,
    backgroundColor: "rgba(15, 23, 42, 0.95)",
  },
  moodLegend: {
    color: "#94a3b8",
    fontSize: 12,
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 16,
  },
});

import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { useRoute } from "@react-navigation/native";
import { format } from "date-fns";
import api from "../../services/api";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ClientProjectsScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { userId } = route.params;

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.companies.getProjectsByUser(userId);
        setProjects(response);
      } catch (err) {
        console.error("Error loading client projects:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [userId]);

  const renderProject = ({ item }) => (
    <TouchableOpacity
        onPress={() => navigation.navigate("ProjectTrackerScreen", { project: item, userRole: "owner" })}
    >
        <View style={styles.projectCard}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>Client: {item.client_name}</Text>
        <Text style={styles.subtitle}>Téléphone: {item.client_phone}</Text>
        <View style={styles.milestonesRow}>
            {item.milestones.slice(0, 3).map((m, idx) => (
            <View key={idx} style={[styles.bubble, m.done && styles.bubbleDone]}>
                <Text style={[styles.day, m.done && styles.textDone]}>
                {format(new Date(m.date), "d")}
                </Text>
                <Text style={[styles.month, m.done && styles.textDone]}>
                {format(new Date(m.date), "MMM")}
                </Text>
            </View>
            ))}
            {item.milestones.length > 3 && <Text style={styles.more}>...</Text>}
        </View>
        </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.screenTitle}>Mes Projets</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#8B4513" />
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(item) => item.id}
          renderItem={renderProject}
          contentContainerStyle={{ padding: 20 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF5EC" },
  screenTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8B4513",
    textAlign: "center",
    marginVertical: 20,
  },
  projectCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  title: { fontSize: 18, fontWeight: "bold", color: "#8B4513" },
  subtitle: { fontSize: 14, color: "#333" },
  milestonesRow: { flexDirection: "row", marginTop: 10, gap: 8 },
  bubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  bubbleDone: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
  },
  day: { fontSize: 10, fontWeight: "bold", color: "#333" },
  month: { fontSize: 8, color: "#333" },
  textDone: { color: "#fff" },
  more: { fontSize: 18, color: "#999", fontWeight: "bold" },
});

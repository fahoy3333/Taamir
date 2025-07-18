import { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguage } from "../../context/LanguageContext";
import { format } from "date-fns";
import api from "../../services/api";
import { Ionicons } from "@expo/vector-icons";

export default function CompanyDashboardScreen() {
  const navigation = useNavigation();
  const { t } = useLanguage();

  const [projectName, setProjectName] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [projects, setProjects] = useState([]);

  useFocusEffect(
    useCallback(() => {
      fetchProjects();
    }, [])
  );

  const fetchProjects = async () => {
    try {
      console.log("🔄 Fetching company projects...");
      const fetched = await api.companies.getCompanyProjects();
      setProjects(fetched);
    } catch (error) {
      console.error("Error fetching projects:", error.message);
    }
  };

  const addProject = async () => {
    if (!projectName.trim() || !clientName.trim() || !clientPhone.trim())
      return;

    try {
      const matchedUser = await api.companies.getUserByPhone(
        clientPhone.trim()
      );
<<<<<<< HEAD
=======

>>>>>>> b527d1ca254578e6a5d5e432970c9afcee78dfc6
      if (!matchedUser) {
        Alert.alert(
          "Erreur",
          "Aucun utilisateur trouvé avec ce numéro de téléphone."
        );
        return;
      }

      const today = new Date();

      const milestoneDates = [
        format(today, "yyyy-MM-dd"),
        format(
          new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
          "yyyy-MM-dd"
        ),
        format(
          new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000),
          "yyyy-MM-dd"
        ),
      ];

      const projectPayload = {
        title: projectName,
        client_name: clientName,
        client_phone: clientPhone,
        milestones: [
<<<<<<< HEAD
          { title: "Kickoff Meeting", date: milestoneDates[0], done: false },
          { title: "Development Phase", date: milestoneDates[1], done: false },
          {
            title: "Delivery & Feedback",
=======
          {
            title: "Réunion de lancement",
            date: milestoneDates[0],
            done: false,
          },
          {
            title: "Phase de développement",
            date: milestoneDates[1],
            done: false,
          },
          {
            title: "Livraison et retour",
>>>>>>> b527d1ca254578e6a5d5e432970c9afcee78dfc6
            date: milestoneDates[2],
            done: false,
          },
        ],
      };

      const created = await api.companies.createProject(projectPayload);

      setProjects((prev) => [...prev, created]);
      setProjectName("");
      setClientName("");
      setClientPhone("");
    } catch (error) {
      console.error("Error creating project:", error.message);
      Alert.alert("Erreur", "Impossible de créer le projet.");
    }
  };

  const handleOpenProject = (project) => {
    navigation.navigate("ProjectTrackerScreen", { project });
  };

  const confirmDelete = (projectId) => {
    Alert.alert(
      "Confirmation",
      "Êtes-vous sûr de vouloir supprimer ce projet définitivement ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => deleteProject(projectId),
        },
      ]
    );
  };

  const deleteProject = async (projectId) => {
    try {
      await api.companies.deleteProject(projectId);
      setProjects((prev) => prev.filter((proj) => proj.id !== projectId));
    } catch (error) {
      console.error("Error deleting project:", error.message);
      Alert.alert("Erreur", "Impossible de supprimer le projet.");
    }
  };

  const renderProjectCard = ({ item }) => (
    <View style={styles.projectCardWrapper}>
      <TouchableOpacity
        style={styles.projectCard}
        onPress={() => handleOpenProject(item)}
      >
        <Text style={styles.projectName}>{item.title}</Text>
        <Text style={styles.projectClient}>
          {t("Client")}: {item.client_name}
        </Text>
        <Text style={styles.projectPhone}>
          {t("Numéro de téléphone")}: {item.client_phone}
        </Text>
        <View style={styles.previewLine}>
          {item.milestones.slice(0, 3).map((m, idx) => (
            <View
              key={idx}
              style={[styles.milestoneBubble, m.done && styles.milestoneDone]}
            >
              <Text style={[styles.dateText, m.done && styles.dateTextDone]}>
                {format(new Date(m.date), "d")}
              </Text>
              <Text style={[styles.monthText, m.done && styles.dateTextDone]}>
                {format(new Date(m.date), "MMM")}
              </Text>
            </View>
          ))}
          {item.milestones.length > 3 && (
            <Text style={styles.moreMilestones}>...</Text>
          )}
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmDelete(item.id)}
        >
          <Ionicons name="trash" size={20} color="#fff" />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <FlatList
          data={projects}
          keyExtractor={(item) => item.id}
          renderItem={renderProjectCard}
          ListHeaderComponent={
            <View style={styles.scroll}>
              <Text style={styles.title}>{t("companyDashboard")}</Text>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {t("Créer un nouveau projet")}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder={t("projectName")}
                  value={projectName}
                  onChangeText={setProjectName}
                />
                <TextInput
                  style={styles.input}
                  placeholder={t("clientName")}
                  value={clientName}
                  onChangeText={setClientName}
                />
                <TextInput
                  style={styles.input}
                  placeholder={t("Numéro de téléphone du client")}
                  keyboardType="phone-pad"
                  value={clientPhone}
                  onChangeText={setClientPhone}
                />
                <TouchableOpacity style={styles.button} onPress={addProject}>
                  <Text style={styles.buttonText}>{t("addProject")}</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.sectionTitle}>{t("Vos projets:")}</Text>
              {projects.length === 0 && (
                <Text style={styles.noProjects}>
                  {t("Aucun projet pour le moment")}
                </Text>
              )}
            </View>
          }
          contentContainerStyle={styles.scroll}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF5EC" },
  scroll: { padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8B4513",
    marginBottom: 15,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#8B4513",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
  },
  button: {
    backgroundColor: "#8B4513",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 10,
    color: "#8B4513",
    right: 20,
  },
  noProjects: {
    color: "#777",
    fontStyle: "italic",
    textAlign: "center",
    top: 100,
  },
  projectCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  projectName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8B4513",
    marginBottom: 5,
  },
  projectClient: { fontSize: 14, color: "#444", marginBottom: 10 },
  projectPhone: { fontSize: 13, color: "#666", marginBottom: 10 },
  previewLine: { flexDirection: "row", alignItems: "center", gap: 6 },
  milestoneBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  milestoneDone: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
  },
  dateText: { fontSize: 10, fontWeight: "bold", color: "#333" },
  monthText: { fontSize: 8, color: "#333" },
  dateTextDone: { color: "#fff" },
  moreMilestones: {
    marginLeft: 8,
    color: "#999",
    fontSize: 18,
    fontWeight: "bold",
  },
  projectCardWrapper: {
    marginBottom: 15,
    position: "relative",
  },
  deleteButton: {
    position: "absolute",
    bottom: 13,
    right: 10,
    backgroundColor: "#FF6B6B",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
/*     shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2, */
  },
});

import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Linking,
  ScrollView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useLanguage } from "../../context/LanguageContext";

export default function CompanyDashboardScreen() {
  const { t } = useLanguage();
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [projectProgress, setProjectProgress] = useState("");
  const [clients, setClients] = useState([]);
  const [clientName, setClientName] = useState("");

  const addProject = () => {
    if (!projectName.trim()) return;
    setProjects([...projects, { id: Date.now().toString(), name: projectName, progress: projectProgress }]);
    setProjectName("");
    setProjectProgress("");
  };

  const addClient = () => {
    if (!clientName.trim()) return;
    setClients([...clients, { id: Date.now().toString(), name: clientName }]);
    setClientName("");
  };

  const openWhatsApp = () => {
    Linking.openURL("https://wa.me/+212723073617");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t("companyDashboard")}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("addProject")}</Text>
          <TextInput
            style={styles.input}
            placeholder={t("projectName")}
            value={projectName}
            onChangeText={setProjectName}
          />
          <TextInput
            style={styles.input}
            placeholder={t("projectProgress")}
            value={projectProgress}
            onChangeText={setProjectProgress}
          />
          <TouchableOpacity style={styles.button} onPress={addProject}>
            <Text style={styles.buttonText}>{t("addProject")}</Text>
          </TouchableOpacity>
          <FlatList
            data={projects}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.listItem}>
                <Text style={styles.listText}>
                  {item.name} - {item.progress}
                </Text>
              </View>
            )}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("clients")}</Text>
          <TextInput
            style={styles.input}
            placeholder={t("clientName")}
            value={clientName}
            onChangeText={setClientName}
          />
          <TouchableOpacity style={styles.button} onPress={addClient}>
            <Text style={styles.buttonText}>{t("addClient")}</Text>
          </TouchableOpacity>
          <FlatList
            data={clients}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.listItem}>
                <Text style={styles.listText}>{item.name}</Text>
              </View>
            )}
          />
        </View>

        <TouchableOpacity style={styles.payButton} onPress={openWhatsApp}>
          <Feather name="message-circle" size={20} color="#fff" />
          <Text style={[styles.buttonText, { marginLeft: 8 }]}> {t("payViaWhatsapp")}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Linking, ActivityIndicator } from "react-native";
import { useLanguage } from "../../context/LanguageContext";
import api from "../../services/api";

export default function CompanyDashboardScreen() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await api.orders.getAll();
        setOrders(Array.isArray(data) ? data : data?.orders || []);
      } catch (error) {
        console.error("Error fetching orders", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.orderCard}>
      <Text style={styles.orderTitle}>{isArabic ? "طلب" : "Commande"} #{item.id}</Text>
      <Text style={styles.orderStatus}>
        {isArabic ? "الحالة" : "Statut"}: {item.status}
      </Text>
    </View>
  );

  const openWhatsApp = () => {
    const url = "https://wa.me/212723073617";
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.payButton} onPress={openWhatsApp}>
        <Text style={styles.payText}>{isArabic ? "الدفع عبر واتساب" : "Payer via WhatsApp"}</Text>
      </TouchableOpacity>
      {loading ? (
        <ActivityIndicator size="large" color="#8B4513" />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF5EC",
  },
  scroll: {
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#8B4513",
    marginBottom: 10,
  },
  section: {
    marginBottom: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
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
    marginBottom: 10,
  },
  payButton: {
    flexDirection: "row",
    backgroundColor: "#25D366",
    padding: 15,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
  listItem: {
    paddingVertical: 8,
  },
  listText: {
    color: "#333",

    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  payButton: {
    backgroundColor: "#25D366",
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: "center",
  },
  payText: {
    color: "#fff",
    fontWeight: "bold",
  },
  list: {
    paddingBottom: 40,
  },
  orderCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  orderTitle: {
    fontWeight: "bold",
    marginBottom: 5,
  },
  orderStatus: {
    color: "#555",
  },
});

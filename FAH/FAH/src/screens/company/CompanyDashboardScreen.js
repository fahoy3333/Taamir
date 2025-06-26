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

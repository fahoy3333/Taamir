"use client";

import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  FlatList,
  ActivityIndicator,
  Text,
  StyleSheet,
  Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import api from "../../services/api";
import Header from "../../components/ui/Header";
import CompanyCard from "../../components/company/CompanyCard";
import BottomNavigation from "../../components/BottomNavigation";

export default function CompaniesScreen() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const route = useRoute();

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        console.log("📦 Fetching all companies...");
        const response = await api.admin.companies.getAll();
        setCompanies(response || []);
      } catch (error) {
        console.error("❌ Failed to fetch companies:", error.message);
        Alert.alert(
          "Erreur",
          "Impossible de charger les entreprises. Veuillez réessayer plus tard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const handleCompanyPress = (company) => {
    if (!company?.id || !route.params?.categoryId) {
      Alert.alert("Erreur", "Informations manquantes pour naviguer.");
      return;
    }

    navigation.navigate("Products", {
      companyId: company.id,
      categoryId: route.params.categoryId,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Entreprises" showBackButton />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Chargement des entreprises...</Text>
        </View>
      ) : (
        <FlatList
          data={companies}
          keyExtractor={(item) => item.id?.toString() || Math.random()}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <CompanyCard
              company={item}
              onPress={() => handleCompanyPress(item)}
            />
          )}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Aucune entreprise trouvée</Text>
            </View>
          )}
        />
      )}

      <BottomNavigation activeTab="Home" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    backgroundColor: "#F9F9F9",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
});

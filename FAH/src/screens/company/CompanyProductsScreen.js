import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Image,
  Platform,
  Dimensions,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons"; // ✅ Import vector icons
import api from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 40;

export default function CompanyProductsScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { category } = route.params || {};
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompanyId, setSelectedCompanyId] = useState(null); // Track selected company
  const { t, language } = useLanguage();

  const getLogo = (name) => {
    const map = {
      ITAP: require("../../../assets/companies/ITAP.png"),
      Bitulife: require("../../../assets/companies/Bitulife.png"),
      Afriflex: require("../../../assets/companies/Afriflex.png"),
      Comarbois: require("../../../assets/companies/Comarbois.png"),
      Robelbois: require("../../../assets/companies/Robelbois.png"),
      Sicotrem: require("../../../assets/companies/Sicotrem.png"),
      Intersig: require("../../../assets/companies/Intersig.png"),
      Cimag: require("../../../assets/companies/Cimag.png"),
      "Rivera metal": require("../../../assets/companies/RiveraMetal.png"),
      Orobrique: require("../../../assets/companies/Orobrique.png"),
      "Briqueterie Bati Chaouia": require("../../../assets/companies/BriqueterieBatiChaouia.png"),
      "LafargeHolcim Maroc": require("../../../assets/companies/LafargeHolcimMaroc.png"),
      "Ciment de l'Atlas": require("../../../assets/companies/CimentAtlas.png"),
      Somasteel: require("../../../assets/companies/Somasteel.png"),
      Sonasid: require("../../../assets/companies/Sonasid.png"),
      "COLLE TISSIR": null, // Replace icon.png with vector icon
      Segra: null, // Replace icon.png with vector icon
      Stjf: null, // Replace icon.png with vector icon
      Socoreg: null, // Replace icon.png with vector icon
      "Big wood": null, // Replace icon.png with vector icon
      Sodisbois: null, // Replace icon.png with vector icon
      "Service acier": null, // Replace icon.png with vector icon
      Solabrique: null, // Replace icon.png with vector icon
      "Riva industrie": null, // Replace icon.png with vector icon
      "Universal Industrial Steel": null, // Replace icon.png with vector icon
      "Univers Acier": null, // Replace icon.png with vector icon
    };

    const logo = map[name];
    if (logo) {
      return <Image source={logo} style={styles.logo} resizeMode="contain" />;
    }

    return (
      <MaterialCommunityIcons
        name="office-building"
        size={40}
        color="#8B4513"
      />
    ); // Use a vector icon for missing logos
  };

  useEffect(() => {
    if (!category) {
      Alert.alert(t("error"), t("missingCategoryData"));
      navigation.goBack();
      return;
    }
    fetchCompanies();
  }, [category]);

  const fetchCompanies = async () => {
    try {
      const response = await api.companies.getByCategory(category.id);
      const data = Array.isArray(response) ? response : response?.data;

      if (data && data.length > 0) {
        setCompanies(data);
      } else {
        setCompanies([]);
      }
    } catch (error) {
      console.error("❌ Error fetching companies:", error.message);
      Alert.alert(t("error"), t("fetchCompaniesError"));
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyPress = (company) => {
    if (!company?.id) {
      Alert.alert(t("error"), t("missingNavigationData"));
      return;
    }
    setSelectedCompanyId(company.id); // Set the selected company ID
    navigation.navigate("Products", { company, category });
  };

  const renderCompanyItem = ({ item }) => {
    const logo = getLogo(item.name);
    const gradientColors = ["#F3E8DB", "#E5D5C5"]; // Light brown gradient for all buttons

    return (
      <TouchableOpacity
        style={styles.companyCard}
        onPress={() => handleCompanyPress(item)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={gradientColors}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.cardContent}>
            <View style={styles.logoContainer}>{logo}</View>
            <View style={styles.companyInfo}>
              <Text style={styles.companyName} numberOfLines={2}>
                {item.name}
              </Text>
              <View style={styles.arrowContainer}>
                <Feather name="chevron-right" size={20} color="#8B4513" />
              </View>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View
          style={[
            styles.header,
            { marginTop: Platform.OS === "android" ? 40 : 0 },
          ]}
        >
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{t("companies")}</Text>
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#A6522B" />
          <Text style={styles.loadingText}>{t("loadingCompanies")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const ListHeaderComponent = () => (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={["#FFFFFF", "#FFF5EC"]}
        style={styles.welcomeSection}
      >
        <Text style={styles.welcomeText}>
          Découvrez les <Text style={styles.nameText}>entreprises</Text>
        </Text>
        <Text style={styles.subtitleText}>
          Explorez notre sélection d'entreprises dans la catégorie{" "}
          {category?.name}
        </Text>
      </LinearGradient>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={[
          styles.header,
          { marginTop: Platform.OS === "android" ? 40 : 0 },
        ]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Feather
              name={language === "ar" || language === "ma" ? "arrow-right" : "arrow-left"}
              size={24}
              color="#8B4513"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Entreprises</Text>
        </View>
      </View>

      <FlatList
        data={companies}
        renderItem={renderCompanyItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={ListHeaderComponent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t("noCompaniesFound")}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E5D5C5", // Desert (light brown)
  },
  header: {
    backgroundColor: "#A47551", // Tawny (brown)
    paddingBottom: 15,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF", // White text
    marginLeft: 15,
  },
  backButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#D9C2A5", // Biscotti
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContainer: {
    padding: 20,
  },
  welcomeSection: {
    marginBottom: 20,
    padding: 25,
    borderRadius: 20,
    backgroundColor: "#F3E8DB", // Hazelnut
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  welcomeText: {
    fontSize: 24,
    color: "#594039", // Dark brown
    marginBottom: 8,
  },
  nameText: {
    color: "#A47551", // Tawny
    fontWeight: "bold",
  },
  subtitleText: {
    fontSize: 16,
    color: "#7D6B63", // Medium brown
    lineHeight: 24,
  },
  listContainer: {
    padding: 20,
    paddingBottom: 30,
  },
  companyCard: {
    width: CARD_WIDTH,
    height: 100,
    marginBottom: 20,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  cardGradient: {
    flex: 1,
    padding: 15,
  },
  cardContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  logoContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FFFFFF", // White background
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logo: {
    width: 50,
    height: 50,
  },
  companyInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  companyName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#A47551", // Tawny
    marginRight: 10,
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.5)", // Semi-transparent white
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E5D5C5", // Desert
  },
  loadingText: {
    marginTop: 15,
    fontSize: 18,
    color: "#A47551", // Tawny
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: "#A47551", // Tawny
    textAlign: "center",
    fontWeight: "500",
  },
});

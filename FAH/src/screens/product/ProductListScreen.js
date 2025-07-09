import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Platform,
  Dimensions, // ✅ Ensure Dimensions is imported
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import { useLanguage } from "../../context/LanguageContext";
import api from "../../services/api";
import ProductItem from "../../components/product/ProductItem";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 32;

export default function ProductListScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { company, category } = route.params || {};
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { t, language } = useLanguage();
  const isArabic = language === "ar" || language === "ma";

  useEffect(() => {
    if (!company || !category) {
      Alert.alert(t("error"), t("missingCompanyOrCategory"));
      navigation.goBack();
      return;
    }
    fetchProducts();
  }, [company, category, t]);

  const fetchProducts = async () => {
    try {
      console.log(
        "📦 Fetching products for company and category:",
        company.id,
        category.id
      );
      const response = await api.products.getByCompanyAndCategory(
        company.id,
        category.id
      );
      console.log("✅ Products fetched:", response);
      setProducts(response);
    } catch (error) {
      console.error("❌ Error fetching products:", error);
      Alert.alert(t("error"), t("fetchProductsError"));
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product, selectedQuantity, notes = "") => {
    const quantity =
      !isNaN(Number(selectedQuantity)) && Number(selectedQuantity) > 0
        ? Number(selectedQuantity)
        : 1;

    addToCart({
      productId: product.id,
      productName:
        language === "ar" || language === "ma"
          ? product.name_ar || product.name || ""
          : product.name_fr || product.name || "", // ✅ Use multilingual fields
      price: Number(product.price),
      company: company.name,
      categoryId: category.id,
      quantity: quantity,
      notes: typeof notes === "string" ? notes : "",
    });

    Alert.alert(t("added"), t("productAdded"));
  };

  const navigateToCart = () => {
    try {
      navigation.navigate("CartScreen");
    } catch (error) {
      console.error("❌ Navigation to CartScreen failed:", error);
      Alert.alert(t("error"), t("navigateToCartError"));
    }
  };

  const renderProductItem = ({ item }) => {
    try {
      if (!item || (!item.name && !item.name_fr && !item.name_ar)) {
        console.warn("⚠️ Suppressed invalid product:", item);
        return null;
      }

      return (
        <ProductItem
          product={{
            ...item,
            stock: language === "ar" || language === "ma" ? "متوفر" : "Disponible", // ✅ Show stock in Arabic or French
          }}
          onAdd={(product, quantity, notes) =>
            handleAddToCart(product, quantity, notes)
          }
          allowQuantityInput
        />
      );
    } catch (error) {
      console.warn(
        "⚠️ Suppressed error rendering product item:",
        error.message
      );
      return null;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={["#FAE9DD", "#FFF5EC"]}
          style={[
            styles.header,
            { marginTop: Platform.OS === "android" ? 40 : 0 },
          ]}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Feather
                name={isArabic ? "arrow-right" : "arrow-left"}
                size={24}
                color="#8B4513"
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {isArabic ? company.name_ar : company.name_fr || company.name}
            </Text>
          </View>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>
            {isArabic ? "جارٍ تحميل المنتجات..." : "Chargement des produits..."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={["#FAE9DD", "#FFF5EC"]}
        style={[
          styles.header,
          { marginTop: Platform.OS === "android" ? 40 : 0 },
        ]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Feather
              name={isArabic ? "arrow-right" : "arrow-left"}
              size={24}
              color="#8B4513"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isArabic ? company.name_ar : company.name_fr || company.name}
          </Text>
          <TouchableOpacity style={styles.cartButton} onPress={navigateToCart}>
            <Feather name="shopping-cart" size={24} color="#8B4513" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <FlatList
        data={products}
        keyExtractor={(item, index) => item?.id?.toString() || index.toString()}
        renderItem={renderProductItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={() => (
          <View style={styles.headerContainer}>
            <LinearGradient
              colors={["#FFFFFF", "#FFF5EC"]}
              style={styles.welcomeSection}
            >
              <Text style={styles.welcomeText}>
                {isArabic ? "اكتشف" : "Découvrez"}{" "}
                <Text style={styles.nameText}>
                  {isArabic ? "منتجاتنا" : "nos produits"}
                </Text>
              </Text>
              <Text style={styles.subtitleText}>
                {isArabic
                  ? `استكشف منتجات ${company.name_ar || company.name}`
                  : `Explorez les produits de ${
                      company.name_fr || company.name
                    }`}
              </Text>
            </LinearGradient>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Feather name="package" size={64} color="#8B4513" />
            </View>
            <Text style={styles.emptyText}>
              {isArabic ? "لم يتم العثور على منتجات" : "Aucun produit trouvé"}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    paddingBottom: 15,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    backgroundColor: "#8B4513",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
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
  backButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#D3D3D3",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8B4513",
    marginLeft: 15,
  },
  cartButton: {
    marginLeft: "auto",
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#D3D3D3",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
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
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  welcomeText: {
    fontSize: 24,
    color: "#594039",
    marginBottom: 8,
  },
  nameText: {
    color: "#8B4513",
    fontWeight: "bold",
  },
  subtitleText: {
    fontSize: 16,
    color: "#7D6B63",
    lineHeight: 24,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    marginTop: 15,
    fontSize: 18,
    color: "#8B4513",
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    paddingTop: 60,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#D3D3D3",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  emptyText: {
    fontSize: 18,
    color: "#8B4513",
    textAlign: "center",
    fontWeight: "500",
  },
});

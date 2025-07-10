import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Platform,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import api from "../../../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

const MATERIAL_TYPES = {
  CEMENT: "Ciment",
  STEEL: "Acier",
  BRICKS: "Briques",
  AGGREGATE: "Agrégats",
  SAND: "Sable",
  WOOD: "Bois",
};

const MATERIAL_SPECIFICATIONS = {
  CEMENT: ["Type", "Classe de résistance", "Temps de prise"],
  STEEL: ["Grade", "Diamètre", "Longueur"],
  BRICKS: ["Type", "Dimensions", "Résistance à la compression"],
  AGGREGATE: ["Taille", "Type", "Grade"],
  SAND: ["Type", "Taille des grains", "Propreté"],
  WOOD: ["Type", "Grade", "Traitement"],
};

const MATERIAL_UNITS = [
  { id: "BAGS", value: "sacs" },
  { id: "TONS", value: "tonnes" },
  { id: "CUBIC_METERS", value: "m³" },
  { id: "PIECES", value: "pcs" },
  { id: "SQUARE_METERS", value: "m²" },
  { id: "KILOGRAMS", value: "kg" },
];

export default function AddProductScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [productData, setProductData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    unit: "",
    categoryId: "",
    companyId: "",
    image: null,
    specifications: new Map(),
    materialType: "",
  });

  const [specFields, setSpecFields] = useState([]);

  useEffect(() => {
    fetchCategoriesAndCompanies();
  }, []);

  useEffect(() => {
    if (productData.materialType) {
      setSpecFields(MATERIAL_SPECIFICATIONS[productData.materialType] || []);
    }
  }, [productData.materialType]);

  const fetchCategoriesAndCompanies = async () => {
    try {
      const [categoriesResponse, companiesResponse] = await Promise.all([
        api.admin.categories.getAll(),
        api.admin.companies.getAll(),
      ]);

      console.log("Categories:", categoriesResponse.categories);
      console.log("Companies:", companiesResponse.companies);

      setCategories(categoriesResponse.categories || []);
      setCompanies(companiesResponse.companies || []);
    } catch (error) {
      console.error("❌ Failed to fetch categories and companies:", error);
      Alert.alert("Erreur", "Impossible de charger les données nécessaires.");
    } finally {
      setInitialLoading(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProductData({ ...productData, image: result.assets[0].uri });
    }
  };

  const updateSpecification = (field, value) => {
    const newSpecs = new Map(productData.specifications);
    newSpecs.set(field, value);
    setProductData({
      ...productData,
      specifications: newSpecs,
    });
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setProductData((prev) => ({
      ...prev,
      categoryId: category._id,
    }));
  };

  const handleCompanySelect = (company) => {
    setSelectedCompany(company);
    setProductData((prev) => ({
      ...prev,
      companyId: company._id,
    }));
  };

  const handleSave = async () => {
    if (!productData.name.trim()) {
      Alert.alert("Erreur", "Le nom du matériau est requis.");
      return;
    }

    if (!productData.price || isNaN(productData.price)) {
      Alert.alert("Erreur", "Le prix doit être un nombre valide.");
      return;
    }

    if (!selectedCategory) {
      Alert.alert("Erreur", "Veuillez sélectionner une catégorie.");
      return;
    }

    if (!selectedCompany) {
      Alert.alert("Erreur", "Veuillez sélectionner une entreprise.");
      return;
    }

    if (!productData.unit) {
      Alert.alert("Erreur", "Veuillez sélectionner une unité de mesure.");
      return;
    }

    if (!productData.materialType) {
      Alert.alert("Erreur", "Veuillez sélectionner un type de matériau.");
      return;
    }

    setLoading(true);
    try {
      const dataToSend = {
        name: productData.name,
        description: productData.description,
        price: parseFloat(productData.price),
        stock: parseInt(productData.stock) || 0,
        unit: productData.unit,
        categoryId: selectedCategory._id,
        companyId: selectedCompany._id,
        image: productData.image,
        specifications: Object.fromEntries(productData.specifications),
        materialType: productData.materialType,
      };

      console.log("Sending data:", dataToSend);

      await api.admin.products.create(dataToSend);
      Alert.alert("Succès", "Matériau créé avec succès !");
      navigation.goBack();
    } catch (error) {
      console.error("❌ Failed to create product:", error);
      Alert.alert("Erreur", "Impossible de créer le matériau.");
    } finally {
      setLoading(false);
    }
  };

  const renderUnitSelector = () => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>Unité de mesure</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipContainer}
      >
        {MATERIAL_UNITS.map((unit) => (
          <TouchableOpacity
            key={unit.id}
            style={[
              styles.chip,
              productData.unit === unit.value && styles.chipSelected,
            ]}
            onPress={() => setProductData({ ...productData, unit: unit.value })}
          >
            <Text
              style={[
                styles.chipText,
                productData.unit === unit.value && styles.chipTextSelected,
              ]}
            >
              {unit.value}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderMaterialTypeSelector = () => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>Type de matériau</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipContainer}
      >
        {Object.entries(MATERIAL_TYPES).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.chip,
              productData.materialType === key && styles.chipSelected,
            ]}
            onPress={() =>
              setProductData({ ...productData, materialType: key })
            }
          >
            <Text
              style={[
                styles.chipText,
                productData.materialType === key && styles.chipTextSelected,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderCategorySelector = () => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>Catégorie</Text>
      {categories.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>Aucune catégorie disponible</Text>
          <TouchableOpacity
            style={styles.emptyStateButton}
            onPress={() => navigation.navigate("AdminCategories")}
          >
            <Text style={styles.emptyStateButtonText}>
              Ajouter une catégorie
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipContainer}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category._id}
              style={[
                styles.chip,
                selectedCategory?._id === category._id && styles.chipSelected,
              ]}
              onPress={() => handleCategorySelect(category)}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedCategory?._id === category._id &&
                    styles.chipTextSelected,
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );

  const renderCompanySelector = () => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>Entreprise</Text>
      {companies.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>
            Aucune entreprise disponible
          </Text>
          <TouchableOpacity
            style={styles.emptyStateButton}
            onPress={() => navigation.navigate("AdminCompanies")}
          >
            <Text style={styles.emptyStateButtonText}>
              Ajouter une entreprise
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipContainer}
        >
          {companies.map((company) => (
            <TouchableOpacity
              key={company._id}
              style={[
                styles.chip,
                selectedCompany?._id === company._id && styles.chipSelected,
              ]}
              onPress={() => handleCompanySelect(company)}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedCompany?._id === company._id &&
                    styles.chipTextSelected,
                ]}
              >
                {company.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>
            Chargement des données nécessaires...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.mainContent}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Feather name="arrow-left" size={24} color="#8B4513" />
            </TouchableOpacity>
            <Text style={styles.title}>Nouveau Matériau</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.imageSection}>
              {productData.image ? (
                <Image
                  source={{ uri: productData.image }}
                  style={styles.preview}
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Feather name="image" size={48} color="#8B4513" />
                  <Text style={styles.imagePlaceholderText}>
                    Aucune image sélectionnée
                  </Text>
                </View>
              )}
              <TouchableOpacity
                style={styles.imagePickerButton}
                onPress={pickImage}
              >
                <Feather
                  name={productData.image ? "edit-2" : "upload"}
                  size={20}
                  color="#8B4513"
                />
                <Text style={styles.imagePickerText}>
                  {productData.image ? "Modifier l'image" : "Ajouter une image"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formSection}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nom du matériau</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Ciment Portland"
                  value={productData.name}
                  onChangeText={(text) =>
                    setProductData({ ...productData, name: text })
                  }
                />
              </View>

              {renderMaterialTypeSelector()}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Description détaillée du matériau"
                  multiline
                  numberOfLines={4}
                  value={productData.description}
                  onChangeText={(text) =>
                    setProductData({ ...productData, description: text })
                  }
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>Prix (MAD)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    value={productData.price}
                    onChangeText={(text) =>
                      setProductData({ ...productData, price: text })
                    }
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.inputLabel}>Stock</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    keyboardType="number-pad"
                    value={productData.stock}
                    onChangeText={(text) =>
                      setProductData({ ...productData, stock: text })
                    }
                  />
                </View>
              </View>

              {renderUnitSelector()}
              {renderCategorySelector()}
              {renderCompanySelector()}

              {specFields.length > 0 && (
                <View style={styles.specificationsSection}>
                  <Text style={styles.sectionTitle}>
                    Spécifications techniques
                  </Text>
                  {specFields.map((field) => (
                    <View key={field} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field}</Text>
                      <TextInput
                        style={styles.input}
                        placeholder={`Entrez ${field.toLowerCase()}`}
                        value={productData.specifications.get(field) || ""}
                        onChangeText={(value) =>
                          updateSpecification(field, value)
                        }
                      />
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.saveButton, loading && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <Text style={styles.saveButtonText}>Création en cours...</Text>
              ) : (
                <>
                  <Feather name="check" size={20} color="#fff" />
                  <Text style={styles.saveButtonText}>Créer le matériau</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    backgroundColor: "#FFF5EC",
  },
  mainContent: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#FAE9DD",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF5EC",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  placeholder: {
    width: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#8B4513",
    flex: 1,
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  imageSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  preview: {
    width: 200,
    height: 150,
    borderRadius: 12,
    marginBottom: 16,
  },
  imagePlaceholder: {
    width: 200,
    height: 150,
    borderRadius: 12,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "#EFD3BF",
    borderStyle: "dashed",
  },
  imagePlaceholderText: {
    marginTop: 8,
    fontSize: 14,
    color: "#7D6B63",
  },
  imagePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    backgroundColor: "#FFF5EC",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#8B4513",
    borderStyle: "dashed",
  },
  imagePickerText: {
    marginLeft: 8,
    fontSize: 16,
    color: "#8B4513",
    fontWeight: "600",
  },
  formSection: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#594039",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#EFD3BF",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#594039",
    backgroundColor: "#FFF5EC",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    marginBottom: 16,
  },
  chipContainer: {
    flexDirection: "row",
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#FFF5EC",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#EFD3BF",
  },
  chipSelected: {
    backgroundColor: "#8B4513",
    borderColor: "#8B4513",
  },
  chipText: {
    fontSize: 14,
    color: "#594039",
  },
  chipTextSelected: {
    color: "#FFF",
  },
  specificationsSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#EFD3BF",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#594039",
    marginBottom: 16,
  },
  footer: {
    padding: 16,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#EFD3BF",
  },
  saveButton: {
    backgroundColor: "#8B4513",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#8B4513",
  },
  emptyStateContainer: {
    alignItems: "center",
    padding: 16,
    backgroundColor: "#FFF5EC",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#EFD3BF",
    borderStyle: "dashed",
  },
  emptyStateText: {
    fontSize: 14,
    color: "#7D6B63",
    marginBottom: 8,
  },
  emptyStateButton: {
    backgroundColor: "#8B4513",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  emptyStateButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});

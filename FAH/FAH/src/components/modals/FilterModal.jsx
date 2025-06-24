import { View, Text, Modal, TouchableOpacity, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { filterModalStyles } from "../../styles/modals";

export default function FilterModal({ visible, onClose, category }) {
  const navigation = useNavigation();

  // Handle company selection
  const handleCompanySelect = (company) => {
    // Navigate to product list screen with selected category and company
    navigation.navigate("ProductList", {
      category: category,
      selectedCompany: company,
    });
    onClose(); // Close the modal after selection
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={filterModalStyles.modalContainer}>
        <View style={filterModalStyles.modalContent}>
          {/* Modal header with title and close button */}
          <View style={filterModalStyles.header}>
            <Text style={filterModalStyles.title}>
              Sélectionner l'entreprise
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          {/* Scrollable list of companies */}
          <ScrollView style={filterModalStyles.companiesList}>
            {category?.companies?.map((company, index) => (
              <TouchableOpacity
                key={index}
                style={filterModalStyles.companyItem}
                onPress={() => handleCompanySelect(company)}
              >
                <Text style={filterModalStyles.companyText}>{company}</Text>
                <Feather name="chevron-right" size={20} color="#999" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

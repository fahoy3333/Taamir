"use client";

import { View, TextInput, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useFilter } from "../../context/FilterContext";
// Import language context
import { useLanguage } from "../../context/LanguageContext";

export default function SearchBar() {
  const { searchQuery, setSearchQuery } = useFilter();
  // Add this inside the component before the return statement
  const { t, language } = useLanguage();

  const clearSearch = () => {
    setSearchQuery("");
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Feather
          name="search"
          size={20}
          color="#666"
          style={styles.searchIcon}
        />
        {/* Update placeholder text */}
        <TextInput
          style={styles.input}
          placeholder={
            language === "ar"
              ? "البحث عن مواد..."
              : "Rechercher des matériaux..."
          }
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery ? (
          <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
            <Feather name="x" size={20} color="#666" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = {
  container: {
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 45,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    height: "100%",
  },
  clearButton: {
    padding: 8,
  },
};

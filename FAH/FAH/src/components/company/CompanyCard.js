import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Feather } from "@expo/vector-icons";

export default function CompanyCard({ company, onPress }) {
  const getLogo = (name) => {
    const map = {
      Solabrique: require("../../../assets/companies/solabrique.png"),
      Orobrique: require("../../../assets/companies/orobrique.png"),
      "Briqueterie Bati Chaouia": require("../../../assets/companies/batiChaouia.png"),
      ITAP: require("../../../assets/icon.png"),
      "COLLE TISSIR": require("../../../assets/icon.png"),
      Segra: require("../../../assets/icon.png"),
      Stjf: require("../../../assets/icon.png"),
      Bitulife: require("../../../assets/icon.png"),
      Afriflex: require("../../../assets/icon.png"),
      Comarbois: require("../../../assets/icon.png"),
      Robelbois: require("../../../assets/icon.png"),
      Socoreg: require("../../../assets/icon.png"),
      "Big wood": require("../../../assets/icon.png"),
      Sodisbois: require("../../../assets/icon.png"),
      Sicotrem: require("../../../assets/icon.png"),
      "Service acier": require("../../../assets/icon.png"),
      Intersig: require("../../../assets/icon.png"),
      Cimag: require("../../../assets/icon.png"),
      "Rivera metal": require("../../../assets/icon.png"),
      "LafargeHolcim Maroc": require("../../../assets/icon.png"),
      "Ciment de l'Atlas": require("../../../assets/icon.png"),
      Somasteel: require("../../../assets/icon.png"),
      Sonasid: require("../../../assets/icon.png"),
      "Riva industrie": require("../../../assets/icon.png"),
      "Universal Industrial Steel": require("../../../assets/icon.png"),
      "Univers Acier": require("../../../assets/icon.png"),
    };
    return map[name] || require("../../../assets/icon.png");
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.left}>
        <Image source={getLogo(company?.name)} style={styles.logo} />
      </View>
      <View style={styles.middle}>
        <Text style={styles.companyName}>
          {company?.name || "Entreprise inconnue"}
        </Text>
      </View>
      <Feather name="chevron-right" size={22} color="#8B4513" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  left: {
    marginRight: 14,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  middle: {
    flex: 1,
  },
  companyName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
});

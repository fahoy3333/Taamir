"use client";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const navigation = useNavigation();
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.navigate("Support")}>
        <Feather name="headphones" size={24} color="#8B4513" />
      </TouchableOpacity>

      <Text style={styles.title}>TA3MIR</Text>

      <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
        <View style={styles.avatarContainer}>
          {user ? (
            <Text style={styles.avatarText}>
              {user.fullName ? user.fullName.charAt(0).toUpperCase() : "?"}
            </Text>
          ) : (
            <Feather name="user" size={18} color="#8B4513" />
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#8B4513",
  },
  avatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFF5F1",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#8B4513",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#8B4513",
  },
});

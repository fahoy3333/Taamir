import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform,
} from "react-native";
import { useCart } from "../../context/CartContext";
import { Feather } from "@expo/vector-icons";

const CartScreen = () => {
  const { cartItems, removeFromCart, clearCart, shareToWhatsApp } = useCart();

  const groupedItems = cartItems.reduce((acc, item) => {
    if (!acc[item.company]) {
      acc[item.company] = [];
    }
    acc[item.company].push(item);
    return acc;
  }, {});

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={[
          styles.header,
          { marginTop: Platform.OS === "android" ? 40 : 0 },
        ]}
      >
        <Text style={styles.headerTitle}>Panier</Text>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="shopping-cart" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Votre panier est vide</Text>
        </View>
      ) : (
        <View style={styles.contentContainer}>
          <ScrollView style={styles.itemsContainer}>
            {Object.entries(groupedItems).map(([company, items]) => (
              <View key={company} style={styles.companySection}>
                <Text style={styles.companyName}>{company}</Text>
                {items.map((item, index) => (
                  <View key={index} style={styles.cartItem}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.productName}>
                        {item.product.name}
                      </Text>
                      <Text style={styles.quantity}>
                        Quantité: {item.quantity}{" "}
                        {item.product.unit || "unités"}
                      </Text>
                      {item.notes && (
                        <Text style={styles.notes}>Notes: {item.notes}</Text>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={() => removeFromCart(item.product, item.company)}
                      style={styles.removeButton}
                    >
                      <Feather name="trash-2" size={20} color="#FF4444" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.clearButton]}
              onPress={clearCart}
            >
              <Text style={styles.buttonText}>Vider le panier</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.shareButton]}
              onPress={shareToWhatsApp}
            >
              <Feather
                name="share-2"
                size={20}
                color="white"
                style={styles.buttonIcon}
              />
              <Text style={styles.buttonText}>Partager sur WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#fff",
    paddingVertical: 15,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  contentContainer: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  itemsContainer: {
    flex: 1,
  },
  companySection: {
    backgroundColor: "white",
    margin: 16,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  companyName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#8B4513",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  itemInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  quantity: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  notes: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
    fontStyle: "italic",
  },
  removeButton: {
    padding: 8,
  },
  actions: {
    padding: 16,
    gap: 12,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 8,
  },
  clearButton: {
    backgroundColor: "#FF4444",
  },
  shareButton: {
    backgroundColor: "#25D366",
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default CartScreen;

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function PrivacyScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={[
          styles.header,
          { marginTop: Platform.OS === "android" ? 40 : 0 },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Politique de confidentialité</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Introduction</Text>
          <Text style={styles.paragraph}>
            Bienvenue dans la politique de confidentialité de Taamir. Cette
            politique explique comment nous collectons, utilisons, divulguons,
            transférons et stockons vos informations.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Informations que nous collectons
          </Text>
          <Text style={styles.paragraph}>
            Nous collectons diverses informations pour fournir et améliorer nos
            services, notamment :
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletItem}>
              • Informations de compte (nom, numéro de téléphone, etc.)
            </Text>
            <Text style={styles.bulletItem}>
              • Informations de localisation
            </Text>
            <Text style={styles.bulletItem}>
              • Informations sur l'appareil et l'utilisation
            </Text>
            <Text style={styles.bulletItem}>
              • Historique des commandes et préférences
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Comment nous utilisons vos informations
          </Text>
          <Text style={styles.paragraph}>
            Nous utilisons vos informations pour :
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletItem}>
              • Fournir, maintenir et améliorer nos services
            </Text>
            <Text style={styles.bulletItem}>
              • Traiter vos commandes et transactions
            </Text>
            <Text style={styles.bulletItem}>
              • Communiquer avec vous concernant nos services
            </Text>
            <Text style={styles.bulletItem}>
              • Personnaliser votre expérience
            </Text>
            <Text style={styles.bulletItem}>
              • Assurer la sécurité de nos services
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Partage d'informations</Text>
          <Text style={styles.paragraph}>
            Nous ne vendons pas vos informations personnelles. Nous pouvons
            partager vos informations avec :
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletItem}>
              • Nos fournisseurs de services
            </Text>
            <Text style={styles.bulletItem}>• Nos partenaires commerciaux</Text>
            <Text style={styles.bulletItem}>
              • Les autorités légales lorsque requis par la loi
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vos droits</Text>
          <Text style={styles.paragraph}>
            Vous avez le droit d'accéder, de corriger ou de supprimer vos
            informations personnelles. Pour exercer ces droits, contactez-nous
            via l'application ou par email.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Modifications de cette politique
          </Text>
          <Text style={styles.paragraph}>
            Nous pouvons mettre à jour cette politique de temps à autre. Nous
            vous informerons de tout changement important.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact</Text>
          <Text style={styles.paragraph}>
            Si vous avez des questions concernant cette politique, veuillez nous
            contacter à privacy@taamir.ma.
          </Text>
        </View>

        <Text style={styles.lastUpdated}>
          Dernière mise à jour : 15 mars 2023
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 22,
    color: "#666",
    marginBottom: 10,
  },
  bulletList: {
    marginLeft: 10,
  },
  bulletItem: {
    fontSize: 14,
    lineHeight: 22,
    color: "#666",
    marginBottom: 5,
  },
  lastUpdated: {
    fontSize: 12,
    color: "#999",
    textAlign: "center",
    marginTop: 20,
    marginBottom: 40,
  },
});

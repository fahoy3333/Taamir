import { View, Text } from "react-native";
import { companies } from "../../data/companies";
import { companyBadgeStyles } from "../../styles/company";

export default function CompanyBadge({ company }) {
  // Get company data from companies object, or create default if not found
  const companyData = companies[company] || {
    shortName: company.substring(0, 2).toUpperCase(), // Use first two letters as fallback
    color: "#8B4513", // Default brown color
  };

  return (
    <View
      style={[companyBadgeStyles.badge, { backgroundColor: companyData.color }]}
    >
      <Text style={companyBadgeStyles.text}>{companyData.shortName}</Text>
    </View>
  );
}

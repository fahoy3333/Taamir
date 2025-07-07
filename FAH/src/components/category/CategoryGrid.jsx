import { View } from "react-native";
import CategoryItem from "./CategoryItem";
import { categories } from "../../data/categories";
import { categoryGridStyles } from "../../styles/category";

export default function CategoryGrid({ onCategoryPress }) {
  return (
    <View style={categoryGridStyles.categoriesContainer}>
      {/* Map through categories and create rows of two */}
      {categories.map((item, index) => {
        // Only process even indices to create rows
        if (index % 2 === 0) {
          return (
            <View key={`row-${index}`} style={categoryGridStyles.categoryRow}>
              {/* First category in the row */}
              <CategoryItem
                item={categories[index]}
                onPress={onCategoryPress}
              />

              {/* Second category in the row (if available) */}
              {index + 1 < categories.length && (
                <CategoryItem
                  item={categories[index + 1]}
                  onPress={onCategoryPress}
                />
              )}
            </View>
          );
        }
        return null;
      })}
    </View>
  );
}

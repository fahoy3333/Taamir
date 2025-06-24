"use client";

import React, { createContext, useState, useContext } from "react";
import { categories } from "../data/categories";

const FilterContext = createContext();

export const FilterProvider = ({ children }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const clearSearch = () => {
    setSearchQuery("");
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedCompany(null);
    setSearchQuery("");
  };

  // Update the filterCategories function to properly handle different data structures
  const filterCategories = () => {
    if (!searchQuery) return categories;

    return categories.filter((category) => {
      // Check if category name matches search
      const matchesSearch = category.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      // Check if any companies match search
      const hasMatchingCompanies =
        category.companies &&
        category.companies.some((company) => {
          // Handle both string and object formats
          const companyName =
            typeof company === "string" ? company : company.name || "";
          return companyName.toLowerCase().includes(searchQuery.toLowerCase());
        });

      // Check if any products match search
      const hasMatchingProducts =
        category.products &&
        category.products.some((product) => {
          // Handle both string and object formats
          const productName =
            typeof product === "string" ? product : product.name || "";
          return productName.toLowerCase().includes(searchQuery.toLowerCase());
        });

      return matchesSearch || hasMatchingCompanies || hasMatchingProducts;
    });
  };

  return (
    <FilterContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        clearSearch,
        selectedCategory,
        setSelectedCategory,
        selectedCompany,
        setSelectedCompany,
        clearFilters,
        filterCategories,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
};

export const useFilter = () => useContext(FilterContext);

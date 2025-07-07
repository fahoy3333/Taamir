"use client";

import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load cart from storage on startup
  useEffect(() => {
    const loadCart = async () => {
      try {
        const storedCart = await AsyncStorage.getItem("cart");
        if (storedCart) {
          setCartItems(JSON.parse(storedCart));
        }
      } catch (error) {
        console.error("Error loading cart:", error);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, []);

  // Save cart to storage whenever it changes
  useEffect(() => {
    const saveCart = async () => {
      try {
        await AsyncStorage.setItem("cart", JSON.stringify(cartItems));
      } catch (error) {
        console.error("Error saving cart:", error);
      }
    };

    if (!loading) {
      saveCart();
    }
  }, [cartItems, loading]);

  // Update the addToCart function to ensure it works with your data structure
  const addToCart = (item) => {
    setCartItems((currentItems) => {
      // Check if this item already exists in the cart
      const existingItemIndex = currentItems.findIndex(
        (cartItem) =>
          cartItem.categoryId === item.categoryId &&
          cartItem.company === item.company &&
          cartItem.productId === item.productId
      );

      if (existingItemIndex !== -1) {
        // Update existing item
        const updatedItems = [...currentItems];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: item.quantity,
          notes: item.notes,
        };
        return updatedItems;
      } else {
        // Add new item
        return [...currentItems, item];
      }
    });
  };

  const updateQuantity = (categoryId, company, productId, quantity) => {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.categoryId === categoryId &&
        item.company === company &&
        item.productId === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (categoryId, company, productId) => {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) =>
          !(
            item.categoryId === categoryId &&
            item.company === company &&
            item.productId === productId
          )
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getItemQuantity = (categoryId, company, productId) => {
    const item = cartItems.find(
      (item) =>
        item.categoryId === categoryId &&
        item.company === company &&
        item.productId === productId
    );
    return item ? item.quantity : 0;
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getItemQuantity,
        getTotalItems,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

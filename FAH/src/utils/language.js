"use client";

import { createContext, useContext, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Create a context for language
const LanguageContext = createContext();

// Translations
const translations = {
  fr: {
    appName: "Taamir",
    welcome:
      "Bienvenue sur Taamir, votre application de matériaux de construction",
    login: "Se connecter",
    register: "S'inscrire",
    verification: "Vérification",
    verificationCode: "Code de vérification",
    enterVerificationCode: "Entrez le code de vérification",
    verify: "Vérifier",
    pendingApproval: "En attente d'approbation",
    approvalMessage:
      "Votre compte est en attente d'approbation par l'administrateur. Vous recevrez une notification lorsque votre compte sera approuvé.",
    backToHome: "Retour à l'accueil",
    error: "Erreur",
    success: "Succès",
    fillAllFields: "Veuillez remplir tous les champs",
    passwordRequirements:
      "Le mot de passe doit contenir au moins 8 caractères, incluant des lettres majuscules, minuscules, des chiffres et des caractères spéciaux.",
    passwordStrength: "Force du mot de passe",
    passwordWeak: "Faible",
    passwordMedium: "Moyen",
    passwordStrong: "Fort",
    fullName: "Nom complet",
    enterFullName: "Entrez votre nom complet",
    phoneNumber: "Numéro de téléphone",
    enterPhoneNumber: "Entrez votre numéro de téléphone",
    password: "Mot de passe",
    enterPassword: "Entrez votre mot de passe",
    registerButton: "S'inscrire",
    alreadyHaveAccount: "Vous avez déjà un compte? Se connecter",
    whoAreYou: "Qui êtes-vous?",
    homeowner: "Propriétaire",
    homeownerDesc: "Je cherche des matériaux pour ma construction",
    contractor: "Entrepreneur",
    contractorDesc: "Je suis un professionnel du bâtiment",
    developpeur: "Développeur immobilier",
    tachrone: "Tachrone",
    fournisseur: "Fournisseur",
  },
  ar: {
    appName: "تعمير",
    welcome: "مرحبًا بك في تعمير، تطبيقك لمواد البناء",
    login: "تسجيل الدخول",
    register: "التسجيل",
    verification: "التحقق",
    verificationCode: "رمز التحقق",
    enterVerificationCode: "أدخل رمز التحقق",
    verify: "تحقق",
    pendingApproval: "في انتظار الموافقة",
    approvalMessage:
      "حسابك في انتظار موافقة المسؤول. ستتلقى إشعارًا عندما تتم الموافقة على حسابك.",
    backToHome: "العودة إلى الصفحة الرئيسية",
    error: "خطأ",
    success: "نجاح",
    fillAllFields: "يرجى ملء جميع الحقول",
    passwordRequirements:
      "يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل، بما في ذلك الأحرف الكبيرة والصغيرة والأرقام والرموز الخاصة.",
    passwordStrength: "قوة كلمة المرور",
    passwordWeak: "ضعيفة",
    passwordMedium: "متوسطة",
    passwordStrong: "قوية",
    fullName: "الاسم الكامل",
    enterFullName: "أدخل اسمك الكامل",
    phoneNumber: "رقم الهاتف",
    enterPhoneNumber: "أدخل رقم هاتفك",
    password: "كلمة المرور",
    enterPassword: "أدخل كلمة المرور",
    registerButton: "تسجيل",
    alreadyHaveAccount: "لديك حساب بالفعل؟ تسجيل الدخول",
    whoAreYou: "من أنت؟",
    homeowner: "مالك منزل",
    homeownerDesc: "أبحث عن مواد لبناء منزلي",
    contractor: "مقاول",
    contractorDesc: "أنا محترف في مجال البناء",
    developpeur: "مطوّر عقاري",
    tachrone: "تاشرون",
    fournisseur: "مورد",
  },
};

// Language provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("fr"); // Default language is French

  // Function to change language
  const changeLanguage = async (lang) => {
    try {
      await AsyncStorage.setItem("language", lang);
      setLanguage(lang);
    } catch (error) {
      console.error("Error saving language preference:", error);
    }
  };

  // Function to get translation
  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use language context
export const useLanguage = () => useContext(LanguageContext);

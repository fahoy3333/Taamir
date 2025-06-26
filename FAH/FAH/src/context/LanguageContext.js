"use client";

import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from "react-native";

// Create a context for language
const LanguageContext = createContext();

// Translations
const translations = {
  ar: {
    appName: "تعمير",
    welcome: "أكبر سوق إلكتروني لمواد البناء في المغرب",
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    continueWithoutAccount: "المتابعة بدون حساب",
    phoneNumber: "رقم الهاتف",
    password: "كلمة المرور",
    fullName: "الاسم الكامل",
    userType: "نوع المستخدم",
    homeowner: "مالك منزل",
    homeownerDesc: "أبحث عن مواد لبناء منزلي",
    contractor: "مقاول",
    contractorDesc: "أنا محترف في مجال البناء",
    verifyCode: "التحقق من الرمز",
    verify: "تحقق",
    pendingApproval: "في انتظار الموافقة",
    approvalMessage:
      "شكراً لتسجيلك! سيتصل بك فريق تعمير خلال 24 ساعة لإتمام حسابك.",
    backToHome: "العودة إلى الصفحة الرئيسية",
    search: "بحث",
    profile: "الملف الشخصي",
    logout: "تسجيل الخروج",
    contactSupport: "اتصل بالدعم",
    settings: "الإعدادات",
    language: "اللغة",
    cart: "السلة",
    addToCart: "أضف إلى السلة",
    quantity: "الكمية",
    notes: "ملاحظات",
    share: "مشاركة",
    categories: "الفئات",
    products: "المنتجات",
    companies: "الشركات",
    selectCompany: "اختر الشركة",
    productDetails: "تفاصيل المنتج",
    enterQuantity: "أدخل الكمية",
    optionalNotes: "ملاحظات (اختياري)",
    added: "تمت الإضافة",
    productAdded: "تمت إضافة المنتج إلى السلة",
    error: "خطأ",
    invalidQuantity: "يرجى إدخال كمية صالحة",
    shareOrder: "مشاركة الطلب",
    changeLanguage: "تغيير اللغة",
    support: "الدعم",
    needHelp: "هل تحتاج إلى مساعدة؟",
    callUs: "اتصل بنا",
    whatsapp: "واتساب",
    version: "الإصدار",
    whoAreYou: "من أنت؟",
    enterFullName: "أدخل اسمك الكامل",
    enterPhoneNumber: "أدخل رقم هاتفك",
    enterPassword: "أدخل كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    passwordRequirements:
      "يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل، تتضمن أحرفاً كبيرة وصغيرة وأرقاماً ورموزاً خاصة.",
    creatingAccount: "جاري إنشاء الحساب...",
    alreadyHaveAccount: "هل لديك حساب بالفعل؟",
    fillAllFields: "يرجى ملء جميع الحقول",
    passwordsDoNotMatch: "كلمات المرور غير متطابقة",
    loggingIn: "جاري تسجيل الدخول...",
    dontHaveAccount: "ليس لديك حساب؟",
    forgotPassword: "نسيت كلمة المرور؟",
    resetPassword: "إعادة تعيين كلمة المرور",
    enterNewPassword: "أدخل كلمة المرور الجديدة",
    confirmNewPassword: "تأكيد كلمة المرور الجديدة",
    passwordResetSuccess: "تمت إعادة تعيين كلمة المرور بنجاح",
    reset: "إعادة تعيين",
    loginFailed: "فشل تسجيل الدخول",
    incorrectCredentials: "بيانات الاعتماد غير صحيحة",
    verificationRequired: "التحقق مطلوب",
    pleaseVerifyPhone: "يرجى التحقق من رقم هاتفك",
    retry: "إعادة المحاولة",
    loading: "جاري التحميل...",
    adminDashboard: "لوحة تحكم المسؤول",
    dashboard: "لوحة التحكم",
    users: "المستخدمين",
    approveUsers: "الموافقة على المستخدمين",
    manageCategories: "إدارة الفئات",
    manageProducts: "إدارة المنتجات",
    sendToTaamir: "إرسال الطلب إلى تعمير",
    companyDashboard: "لوحة تحكم الشركة",
    addProject: "أضف مشروع",
    projectName: "اسم المشروع",
    projectProgress: "التقدم",
    clients: "العملاء",
    addClient: "إضافة عميل",
    clientName: "اسم العميل",
    payViaWhatsapp: "الدفع عبر واتساب",
  },
  fr: {

    manageCategories: "إدارة الفئات",
    manageProducts: "إدارة المنتجات",

    technicians: "الفنيين",
    sendToTaamir: "إرسال الطلب إلى تعمير",
  },
  fr: {

    sendToTaamir: "إرسال الطلب إلى تعمير",

    errorFetchingCategories: "خطأ في جلب الفئات",
    missingCompanyOrCategory: "الرجاء اختيار الشركة والفئة",
    fetchProductsError: "تعذر تحميل المنتجات. حاول مرة أخرى.",
    navigateToCartError: "تعذر فتح السلة.",
    invalidVerificationCode: "رمز التحقق غير صالح",
    verificationFailed: "فشل التحقق",
    resendFailed: "فشل في إعادة الإرسال",
    fetchCompaniesError: "تعذر تحميل الشركات. حاول مرة أخرى.",
    missingNavigationData: "بيانات مفقودة للتنقل",
    missingCategoryData: "بيانات الفئة مفقودة",
    loadingCompanies: "جارٍ تحميل الشركات...",
    noCompaniesFound: "لم يتم العثور على شركات",
    loadingProducts: "جارٍ تحميل المنتجات...",
    noProductsFound: "لم يتم العثور على منتجات",
    cartEmpty: "سلة التسوق فارغة",
    totalQuantity: "إجمالي الكمية",
    totalPrice: "إجمالي السعر",
    networkError: "خطأ في الشبكة",
    close: "إغلاق",
  },
  ma: {
    appName: "تعمير",
    welcome: "أهلا بك ف تعمير، أكبر سوق للبناء",
    login: "تسجّل",
    register: "صاوب حساب",
    continueWithoutAccount: "كمل بلا حساب",
    phoneNumber: "نمرة التلفون",
    password: "كلمة السر",
    fullName: "السمية كاملة",
    userType: "نوع المستعمل",
    homeowner: "مول الدار",
    homeownerDesc: "كنقلب على مواد للبناء",
    contractor: "معلم",
    contractorDesc: "خدام ف البني",
    verifyCode: "كد تأكيد",
    verify: "أكد",
    pendingApproval: "كتسنى الموافقة",
    approvalMessage: "شكرا على التسجيل! غادي نتاصلو بك ف 24 ساعة باش نكملو حسابك.",
    backToHome: "رجوع للصفحة الرئيسية",
    search: "قلب",
    profile: "البروفيل",
    logout: "الخروج",
    contactSupport: "تواصل مع الدعم",
    settings: "الإعدادات",
    language: "اللغة",
    cart: "البانيي",
    addToCart: "زيد ف البانيي",
    quantity: "الكمية",
    notes: "ملاحظات",
    share: "شارك",
    categories: "لكاتيجوري",
    products: "البرودوي",
    companies: "الشركات",
    selectCompany: "اختار الشركة",
    productDetails: "تفاصيل البرودوي",
    enterQuantity: "دخل الكمية",
    optionalNotes: "ملاحظات (اختياري)",
    added: "تزاد",
    productAdded: "البرودوي تزاد ف البانيي",
    error: "خطأ",
    invalidQuantity: "دخل كمية صحيحة",
    shareOrder: "شارك الطلب",
    changeLanguage: "بدل اللغة",
    support: "الدعم",
    needHelp: "خصك مساعدة؟",
    callUs: "عيط لينا",
    whatsapp: "واتساب",
    version: "النسخة",
    whoAreYou: "شكون نتا؟",
    enterFullName: "دخل السمية كاملة",
    enterPhoneNumber: "دخل النمرة",
    enterPassword: "دخل كلمة السر",
    confirmPassword: "عاود كلمة السر",
    passwordRequirements: "كلمة السر خاصها 8 حروف مع أرقام ورموز",
    creatingAccount: "كنديرو الحساب...",
    alreadyHaveAccount: "عندك حساب من قبل؟",
    fillAllFields: "عمر جميع الخانات",
    passwordsDoNotMatch: "كلمات السر ماشي بحال بحال",
    loggingIn: "كنسجلو الدخول...",
    dontHaveAccount: "ما عندكش حساب؟",
    forgotPassword: "نسيت كلمة السر؟",
    resetPassword: "إعادة تعيين كلمة السر",
    enterNewPassword: "دخل كلمة السر الجديدة",
    confirmNewPassword: "عاود كلمة السر الجديدة",
    passwordResetSuccess: "تبدلات كلمة السر بنجاح",
    reset: "رجع",
    loginFailed: "فشل تسجيل الدخول",
    incorrectCredentials: "المعلومات خطأ",
    verificationRequired: "خاص التأكيد",
    pleaseVerifyPhone: "أكد رقم التلفون",
    retry: "عاود المحاولة",
    loading: "كيتحمّل...",
    adminDashboard: "لوحة الإدارة",
    users: "المستعملين",
    approveUsers: "صادق على المستخدمين",
    manageCategories: "تسيير الكاتيجوري",
    manageProducts: "تسيير البرودوي",
    sendToTaamir: "صيفط الطلب لتعمير",
    errorFetchingCategories: "مشكلة ف تحميل الكاتيجوري",
    missingCompanyOrCategory: "خصك تختار الشركة و الكاتيجوري",
    fetchProductsError: "ما قدرناش نجيبو البرودوي، حاول من جديد",
    navigateToCartError: "ما قدرناش نفتحو البانيي",
    invalidVerificationCode: "الكود ماشي صحيح",
    verificationFailed: "ما تصدقش التحقق",
    resendFailed: "ما قدرناش نعاودو الإرسال",
    fetchCompaniesError: "ما قدرناش نجيبو الشركات",
    missingNavigationData: "معطيات التنقل ناقصة",
    missingCategoryData: "بيانات الكاتيجوري ناقصة",
    loadingCompanies: "كيتحمّلو الشركات...",
    noCompaniesFound: "ما كايناش شركات",
    loadingProducts: "كيتحمّلو البرودوي...",
    noProductsFound: "ما كاينش برودوي",
    cartEmpty: "البانيي خاوي",
    totalQuantity: "لمجموع الكمية",
    totalPrice: "ثمن المجموع",
    networkError: "مشكلة ف الشبكة",
    close: "سد",

    paymentMethod: "طريقة الدفع",
    cashOnDelivery: "الدفع عند التسليم",
    paypal: "باي بال",
    otherPayment: "طرق دفع أخرى",
    deliveryTime: "موعد التسليم",
    address: "العنوان",
    continue: "متابعة",
    confirmOrder: "تأكيد الطلب",
    professionals: "المهنيون بالقرب منك",
    recommendations: "التوصيات",
    propertyType: "نوع السكن",
    apartment: "شقة",
    house: "منزل",
    getRecommendations: "احصل على التوصيات",
    recommendedProducts: "منتجات مقترحة",
    recommendedCompanies: "شركات مقترحة",
    recommendedTechnicians: "فنيون مقترحون",
  },
  fr: {


    appName: "Taamire",
    welcome:
      "Le plus grand marché en ligne pour les matériaux de construction au Maroc",
    login: "Se connecter",
    register: "Créer un compte",
    continueWithoutAccount: "Continuer sans compte",
    phoneNumber: "Numéro de téléphone",
    password: "Mot de passe",
    fullName: "Nom complet",
    userType: "Type d'utilisateur",
    homeowner: "Propriétaire",
    homeownerDesc: "Je cherche des matériaux pour ma construction",
    contractor: "Entrepreneur",
    contractorDesc: "Je suis un professionnel du bâtiment",
    verifyCode: "Vérifier le code",
    verify: "Vérifier",
    pendingApproval: "En attente d'approbation",
    approvalMessage:
      "Merci de votre inscription ! L'équipe TAAMIR vous contactera dans les 24 heures pour finaliser votre compte.",
    backToHome: "Retour à l'accueil",
    search: "Rechercher",
    profile: "Profil",
    logout: "Déconnexion",
    contactSupport: "Contacter le support",
    settings: "Paramètres",
    language: "Langue",
    cart: "Panier",
    addToCart: "Ajouter au panier",
    quantity: "Quantité",
    notes: "Notes",
    share: "Partager",
    categories: "Catégories",
    products: "Produits",
    companies: "Entreprises",
    selectCompany: "Sélectionner l'entreprise",
    productDetails: "Détails du produit",
    enterQuantity: "Entrez la quantité",
    optionalNotes: "Notes (optionnel)",
    added: "Ajouté",
    productAdded: "Produit ajouté au panier",
    error: "Erreur",
    invalidQuantity: "Veuillez entrer une quantité valide",
    shareOrder: "Partager la commande",
    changeLanguage: "Changer de langue",
    support: "Support",
    needHelp: "Besoin d'aide ?",
    callUs: "Nous appeler",
    whatsapp: "WhatsApp",
    version: "Version",
    whoAreYou: "Qui êtes-vous ?",
    enterFullName: "Entrez votre nom complet",
    enterPhoneNumber: "Entrez votre numéro de téléphone",
    enterPassword: "Entrez votre mot de passe",
    confirmPassword: "Confirmez votre mot de passe",
    passwordRequirements:
      "Le mot de passe doit contenir au moins 8 caractères, incluant des lettres majuscules, minuscules, des chiffres et des caractères spéciaux.",
    creatingAccount: "Création du compte...",
    alreadyHaveAccount: "Vous avez déjà un compte ?",
    fillAllFields: "Veuillez remplir tous les champs",
    passwordsDoNotMatch: "Les mots de passe ne correspondent pas",
    loggingIn: "Connexion en cours...",
    dontHaveAccount: "Vous n'avez pas de compte?",
    forgotPassword: "Mot de passe oublié?",
    resetPassword: "Réinitialisation du mot de passe",
    enterNewPassword: "Entrez le nouveau mot de passe",
    confirmNewPassword: "Confirmez le nouveau mot de passe",
    passwordResetSuccess: "Mot de passe réinitialisé avec succès",
    reset: "Réinitialiser",
    loginFailed: "Échec de la connexion",
    incorrectCredentials: "Identifiants incorrects",
    verificationRequired: "Vérification requise",
    pleaseVerifyPhone: "Veuillez vérifier votre numéro de téléphone",
    retry: "Réessayer",
    loading: "Chargement...",
    adminDashboard: "Tableau de bord administrateur",
    dashboard: "Tableau de bord",
    users: "Utilisateurs",
    approveUsers: "Approuver les utilisateurs",
    manageCategories: "Gérer les catégories",
    manageProducts: "Gérer les produits",
    sendToTaamir: "Envoyer la commande à TAAMIR",
    companyDashboard: "Tableau de bord entreprise",
    addProject: "Ajouter un projet",
    projectName: "Nom du projet",
    projectProgress: "Avancement",
    clients: "Clients",
    addClient: "Ajouter un client",
    clientName: "Nom du client",
    payViaWhatsapp: "Payer via WhatsApp",
  },
};

    manageProducts: "Gérer les produits",

    technicians: "Techniciens",
    sendToTaamir: "Envoyer la commande à TAAMIR",
  },
};
    sendToTaamir: "Envoyer la commande à TAAMIR",
    errorFetchingCategories: "Erreur lors du chargement des catégories",
    missingCompanyOrCategory: "Veuillez sélectionner l'entreprise et la catégorie",
    fetchProductsError: "Impossible de récupérer les produits. Veuillez réessayer.",
    navigateToCartError: "Impossible d'ouvrir le panier.",
    invalidVerificationCode: "Code de vérification invalide",
    verificationFailed: "Échec de la vérification",
    resendFailed: "Échec de la réexpédition",
    fetchCompaniesError: "Impossible de charger les entreprises. Veuillez réessayer.",
    missingNavigationData: "Informations manquantes pour naviguer",
    missingCategoryData: "Données de catégorie manquantes",
    loadingCompanies: "Chargement des entreprises...",
    noCompaniesFound: "Aucune entreprise trouvée",
    loadingProducts: "Chargement des produits...",
    noProductsFound: "Aucun produit trouvé",
    cartEmpty: "Votre panier est vide",
    totalQuantity: "Quantité totale",
    totalPrice: "Prix total",
    networkError: "Erreur réseau",
    close: "Fermer",
    paymentMethod: "Mode de paiement",
    cashOnDelivery: "Paiement à la livraison",
    paypal: "PayPal",
    otherPayment: "Autres moyens de paiement",
    deliveryTime: "Date de livraison",
    address: "Adresse de livraison",
    continue: "Continuer",
    confirmOrder: "Confirmer la commande",
    professionals: "Professionnels près de chez vous",
    recommendations: "Recommandations",
    propertyType: "Type de logement",
    apartment: "Appartement",
    house: "Maison",
    getRecommendations: "Obtenir des recommandations",
    recommendedProducts: "Produits suggérés",
    recommendedCompanies: "Entreprises suggérées",
    recommendedTechnicians: "Techniciens suggérés",
  },
};


  },
};

// Provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("fr"); // Default to French

  // Load saved language preference
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem("language");
        if (savedLanguage) {
          setLanguage(savedLanguage);
        }
      } catch (error) {
        console.error("Failed to load language preference:", error);
      }
    };

    loadLanguage();
  }, []);

  // Function to change language
  const changeLanguage = async (lang) => {
    try {
      await AsyncStorage.setItem("language", lang);
      setLanguage(lang);

      // Handle RTL for Arabic and Darija
      const isRTL = lang === "ar" || lang === "ma";
      if (I18nManager.isRTL !== isRTL) {
        I18nManager.allowRTL(isRTL);
        I18nManager.forceRTL(isRTL);
      }
    } catch (error) {
      console.error("Error saving language preference:", error);
    }
  };

  // Translation function
  const t = (key) => {
    return translations[language]?.[key] || key;
  };

  const isArabic = language === "ar" || language === "ma"; // Derive isArabic from the language state

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t, isArabic }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the language context
export const useLanguage = () => useContext(LanguageContext);

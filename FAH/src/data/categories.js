import React from "react";
import {
  Ionicons,
  FontAwesome5,
  MaterialCommunityIcons,
  Feather,
  AntDesign,
} from "@expo/vector-icons";

export const categories = [
  {
    id: 1,
    name: "Fer à béton",
    icon: <FontAwesome5 name="shield-alt" size={40} color="#8B4513" />,
    companies: [
      {
        name: "Somasteel",
        products: [
          "Fer 5,5 mm",
          "Fer 6 mm",
          "Fer 8 mm",
          "Fer 10 mm",
          "Fer 12 mm",
          "Fer 14 mm",
          "Fer 16 mm",
          "Fer 20 mm",
          "Fer 25 mm",
        ],
      },
      {
        name: "Sonasid",
        products: [
          "Fer 5,5 mm",
          "Fer 6 mm",
          "Fer 8 mm",
          "Fer 10 mm",
          "Fer 12 mm",
          "Fer 14 mm",
          "Fer 16 mm",
          "Fer 20 mm",
          "Fer 25 mm",
        ],
      },
      // ... autres fournisseurs
    ],
  },
  {
    id: 2,
    name: "Ciment",
    icon: <FontAwesome5 name="cube" size={40} color="#8B4513" />,
    companies: [
      {
        name: "LafargeHolcim Maroc",
        products: ["Ciment CPJ 35", "Ciment CPJ 45", "Ciment Blanc"],
      },
      {
        name: "Ciment de l’Atlas",
        products: ["Ciment CPJ 35", "Ciment CPJ 45", "Ciment Blanc"],
      },
    ],
  },
  {
    id: 3,
    name: "Brique Rouge",
    icon: <FontAwesome5 name="border-all" size={40} color="#8B4513" />,
    companies: [
      {
        name: "Solabrique",
        products: ["Brique Rouge 7/25"],
      },
      {
        name: "Orobrique",
        products: ["Brique Rouge 7/25"],
      },
      {
        name: "Briqueterie Bati Chaouia",
        products: ["Brique Rouge 7/25"],
      },
    ],
  },
  {
    id: 4,
    name: "Poutrelle",
    icon: <Feather name="grid" size={40} color="#8B4513" />,
    companies: [
      {
        name: "Intersig",
        products: ["Poutrelles métalliques (ex. IPN, IPE, HEB)"],
      },
      {
        name: "Cimag",
        products: ["Poutrelles métalliques (ex. IPN, IPE, HEB)"],
      },
      {
        name: "Rivera Metal",
        products: ["Poutrelles métalliques (ex. IPN, IPE, HEB)"],
      },
    ],
  },
  {
    id: 5,
    name: "Fil d’attache",
    icon: (
      <MaterialCommunityIcons name="power-plug" size={40} color="#8B4513" />
    ),
    companies: [
      {
        name: "Sicotrem",
        products: ["Fil d’attache JP8"],
      },
      {
        name: "Service Acier",
        products: ["Fil d’attache JP8"],
      },
    ],
  },
  {
    id: 6,
    name: "Bois et Madrier",
    icon: <AntDesign name="question" size={40} color="#8B4513" />,
    companies: [
      {
        name: "Comarbois",
        products: [
          "Madrier 3 ml",
          "Madrier 4 ml",
          "Plancher 12 ml",
          "Plancher 16 ml",
          "Plancher 20 ml",
          "Plancher 25 ml",
          "Plancher 30 ml",
          "MDF (ex. FERLBE MDF 305×122×2.5 Vingue)",
        ],
      },
      {
        name: "Robelbois",
        products: [
          "Madrier 3 ml",
          "Madrier 4 ml",
          "Plancher 12 ml",
          "Plancher 16 ml",
          "Plancher 20 ml",
          "Plancher 25 ml",
          "Plancher 30 ml",
          "MDF (ex. FERLBE MDF 305×122×2.5 Vingue)",
        ],
      },
      // ... autres fournisseurs
    ],
  },
  {
    id: 7,
    name: "Agrégats",
    icon: (
      <MaterialCommunityIcons name="dots-triangle" size={40} color="#8B4513" />
    ),
    companies: [
      {
        name: "Segra",
        products: ["Sable (de carrière, de mer)", "Gravette G1"],
      },
      {
        name: "STJF",
        products: ["Sable (de carrière, de mer)", "Gravette G1"],
      },
    ],
  },
  {
    id: 8,
    name: "Bitume",
    icon: <Ionicons name="water" size={40} color="#8B4513" />,
    companies: [
      {
        name: "Bitulife",
        products: [
          "BITU ALU 30 TS (RLX 10 m²)",
          "BITU ALU 40 TS (RLX 10 m²)",
          "BITU FLEX 2 mm / F",
          "BITU FLEX 3 mm / F",
          "BITU FLEX 4 mm / F",
        ],
      },
      {
        name: "Afriflex",
        products: [
          "BITU ALU 30 TS (RLX 10 m²)",
          "BITU ALU 40 TS (RLX 10 m²)",
          "BITU FLEX 2 mm / F",
          "BITU FLEX 3 mm / F",
          "BITU FLEX 4 mm / F",
        ],
      },
    ],
  },
  {
    id: 9,
    name: "Isolation",
    icon: <FontAwesome5 name="shield-alt" size={40} color="#8B4513" />,
    companies: [
      {
        name: "ITAP",
        products: ["Plaque Polystyrène (1000×500×40)"],
      },
    ],
  },
  {
    id: 10,
    name: "Ciment Colle",
    icon: <FontAwesome5 name="cube" size={40} color="#8B4513" />,
    companies: [
      {
        name: "Colle Tissir",
        products: ["Ciment Colle Bleu (25 kg)"],
      },
    ],
  },
];

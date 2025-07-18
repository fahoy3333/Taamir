import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";

const API_BASE_URL = "http://192.168.0.176:8000"; // Replace with your actual API base URL

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// 🔐 Attach token on every request
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log("🔗 API Request:", config.method?.toUpperCase(), config.url);
    return config;
  } catch (error) {
    console.error("❌ Error attaching token:", error.message);
    return config;
  }
});

// 🔁 Auto-refresh on 401 Unauthorized
apiClient.interceptors.response.use(
  (response) => {
    console.log("✅ API Response:", response.config?.url, response.data);
    return response.data;
  },
  async (error) => {
    console.error("❌ API Error:", error.message);

    const originalRequest = error.config;

    // 🛑 Avoid retry loop for login or refresh-token routes
    const isAuthRoute =
      originalRequest.url.includes("/auth/login") ||
      originalRequest.url.includes("/auth/refresh-token");

    if (error.response?.status === 401 && !isAuthRoute) {
      console.warn("⚠️ Unauthorized – trying token refresh...");
      try {
        const refreshToken = await AsyncStorage.getItem("refresh_token");
        if (refreshToken) {
          const refreshed = await api.auth.refreshToken(refreshToken);
          const { access_token, refresh_token } = refreshed;

          await AsyncStorage.setItem("auth_token", access_token);
          await AsyncStorage.setItem("refresh_token", refresh_token);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return apiClient.request(originalRequest);
        }
      } catch (refreshError) {
        console.error("❌ Refresh token failed:", refreshError.message);
        await AsyncStorage.clear();
        Alert.alert("Session expirée", "Veuillez vous reconnecter.");
      }
    }

    return Promise.reject(error);
  }
);


const api = {
  auth: {
    login: async (credentials) => {
      try {
        const response = await apiClient.post("/auth/login", credentials);
        console.log("✅ Login successful:", response);
        return response;
      } catch (error) {
        console.error("❌ Login error:", error.response?.data || error.message);
        throw error;
      }
    },
    register: async (data) => {
      try {
        if (!data.phone_number || !data.password || !data.role) {
          throw new Error("Phone number, password, and role are required");
        }

        const allowedRoles = ["user", "company", "admin", "subadmin"]; // ✅ Ensure all valid roles are allowed
        if (!allowedRoles.includes(data.role)) {
          console.warn(
            "⚠️ Role not allowed by frontend, skipping validation..."
          );
        }

        console.log("📤 Sending to /auth/register", data); // ✅ Log outgoing payload for debugging

        const response = await apiClient.post("/auth/register", data);
        console.log("✅ Registration successful:", response);
        return response;
      } catch (error) {
        console.error(
          "❌ Registration error:",
          error.response?.data || error.message
        );
        throw error;
      }
    },
    refreshToken: async (refresh_token) =>
      await apiClient.post("/auth/refresh-token", { refresh_token }),

    updateProfile: async (data) => {
      try {
        const response = await apiClient.put("/users/me", data); // Correct endpoint
        console.log("✅ Profile updated:", response);
        return response;
      } catch (error) {
        console.error("❌ Error updating profile:", error.message);
        throw error;
      }
    },
    getUserProfile: async (accessToken) => {
      try {
        const response = await apiClient.get("/users/me", {
          headers: { Authorization: `Bearer ${accessToken}` }, // ✅ Correct endpoint
        });
        return response;
      } catch (error) {
        console.error("❌ Error fetching user profile:", error.message);
        throw error;
      }
    },
    resetPassword: async (data) => {
      try {
        const response = await apiClient.post("/auth/reset-password", data);
        console.log("✅ Password reset:", response);
        return response;
      } catch (error) {
        console.error("❌ Error resetting password:", error.message);
        throw error;
      }
    },
  },

  admin: {
    users: {
      getAll: async () => {
        try {
          const response = await apiClient.get("/admin/users");
          console.log("✅ Admin Users fetched:", response);
          return response;
        } catch (error) {
          console.error("❌ Error fetching admin users:", error.message);
          throw error;
        }
      },
      getPending: async () => {
        try {
          const response = await apiClient.get("/admin/users/pending-approval");
          console.log("✅ Pending Users fetched:", response);
          return response;
        } catch (error) {
          console.error("❌ Error fetching pending users:", error.message);
          throw error;
        }
      },
      approve: async (id) => {
        if (!id) {
          console.error("❌ User ID is undefined. Cannot approve user.");
          throw new Error("User ID is required to approve a user.");
        }
        try {
          const response = await apiClient.put(`/admin/users/${id}/approve`);
          console.log("✅ User approved:", response);
          return response;
        } catch (error) {
          console.error(
            `❌ Error approving user with ID ${id}:`,
            error.message
          );
          throw error;
        }
      },
      reject: async (id) => {
        if (!id) {
          console.error("❌ User ID is undefined. Cannot reject user.");
          throw new Error("User ID is required to reject a user.");
        }
        try {
          const response = await apiClient.put(
            `/admin/users/pending/${id}/reject`
          );
          console.log("✅ User rejected:", response);
          return response;
        } catch (error) {
          console.error(
            `❌ Error rejecting user with ID ${id}:`,
            error.message
          );
          throw error;
        }
      },
      create: async (data) => apiClient.post("/admin/users", data),
      delete: async (id) => {
        if (!id) {
          console.error("❌ User ID is undefined. Cannot delete user.");
          throw new Error("User ID is required to delete a user.");
        }
        try {
          const response = await apiClient.delete(`/admin/users/${id}`);
          console.log("✅ User deleted:", response);
          return response;
        } catch (error) {
          console.error(
            `❌ Failed to delete user with ID ${id}:`,
            error.message
          );
          throw error;
        }
      },
    },

    categories: {
      getAll: async () => apiClient.get("/admin/categories"),
      create: async (data) => apiClient.post("/admin/categories", data),
      update: async (id, data) => {
        if (!id) {
          console.error("❌ Category ID is undefined. Cannot update category.");
          throw new Error("Category ID is required to update a category.");
        }
        try {
          const response = await apiClient.put(`/admin/categories/${id}`, data);
          console.log("✅ Category updated:", response);
          return response;
        } catch (error) {
          console.error(
            `❌ Failed to update category with ID ${id}:`,
            error.message
          );
          throw error;
        }
      },
      delete: async (id) => {
        if (!id) {
          console.error("❌ Category ID is undefined. Cannot delete category.");
          throw new Error("Category ID is required to delete a category.");
        }
        try {
          const response = await apiClient.delete(`/admin/categories/${id}`);
          console.log("✅ Category deleted:", response);
          return response;
        } catch (error) {
          console.error(
            `❌ Failed to delete category with ID ${id}:`,
            error.message
          );
          throw error;
        }
      },
    },

    products: {
      getAll: async (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        return apiClient.get(`/admin/products?${params}`);
      },
      create: async (data) => apiClient.post("/products", data),
      update: async (id, data) => apiClient.put(`/products/${id}`, data),
      delete: async (id) => apiClient.delete(`/products/${id}`),
      getByCompanyAndCategory: async (companyId, categoryId) => {
        try {
          const response = await apiClient.get(
            `/products/by-company-and-category`,
            {
              params: {
                company_id: companyId,
                category_id: categoryId,
              },
            }
          );
          console.log("✅ API Response (admin.products):", response);
          return response || [];
        } catch (error) {
          console.error(
            "❌ Error fetching products by company and category:",
            error.message
          );
          throw error;
        }
      },
    },

    companies: {
      getAll: async () => {
        try {
          const response = await apiClient.get("/admin/companies");
          return response;
        } catch (error) {
          console.error("❌ Failed to fetch companies:", error.message);
          throw error;
        }
      },
      getByCategory: async (categoryId) => {
        try {
          const response = await apiClient.get(
            `/companies/category/${categoryId}`
          );
          return response;
        } catch (error) {
          console.error(
            "❌ Failed to fetch companies by category:",
            error.message
          );
          throw error;
        }
      },
      create: async (data) => apiClient.post("/admin/companies", data),
      update: async (id, data) => apiClient.put(`/admin/companies/${id}`, data),
      delete: async (id) => {
        if (!id) {
          console.error("❌ Company ID is undefined. Cannot delete company.");
          throw new Error("Company ID is required to delete a company.");
        }
        try {
          const response = await apiClient.delete(`/admin/companies/${id}`);
          console.log("✅ Company deleted:", response);
          return response;
        } catch (error) {
          console.error(
            `❌ Failed to delete company with ID ${id}:`,
            error.response?.data || error.message
          );
          throw error;
        }
      },
    },
  },

  categories: {
    getAll: async () => {
      try {
        const response = await apiClient.get("/categories/"); // ✅ Ensure the endpoint is correct
        console.log("✅ Categories fetched:", response);
        return response;
      } catch (error) {
        console.error("❌ Failed to fetch categories:", error.message);
        throw error;
      }
    },
    getByCategory: async (categoryId) =>
      apiClient.get(`/categories/categories/${categoryId}/companies`),
  },

  products: {
    getByCompanyAndCategory: async (companyId, categoryId) => {
      try {
        const response = await apiClient.get("/products", {
          params: {
            company_id: companyId,
            category_id: categoryId,
          },
        });
        console.log("✅ API Response (products):", response);
        return response || [];
      } catch (error) {
        console.error(
          "❌ Error fetching products by company and category:",
          error.message
        );
        return [];
      }
    },
  },

  companies: {
    getProjectsByUser: async (userId) => {
      const response = await apiClient.get(`/users/${userId}/client_projects`);
      return response;
    },
    getByCategory: async (categoryId) => {
      try {
        const response = await apiClient.get(
          `/companies/category/${categoryId}`
        ); // Ensure the endpoint is correct
        return response;
      } catch (error) {
        console.error(
          "❌ Failed to fetch companies by category:",
          error.message
        );
        throw error;
      }
    },
    getUserByPhone: async (phone) => {
      try {
        const response = await apiClient.get("/users/me/by-phone", {
          params: { phone },
        });
        return response;
      } catch (error) {
        if (error.response?.status === 404) {
          // Utilisateur non trouvé
          return null;
        }
        console.error("❌ Error fetching user by phone:", error.message);
        throw error;
      }
    },
    getCompanyProjects: async () => {
      try {
        const response = await apiClient.get("users/me/projects");
        console.log("✅ Projects fetched:", response);
        return response;
      } catch (error) {
        console.error(
          "❌ Error fetching projects:",
          error.response?.data || error.message
        );
        throw error;
      }
    },

    createProject: async (projectData) => {
      try {
        const response = await apiClient.post("users/me/projects", projectData);
        console.log("✅ Project created:", response);
        return response;
      } catch (error) {
        console.error(
          "❌ Error creating project:",
          error.response?.data || error.message
        );
        throw error;
      }
    },

    updateProject: async (projectId, projectData) => {
      try {
        const response = await apiClient.put(
          `users/me/projects/${projectId}`,
          projectData
        );
        console.log(`✅ Project ${projectId} updated:`, response);
        return response;
      } catch (error) {
        console.error(
          `❌ Error updating project ${projectId}:`,
          error.response?.data || error.message
        );
        throw error;
      }
    },

    deleteProject: async (projectId) => {
      try {
        const response = await apiClient.delete(
          `users/me/projects/${projectId}`
        );
        console.log(`✅ Project ${projectId} deleted:`, response);
        return response;
      } catch (error) {
        console.error(
          `❌ Error deleting project ${projectId}:`,
          error.response?.data || error.message
        );
        throw error;
      }
    },
  },

  orders: {
    getAll: async () => {
      try {
        const response = await apiClient.get("/orders");
        return response;
      } catch (error) {
        console.warn("⚠️ Suppressed API error fetching orders:", error.message);
        return [];
      }
    },
    getUserOrders: async () => {
      try {
        const response = await apiClient.get("/orders/user");
        return response;
      } catch (error) {
        console.warn(
          "⚠️ Suppressed API error fetching user orders:",
          error.message
        );
        return [];
      }
    },
  },

  technicians: {
    list: async () => {
      try {
        const response = await apiClient.get("/technicians");
        return response;
      } catch (error) {
        console.error("❌ Failed to fetch technicians:", error.message);
        return [];
      }
    },
  },

  recommendations: {
    get: async (data) => {
      try {
        const response = await apiClient.post("/recommendations", data);
        return response;
      } catch (error) {
        console.error("❌ Failed to fetch recommendations:", error.message);
        throw error;
      }
    },
  },
};

api.companies = {
  getByCategory: api.admin.companies.getByCategory,
  getAll: async () => {
    try {
      const response = await apiClient.get("/companies");
      return response;
    } catch (error) {
      console.error("❌ [User] Failed to fetch companies:", error.message);
      throw error;
    }
  },
  getUserByPhone: api.companies.getUserByPhone,
  getCompanyProjects: api.companies.getCompanyProjects,
  createProject: api.companies.createProject,
  updateProject: api.companies.updateProject,
  getProjectsByUser: api.companies.getProjectsByUser,
  deleteProject: api.companies.deleteProject,
};

export default api;

import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Service d'authentification
 * Gère login, signup et logout
 */

export const authService = {
  /**
   * Connexion utilisateur
   * @param {string} cin - Numéro CIN
   * @param {string} password - Mot de passe
   * @returns {Promise} Réponse avec token et infos utilisateur
   */
  login: async (cin, password) => {
    try {
      const response = await api.post('/auth/login', {
        cin,
        password,
      });

      // Stocker le token
      if (response.data.token) {
        await AsyncStorage.setItem('authToken', response.data.token);
        await AsyncStorage.setItem('userId', response.data.userId.toString());
        await AsyncStorage.setItem('userRole', response.data.role);
        await AsyncStorage.setItem('userCin', response.data.cin);
      }

      return response.data;
    } catch (error) {
      console.error('Erreur login:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Inscription utilisateur
   * @param {object} userData - Données utilisateur
   * @returns {Promise} Réponse avec token et infos utilisateur
   */
  signup: async (userData) => {
    try {
      const response = await api.post('/auth/signup', {
        firstName: userData.firstName,
        lastName: userData.lastName,
        cin: userData.cin,
        email: userData.email,
        password: userData.password,
        role: userData.role.toUpperCase(), // Convertir en uppercase
      });

      // Stocker le token
      if (response.data.token) {
        await AsyncStorage.setItem('authToken', response.data.token);
        await AsyncStorage.setItem('userId', response.data.userId.toString());
        await AsyncStorage.setItem('userRole', response.data.role);
        await AsyncStorage.setItem('userCin', response.data.cin);
      }

      return response.data;
    } catch (error) {
      console.error('Erreur signup:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Déconnexion
   */
  logout: async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userId');
      await AsyncStorage.removeItem('userRole');
      await AsyncStorage.removeItem('userCin');
      return true;
    } catch (error) {
      console.error('Erreur logout:', error);
      throw error;
    }
  },

  /**
   * Vérifier si l'utilisateur est authentifié
   */
  isAuthenticated: async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      return !!token;
    } catch (error) {
      return false;
    }
  },

  /**
   * Récupérer les infos utilisateur stockées
   */
  getUserInfo: async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const userRole = await AsyncStorage.getItem('userRole');
      const userCin = await AsyncStorage.getItem('userCin');
      const token = await AsyncStorage.getItem('authToken');

      return {
        userId: userId ? parseInt(userId) : null,
        userRole,
        userCin,
        token,
      };
    } catch (error) {
      console.error('Erreur récupération infos utilisateur:', error);
      return null;
    }
  },
};

export default authService;

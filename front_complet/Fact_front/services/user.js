import api from './api';

/**
 * Service pour les utilisateurs
 * Gère profil, modification et infos utilisateur
 */

export const userService = {
  /**
   * Récupérer le profil de l'utilisateur connecté
   * @returns {Promise} Infos de l'utilisateur
   */
  getProfile: async () => {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération profil:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Récupérer les infos d'un utilisateur par ID
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise} Infos de l'utilisateur
   */
  getUserById: async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur récupération utilisateur ${userId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Chercher un utilisateur par CIN
   * @param {string} cin - Numéro CIN
   * @returns {Promise} Infos de l'utilisateur
   */
  getUserByCin: async (cin) => {
    try {
      const response = await api.get(`/users/cin/${cin}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur recherche utilisateur ${cin}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Modifier le profil de l'utilisateur connecté
   * @param {object} userData - Données à modifier
   * @returns {Promise} Utilisateur modifié
   */
  updateProfile: async (userData) => {
    try {
      const response = await api.put('/users/profile', {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        telephone: userData.telephone,
      });
      return response.data;
    } catch (error) {
      console.error('Erreur modification profil:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Désactiver le compte utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise} Message de succès
   */
  deactivateAccount: async (userId) => {
    try {
      const response = await api.put(`/users/${userId}/deactivate`);
      return response.data;
    } catch (error) {
      console.error(`Erreur désactivation compte ${userId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Vérifier si un CIN existe
   * @param {string} cin - Numéro CIN
   * @returns {Promise} Boolean
   */
  cinExists: async (cin) => {
    try {
      const response = await api.get(`/users/cin/${cin}`);
      return !!response.data;
    } catch (error) {
      // 404 signifie que le CIN n'existe pas
      if (error.response?.status === 404) {
        return false;
      }
      throw error;
    }
  },

  /**
   * Vérifier si un email existe
   * @param {string} email - Email
   * @returns {Promise} Boolean
   */
  emailExists: async (email) => {
    try {
      // Note: Cette fonction dépend de la disponibilité d'un endpoint
      // Vous pouvez l'ajouter au backend si nécessaire
      const response = await api.get(`/users/email/${email}`);
      return !!response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return false;
      }
      throw error;
    }
  },
};

export default userService;

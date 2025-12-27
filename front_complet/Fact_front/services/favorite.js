import api from './api';

/**
 * Service pour les favoris
 * Gère ajout, suppression et récupération des favoris
 */

export const favoriteService = {
  /**
   * Récupérer tous les favoris de l'utilisateur
   * @param {number} page - Numéro de page
   * @param {number} size - Nombre de favoris par page
   * @returns {Promise} Liste des favoris
   */
  getFavorites: async (page = 0, size = 10) => {
    try {
      const response = await api.get('/favorites', {
        params: { page, size },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur récupération favoris:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Ajouter une actualité aux favoris
   * @param {number} newsId - ID de l'actualité
   * @returns {Promise} Favori créé
   */
  addFavorite: async (newsId) => {
    try {
      const response = await api.post(`/favorites/${newsId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur ajout favori ${newsId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Retirer une actualité des favoris
   * @param {number} newsId - ID de l'actualité
   * @returns {Promise} Message de succès
   */
  removeFavorite: async (newsId) => {
    try {
      const response = await api.delete(`/favorites/${newsId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur suppression favori ${newsId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Vérifier si une actualité est en favori
   * @param {number} newsId - ID de l'actualité
   * @returns {Promise} Boolean
   */
  isFavorite: async (newsId) => {
    try {
      const response = await api.get(`/favorites/${newsId}/check`);
      return response.data;
    } catch (error) {
      console.error(`Erreur vérification favori ${newsId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Basculer favori (ajouter ou retirer)
   * @param {number} newsId - ID de l'actualité
   * @param {boolean} isFav - État actuel du favori
   * @returns {Promise} Résultat de l'opération
   */
  toggleFavorite: async (newsId, isFav) => {
    try {
      if (isFav) {
        return await favoriteService.removeFavorite(newsId);
      } else {
        return await favoriteService.addFavorite(newsId);
      }
    } catch (error) {
      console.error(`Erreur basculement favori ${newsId}:`, error);
      throw error;
    }
  },
};

export default favoriteService;

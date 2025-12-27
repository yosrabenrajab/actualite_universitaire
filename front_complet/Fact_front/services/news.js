import api from './api';

/**
 * Service pour les actualités
 * Gère CRUD, likes, et filtres
 */

export const newsService = {
  /**
   * Récupérer toutes les actualités (paginées)
   * @param {number} page - Numéro de page (0-indexed)
   * @param {number} size - Nombre d'actualités par page
   * @returns {Promise} Liste des actualités
   */
  getAllNews: async (page = 0, size = 10) => {
    try {
      const response = await api.get('/news', {
        params: { page, size },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur récupération actualités:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Récupérer une actualité par ID
   * @param {number} id - ID de l'actualité
   * @returns {Promise} Détails de l'actualité
   */
  getNewsById: async (id) => {
    try {
      const response = await api.get(`/news/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur récupération actualité ${id}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Récupérer les actualités épinglées
   * @returns {Promise} Liste des actualités épinglées
   */
  getPinnedNews: async () => {
    try {
      const response = await api.get('/news/pinned');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération actualités épinglées:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Récupérer les actualités les plus vues
   * @returns {Promise} Liste des actualités les plus vues
   */
  getMostViewedNews: async () => {
    try {
      const response = await api.get('/news/most-viewed');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération actualités les plus vues:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Récupérer les actualités par catégorie
   * @param {number} categoryId - ID de la catégorie
   * @param {number} page - Numéro de page
   * @param {number} size - Nombre d'actualités par page
   * @returns {Promise} Liste des actualités
   */
  getNewsByCategory: async (categoryId, page = 0, size = 10) => {
    try {
      const response = await api.get(`/news/category/${categoryId}`, {
        params: { page, size },
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur récupération actualités catégorie ${categoryId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Récupérer les actualités d'un éditeur
   * @param {number} publisherId - ID de l'éditeur
   * @param {number} page - Numéro de page
   * @param {number} size - Nombre d'actualités par page
   * @returns {Promise} Liste des actualités
   */
  getNewsByPublisher: async (publisherId, page = 0, size = 10) => {
    try {
      const response = await api.get(`/news/publisher/${publisherId}`, {
        params: { page, size },
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur récupération actualités éditeur ${publisherId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Créer une nouvelle actualité
   * @param {object} newsData - Données de l'actualité
   * @returns {Promise} Actualité créée
   */
  createNews: async (newsData) => {
    try {
      const response = await api.post('/news', {
        titre: newsData.titre,
        description: newsData.description,
        categoryId: newsData.categoryId,
        isPinned: newsData.isPinned || false,
        fileUrl: newsData.fileUrl || null,
      });
      return response.data;
    } catch (error) {
      console.error('Erreur création actualité:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Modifier une actualité
   * @param {number} id - ID de l'actualité
   * @param {object} newsData - Données à modifier
   * @returns {Promise} Actualité modifiée
   */
  updateNews: async (id, newsData) => {
    try {
      const response = await api.put(`/news/${id}`, {
        titre: newsData.titre,
        description: newsData.description,
        categoryId: newsData.categoryId,
        isPinned: newsData.isPinned || false,
        fileUrl: newsData.fileUrl || null,
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur modification actualité ${id}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Supprimer une actualité
   * @param {number} id - ID de l'actualité
   * @returns {Promise} Message de succès
   */
  deleteNews: async (id) => {
    try {
      const response = await api.delete(`/news/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur suppression actualité ${id}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Ajouter un like à une actualité
   * @param {number} newsId - ID de l'actualité
   * @returns {Promise} Message de succès
   */
  likeNews: async (newsId) => {
    try {
      const response = await api.post(`/news/${newsId}/like`);
      return response.data;
    } catch (error) {
      console.error(`Erreur like actualité ${newsId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Retirer un like d'une actualité
   * @param {number} newsId - ID de l'actualité
   * @returns {Promise} Message de succès
   */
  unlikeNews: async (newsId) => {
    try {
      const response = await api.delete(`/news/${newsId}/like`);
      return response.data;
    } catch (error) {
      console.error(`Erreur unlike actualité ${newsId}:`, error.response?.data || error.message);
      throw error;
    }
  },
};

export default newsService;

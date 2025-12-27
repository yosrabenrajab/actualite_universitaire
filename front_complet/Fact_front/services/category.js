import api from './api';

/**
 * Service pour les catégories
 * Gère CRUD des catégories
 */

export const categoryService = {
  /**
   * Récupérer toutes les catégories
   * @returns {Promise} Liste des catégories
   */
  getAllCategories: async () => {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération catégories:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Récupérer une catégorie par ID
   * @param {number} id - ID de la catégorie
   * @returns {Promise} Détails de la catégorie
   */
  getCategoryById: async (id) => {
    try {
      const response = await api.get(`/categories/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur récupération catégorie ${id}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Créer une nouvelle catégorie
   * @param {object} categoryData - Données de la catégorie
   * @returns {Promise} Catégorie créée
   */
  createCategory: async (categoryData) => {
    try {
      const response = await api.post('/categories', {
        name: categoryData.name,
        description: categoryData.description || '',
      });
      return response.data;
    } catch (error) {
      console.error('Erreur création catégorie:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Modifier une catégorie
   * @param {number} id - ID de la catégorie
   * @param {object} categoryData - Données à modifier
   * @returns {Promise} Catégorie modifiée
   */
  updateCategory: async (id, categoryData) => {
    try {
      const response = await api.put(`/categories/${id}`, {
        name: categoryData.name,
        description: categoryData.description || '',
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur modification catégorie ${id}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Supprimer une catégorie
   * @param {id} id - ID de la catégorie
   * @returns {Promise} Message de succès
   */
  deleteCategory: async (id) => {
    try {
      const response = await api.delete(`/categories/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur suppression catégorie ${id}:`, error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Créer un mapping catégories (name → id)
   * Utile pour convertir les noms de catégories en IDs
   * @returns {Promise} Objet mapping {name: id}
   */
  getCategoryMap: async () => {
    try {
      const categories = await categoryService.getAllCategories();
      const map = {};
      categories.forEach(cat => {
        map[cat.name] = cat.id;
      });
      return map;
    } catch (error) {
      console.error('Erreur création mapping catégories:', error);
      throw error;
    }
  },
};

export default categoryService;

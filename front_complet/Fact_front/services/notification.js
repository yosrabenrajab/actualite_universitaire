import api from './api';

export const notificationService = {

  // 🔹 Récupérer toutes les notifications de l'utilisateur connecté
  getNotifications: async (page = 0, size = 10) => {
    try {
      const response = await api.get('/notifications', {
        params: { page, size },
      });
      return response.data;
    } catch (error) {
      console.error("Erreur récupération notifications:", error.response?.data || error.message);
      throw error;
    }
  },

  // 🔹 Récupérer les notifications non lues (paginées)
  getUnreadNotifications: async (page = 0, size = 10) => {
    try {
      const response = await api.get('/notifications/unread', {
        params: { page, size }
      });
      return response.data;
    } catch (error) {
      console.error("Erreur récupération notifications non lues:", error.response?.data || error.message);
      throw error;
    }
  },

  // 🔹 Liste simple des non-lues (sans pagination)
  getUnreadNotificationsList: async () => {
    try {
      const response = await api.get('/notifications/unread/list');
      return response.data;
    } catch (error) {
      console.error("Erreur liste non lues:", error.response?.data || error.message);
      throw error;
    }
  },

  // 🔹 Marquer une notification comme lue
  markAsRead: async (notificationId) => {
    try {
      const response = await api.put(`/notifications/${notificationId}/read`);
      return response.data;
    } catch (error) {
      console.error(`Erreur markAsRead ${notificationId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  // 🔹 Marquer toutes comme lues
  markAllAsRead: async () => {
    try {
      const response = await api.put('/notifications/read-all');
      return response.data;
    } catch (error) {
      console.error("Erreur markAllAsRead:", error.response?.data || error.message);
      throw error;
    }
  },

  // 🔹 Supprimer une notification
  deleteNotification: async (id) => {
    try {
      const response = await api.delete(`/notifications/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur suppression ${id}:`, error.response?.data || error.message);
      throw error;
    }
  },

  // 🔹 Compter non-lues
  getUnreadCount: async () => {
    try {
      const notifications = await notificationService.getUnreadNotificationsList();
      return notifications.length;
    } catch (error) {
      return 0;
    }
  },

  // 🔹 Créer notification test
  createTestNotification: async (title, message) => {
    try {
      const response = await api.post('/notifications/test', {
        title,
        message
      });
      return response.data;
    } catch (error) {
      console.error("Erreur test notification:", error.response?.data || error.message);
      throw error;
    }
  },
};

export default notificationService;

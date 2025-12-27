import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuration de base
// IMPORTANT: Sur Expo, localhost ne fonctionne PAS!
// Vous DEVEZ utiliser l'IP réelle de votre machine

// Option 1: Pour Expo sur Android (émulateur)
// const API_BASE_URL = 'http://10.0.2.2:8090/api';

// Option 2: Pour Expo sur IP réelle (téléphone ou émulateur)
// Remplacez 192.168.1.123 par votre IP réelle (ipconfig sur Windows)
const API_BASE_URL = 'http://192.168.249.47:8093/api';

// Créer instance axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      console.log('Token récupéré:', token ? 'OUI' : 'NON');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('Authorization header ajouté');
      } else {
        console.warn('Aucun token trouvé dans AsyncStorage');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du token:', error);
    }
    console.log('URL:', config.url);
    console.log('Headers:', config.headers);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      await AsyncStorage.removeItem('authToken');
      // Vous pouvez déclencher une redirection vers login ici
      console.log('Token expiré, veuillez vous reconnecter');
    }
    return Promise.reject(error);
  }
);

export default api;

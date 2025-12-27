/**
 * Index des services API
 * Exporte tous les services pour utilisation facile
 */

export { default as api } from './api';
export { authService } from './auth';
export { newsService } from './news';
export { categoryService } from './category';
export { favoriteService } from './favorite';
export { notificationService } from './notification';
export { userService } from './user';

// Export par défaut pour utilisation simple
export default {
  api: require('./api').default,
  auth: require('./auth').default,
  news: require('./news').default,
  category: require('./category').default,
  favorite: require('./favorite').default,
  notification: require('./notification').default,
  user: require('./user').default,
};

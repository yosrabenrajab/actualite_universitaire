/**
 * Utilitaires de conversion
 * Convertit les données entre le format frontend et backend
 */

/**
 * Mapping des catégories (frontend string → backend id)
 * À mettre à jour selon les catégories de votre backend
 */
export const CATEGORY_MAP = {
  'Sécurité': 1,
  'Annonce': 2,
  'Tutoriel': 3,
  'Maintenance': 4,
  'Événement': 5,
};

/**
 * Mapping inverse (backend id → frontend string)
 */
export const CATEGORY_MAP_REVERSE = {
  1: 'Sécurité',
  2: 'Annonce',
  3: 'Tutoriel',
  4: 'Maintenance',
  5: 'Événement',
};

/**
 * Mapping des emojis fichiers (frontend emoji → backend URL)
 * À adapter selon vos fichiers
 */
export const FILE_MAP = {
  '📄': 'https://example.com/document.pdf',
  '🎉': 'https://example.com/celebration.png',
  '📚': 'https://example.com/book.pdf',
  '🎥': 'https://example.com/video.mp4',
  '🖼️': 'https://example.com/image.jpg',
};

/**
 * Mapping inverse (backend URL → frontend emoji)
 */
export const FILE_MAP_REVERSE = {
  'https://example.com/document.pdf': '📄',
  'https://example.com/celebration.png': '🎉',
  'https://example.com/book.pdf': '📚',
  'https://example.com/video.mp4': '🎥',
  'https://example.com/image.jpg': '🖼️',
};

/**
 * Mapping des rôles (frontend → backend)
 */
export const ROLE_MAP = {
  'viewer': 'VIEWER',
  'publisher': 'PUBLISHER',
  'admin': 'ADMIN',
};

/**
 * Mapping inverse des rôles (backend → frontend)
 */
export const ROLE_MAP_REVERSE = {
  'VIEWER': 'viewer',
  'PUBLISHER': 'publisher',
  'ADMIN': 'admin',
};

/**
 * Convertir une catégorie frontend en ID backend
 * @param {string} categoryName - Nom de la catégorie (frontend)
 * @returns {number} ID de la catégorie (backend)
 */
export const convertCategoryToId = (categoryName) => {
  return CATEGORY_MAP[categoryName] || null;
};

/**
 * Convertir un ID backend en catégorie frontend
 * @param {number} categoryId - ID de la catégorie (backend)
 * @returns {string} Nom de la catégorie (frontend)
 */
export const convertIdToCategory = (categoryId) => {
  return CATEGORY_MAP_REVERSE[categoryId] || 'Autre';
};

/**
 * Convertir un emoji fichier en URL backend
 * @param {string} fileEmoji - Emoji du fichier (frontend)
 * @returns {string} URL du fichier (backend)
 */
export const convertEmojiToFileUrl = (fileEmoji) => {
  return FILE_MAP[fileEmoji] || null;
};

/**
 * Convertir une URL fichier en emoji frontend
 * @param {string} fileUrl - URL du fichier (backend)
 * @returns {string} Emoji du fichier (frontend)
 */
export const convertFileUrlToEmoji = (fileUrl) => {
  return FILE_MAP_REVERSE[fileUrl] || '📄';
};

/**
 * Convertir un rôle frontend en rôle backend
 * @param {string} roleFrontend - Rôle frontend
 * @returns {string} Rôle backend
 */
export const convertRoleToBackend = (roleFrontend) => {
  return ROLE_MAP[roleFrontend.toLowerCase()] || 'VIEWER';
};

/**
 * Convertir un rôle backend en rôle frontend
 * @param {string} roleBackend - Rôle backend
 * @returns {string} Rôle frontend
 */
export const convertRoleToFrontend = (roleBackend) => {
  return ROLE_MAP_REVERSE[roleBackend] || 'viewer';
};

/**
 * Convertir une actualité backend en format frontend
 * @param {object} newsBackend - Actualité du backend
 * @returns {object} Actualité au format frontend
 */
export const convertNewsBackendToFrontend = (newsBackend) => {
  return {
    id: newsBackend.id,
    titre: newsBackend.titre,
    description: newsBackend.description,
    categorie: convertIdToCategory(newsBackend.categoryId),
    publisher: newsBackend.publisherName,
    dateCreation: newsBackend.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
    epingle: newsBackend.isPinned,
    fichier: convertFileUrlToEmoji(newsBackend.fileUrl),
    vues: newsBackend.viewsCount || 0,
    likes: newsBackend.likesCount || 0,
    fileUrl: newsBackend.fileUrl, // Garder aussi l'URL
  };
};

/**
 * Convertir une actualité frontend en format backend
 * @param {object} newsFrontend - Actualité du frontend
 * @returns {object} Actualité au format backend
 */
export const convertNewsFrontendToBackend = (newsFrontend) => {
  return {
    titre: newsFrontend.titre,
    description: newsFrontend.description,
    categoryId: convertCategoryToId(newsFrontend.categorie),
    isPinned: newsFrontend.epingle || false,
    fileUrl: convertEmojiToFileUrl(newsFrontend.fichier),
  };
};

/**
 * Créer un mapping dynamique des catégories
 * À appeler après récupération des catégories du backend
 * @param {array} categories - Liste des catégories du backend
 */
export const updateCategoryMaps = (categories) => {
  // Vider les maps existantes
  Object.keys(CATEGORY_MAP).forEach(key => delete CATEGORY_MAP[key]);
  Object.keys(CATEGORY_MAP_REVERSE).forEach(key => delete CATEGORY_MAP_REVERSE[key]);

  // Remplir avec les nouvelles données
  categories.forEach(cat => {
    CATEGORY_MAP[cat.name] = cat.id;
    CATEGORY_MAP_REVERSE[cat.id] = cat.name;
  });
};

/**
 * Créer un mapping dynamique des fichiers
 * À appeler si vous avez une liste d'URLs de fichiers
 * @param {array} files - Liste des fichiers avec emoji et URL
 */
export const updateFileMaps = (files) => {
  // Vider les maps existantes
  Object.keys(FILE_MAP).forEach(key => delete FILE_MAP[key]);
  Object.keys(FILE_MAP_REVERSE).forEach(key => delete FILE_MAP_REVERSE[key]);

  // Remplir avec les nouvelles données
  files.forEach(file => {
    FILE_MAP[file.emoji] = file.url;
    FILE_MAP_REVERSE[file.url] = file.emoji;
  });
};

export default {
  CATEGORY_MAP,
  CATEGORY_MAP_REVERSE,
  FILE_MAP,
  FILE_MAP_REVERSE,
  ROLE_MAP,
  ROLE_MAP_REVERSE,
  convertCategoryToId,
  convertIdToCategory,
  convertEmojiToFileUrl,
  convertFileUrlToEmoji,
  convertRoleToBackend,
  convertRoleToFrontend,
  convertNewsBackendToFrontend,
  convertNewsFrontendToBackend,
  updateCategoryMaps,
  updateFileMaps,
};

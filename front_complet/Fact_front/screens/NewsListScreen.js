import React, { useState, useMemo, useEffect } from 'react';
import { newsService } from '../services';
import { favoriteService } from '../services';
import { notificationService } from '../services';
import { userService } from '../services';
import { convertNewsBackendToFrontend } from '../utils/conversions';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
  Dimensions,
  Alert,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// Mock data - Actualités
const mockNews = [

  {
    id: 2,
    titre: 'Lancement de la nouvelle plateforme',
    description: 'Nous sommes heureux d\'annoncer le lancement de notre nouvelle plateforme moderne',
    categorie: 'Annonce',
    publisher: 'Équipe Marketing',
    dateCreation: '2025-11-26',
    epingle: true,
    fichier: '🎉',
    vues: 320,
    likes: 89,
  },
  {
    id: 3,
    titre: 'Tutoriel: Comment utiliser les nouvelles fonctionnalités',
    description: 'Guide complet pour maîtriser les nouvelles fonctionnalités de l\'application',
    categorie: 'Tutoriel',
    publisher: 'Support Team',
    dateCreation: '2025-11-25',
    epingle: false,
    fichier: '📚',
    vues: 200,
    likes: 56,
  },
  {
    id: 4,
    titre: 'Maintenance programmée ce weekend',
    description: 'Le serveur sera en maintenance samedi de 2h à 4h du matin',
    categorie: 'Maintenance',
    publisher: 'Équipe Technique',
    dateCreation: '2025-11-24',
    epingle: false,
    fichier: '⚙️',
    vues: 180,
    likes: 32,
  },
  {
    id: 5,
    titre: 'Nouvelles intégrations disponibles',
    description: 'Nous avons intégré de nouveaux services pour vous offrir plus de possibilités',
    categorie: 'Intégration',
    publisher: 'Équipe Développement',
    dateCreation: '2025-11-23',
    epingle: false,
    fichier: '🔗',
    vues: 95,
    likes: 28,
  },
];

// Mock notifications
const mockNotifications = [
  {
    id: 1,
    titre: 'Nouvelles mises à jour de sécurité',
    message: 'Une nouvelle actualité a été publiée',
    timestamp: '2025-11-27 10:30',
    icon: '📄',
    read: false,
  },

];

export default function NewsListScreen({ onNewsSelect, onBackPress, onLogout }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [profile, setProfile] = useState({
    id: '',
    name: 'Utilisateur',
    role: 'Étudiant',
    adresse: '',
    email: '',
    phoneNumber: '',
    avatar: '👤',
  });

  // Charger les données au démarrage
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // Charger le profil
        const userData = await userService.getProfile();
        setProfile({
          id: userData.id,
          name: userData.name,
          role: userData.role,
          adresse: userData.adresse,
          email: userData.email,
          phoneNumber: userData.phoneNumber,
        });
      } catch (error) {
        console.error('Erreur profil:', error);
      }

      try {
        // Charger les favoris au démarrage
        const data = await favoriteService.getFavorites(0, 100);
        setFavorites(data.content || data);
      } catch (error) {
        console.error('Erreur chargement favoris initial:', error);
        setFavorites([]);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const data = await newsService.getAllNews(0, 100);
        setNews(data.content || data);
      } catch (error) {
        console.error('Erreur actualités:', error);
        setNews([]);
      } finally {
        setLoading(false);
      }
    };
    if (activeTab === 0) fetchNews();
  }, [activeTab]);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const data = await favoriteService.getFavorites(0, 100);
        setFavorites(data.content || data);
      } catch (error) {
        console.error('Erreur favoris:', error);
        setFavorites([]);
      }
    };
    if (activeTab === 2) fetchFavorites();
  }, [activeTab]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const notif = await notificationService.getUnreadNotificationsList();
        setNotifications(notif);
      } catch (error) {
        console.error('Erreur notifications:', error);
        setNotifications([]);
      }
    };
    if (activeTab === 2) fetchNotifications();
  }, [activeTab]);

  // Extraire les catégories
  const categories = useMemo(() => {
    return [...new Set(news.map(n => n.categorie))];
  }, [news]);

  // Filtrer les actualités
  const filteredNews = useMemo(() => {
    return news.filter(n => {
      const matchSearch =
        n.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = !selectedCategory || n.categorie === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [news, searchQuery, selectedCategory]);

  // Actualités favorites
  const favoriteNews = useMemo(() => {
    return news.filter(n => favorites.some(fav => fav.newsId === n.id));
  }, [news, favorites]);

  // ========================================
  // 🔹 TOGGLE FAVORIS
  // ========================================
  const toggleFavorite = async (newsItem) => {
    try {
      const isFav = favorites.some((fav) => fav.newsId === newsItem.id);
      
      // Utiliser la méthode toggleFavorite du service
      await favoriteService.toggleFavorite(newsItem.id, isFav);
      
      // Mettre à jour l'état local
      if (isFav) {
        setFavorites(prev => prev.filter(f => f.newsId !== newsItem.id));
      } else {
        // Ajouter le favori avec la structure correcte du backend
        setFavorites(prev => [...prev, { newsId: newsItem.id, newsTitle: newsItem.titre }]);
      }
    } catch (error) {
      console.error('Erreur toggle favoris:', error.message);
      // En cas d'erreur, recharger les favoris depuis le backend
      try {
        const data = await favoriteService.getFavorites(0, 100);
        setFavorites(data.content || data);
      } catch (err) {
        console.error('Erreur rechargement favoris:', err);
      }
    }
  };

  // ========================================
  // 🔹 MARQUER NOTIFICATION COMME LUE
  // ========================================
  const markNotificationAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
    } catch (error) {
      console.error('Erreur marquer notification lue:', error);
    }
  };

  // Onglet Menu
  const renderMenuTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher une actualité..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Text style={styles.searchIcon}>🔍</Text>
      </View>

      {/* Catégories */}
      <View style={styles.categoriesContainer}>
        <Text style={styles.categoriesTitle}>📂 Catégories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          <TouchableOpacity
            style={[
              styles.categoryButton,
              !selectedCategory && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={styles.categoryIcon}>📋</Text>
            <Text
              style={[
                styles.categoryText,
                !selectedCategory && styles.categoryTextActive,
              ]}
            >
              Tous
            </Text>
          </TouchableOpacity>
          {categories.map(cat => {
            const categoryIcons = {
              'Annonce': '📢',
              'Tutoriel': '📚',
              'Maintenance': '⚙️',
              'Intégration': '🔗',
              'Sécurité': '🔒',
              'Événement': '🎉',
              'Mise à jour': '🔄',
            };
            const icon = categoryIcons[cat] || '📌';
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryButton,
                  selectedCategory === cat && styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={styles.categoryIcon}>{icon}</Text>
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === cat && styles.categoryTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Liste des actualités */}
      <View style={styles.newsListContainer}>
        {filteredNews.length > 0 ? (
          <FlatList
            data={filteredNews}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => {
              const isFavorite = favorites.some(fav => fav.id === item.id);
              return (
                <TouchableOpacity style={styles.newsItem}>
                  {/* Icône et catégorie */}
                  <View style={styles.newsTopBar}>
                    <View style={styles.newsIconCategory}>
                      <Text style={styles.newsIcon}>{item.fichier || '📰'}</Text>
                      <Text style={styles.newsCategory}>{item.categorie || 'Actualité'}</Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.favoriteIconButton}
                      onPress={() => toggleFavorite(item)}
                    >
                      <Ionicons 
                        name={isFavorite ? "heart" : "heart-outline"} 
                        size={22} 
                        color={isFavorite ? "#E74C3C" : "#BDC3C7"} 
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Titre et description */}
                  <Text style={styles.newsTitle}>{item.titre}</Text>
                  <Text style={styles.newsDescription} numberOfLines={2}>{item.description}</Text>

                  {/* Footer avec infos */}
                  <View style={styles.newsFooter}>
                    <View style={styles.newsStats}>
                      <View style={styles.statItem}>
                        <Ionicons name="eye" size={14} color="#7F8C8D" />
                        <Text style={styles.statText}>{item.vues || 0}</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Ionicons name="heart" size={14} color="#E74C3C" />
                        <Text style={styles.statText}>{item.likes || 0}</Text>
                      </View>
                    </View>
                    <Text style={styles.newsDate}>
                      {item.dateCreation ? new Date(item.dateCreation).toLocaleDateString('fr-FR') : ''}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        ) : (
          <Text style={styles.emptyText}>Aucune actualité trouvée</Text>
        )}
      </View>
    </ScrollView>
  );

  // Onglet Notifications
  const renderNotificationsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Notifications ({notifications.filter(n => !n.isRead).length})</Text>
      {notifications.length > 0 ? (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.notificationItem,
                !item.isRead && styles.unreadNotification,
              ]}
              onPress={() => markNotificationAsRead(item.id)}
            >
              <View style={styles.notificationContent}>
                <Text style={styles.notificationTitle}>{item.titre || item.title}</Text>
                <Text style={styles.notificationMessage}>{item.message}</Text>
                <Text style={styles.notificationTime}>
                  {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ''}
                </Text>
              </View>
              {!item.isRead && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          )}
        />
      ) : (
        <Text style={styles.emptyText}>Aucune notification</Text>
      )}
    </ScrollView>
  );

  // Onglet Favoris
  const renderFavoritesTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>❤️ Mes Favoris ({favoriteNews.length})</Text>
      {favoriteNews.length > 0 ? (
        <FlatList
          data={favoriteNews}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.newsItem}>
              {/* Icône et catégorie */}
              <View style={styles.newsTopBar}>
                <View style={styles.newsIconCategory}>
                  <Text style={styles.newsIcon}>{item.fichier || '📰'}</Text>
                  <Text style={styles.newsCategory}>{item.categorie || 'Actualité'}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.favoriteIconButton}
                  onPress={() => toggleFavorite(item)}
                >
                  <Ionicons 
                    name="heart" 
                    size={22} 
                    color="#E74C3C" 
                  />
                </TouchableOpacity>
              </View>

              {/* Titre et description */}
              <Text style={styles.newsTitle}>{item.titre}</Text>
              <Text style={styles.newsDescription} numberOfLines={2}>{item.description}</Text>

              {/* Footer avec infos */}
              <View style={styles.newsFooter}>
                <View style={styles.newsStats}>
                  <View style={styles.statItem}>
                    <Ionicons name="eye" size={14} color="#7F8C8D" />
                    <Text style={styles.statText}>{item.vues || 0}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Ionicons name="heart" size={14} color="#E74C3C" />
                    <Text style={styles.statText}>{item.likes || 0}</Text>
                  </View>
                </View>
                <Text style={styles.newsDate}>
                  {item.dateCreation ? new Date(item.dateCreation).toLocaleDateString('fr-FR') : ''}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <Text style={styles.emptyText}>Aucun favori pour le moment</Text>
      )}
    </ScrollView>
  );

  // Onglet Profil
  const renderProfileTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.profileContainer}>
        <View style={styles.profileHeader}>
          <Text style={styles.profileAvatar}>{profile.avatar}</Text>
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profileLevel}>{profile.role}</Text>
        </View>

        <View style={styles.profileInfoContainer}>
          <View style={styles.profileInfoItem}>
            <Text style={styles.profileInfoLabel}>📧 Email</Text>
            <Text style={styles.profileInfoValue}>{profile.email}</Text>
          </View>

          <View style={styles.profileInfoItem}>
            <Text style={styles.profileInfoLabel}>🎓 Spécialité</Text>
            <Text style={styles.profileInfoValue}>{profile.adresse}</Text>
          </View>

          <View style={styles.profileInfoItem}>
            <Text style={styles.profileInfoLabel}>📱 Téléphone</Text>
            <Text style={styles.profileInfoValue}>{profile.phoneNumber}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.editProfileButton}>
          <LinearGradient
            colors={['#667EEA', '#764BA2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.editProfileButtonGradient}
          >
            <Text style={styles.editProfileButtonText}>✏️ Modifier le profil</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#FFFFFF', '#F8F8F8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Actualités</Text>
          <TouchableOpacity 
            onPress={onLogout}
            style={styles.logoutButton}
          >
            <Text style={styles.logoutButtonText}>🚪 Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Contenu des onglets */}
        <View style={styles.tabsContent}>
          {activeTab === 0 && renderMenuTab()}
          {activeTab === 1 && renderNotificationsTab()}
          {activeTab === 2 && renderFavoritesTab()}
          {activeTab === 3 && renderProfileTab()}
        </View>

        {/* Navbar au bas */}
        <View style={styles.navbar}>
          <TouchableOpacity
            style={[styles.navButton, activeTab === 0 && styles.navButtonActive]}
            onPress={() => setActiveTab(0)}
          >
            <Text style={styles.navIcon}>📰</Text>
            <Text style={[styles.navLabel, activeTab === 0 && styles.navLabelActive]}>
              Menu
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navButton, activeTab === 1 && styles.navButtonActive]}
            onPress={() => setActiveTab(1)}
          >
            <Text style={styles.navIcon}>🔔</Text>
            <Text style={[styles.navLabel, activeTab === 1 && styles.navLabelActive]}>
              Notifications
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navButton, activeTab === 2 && styles.navButtonActive]}
            onPress={() => setActiveTab(2)}
          >
            <Text style={styles.navIcon}>❤️</Text>
            <Text style={[styles.navLabel, activeTab === 2 && styles.navLabelActive]}>
              Favoris
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navButton, activeTab === 3 && styles.navButtonActive]}
            onPress={() => setActiveTab(3)}
          >
            <Text style={styles.navIcon}>👤</Text>
            <Text style={[styles.navLabel, activeTab === 3 && styles.navLabelActive]}>
              Profil
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(102, 126, 234, 0.08)',
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#667EEA',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  headerSpacer: {
    width: 50,
  },
  logoutButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC3545',
  },
  tabsContent: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  // Recherche
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    backgroundColor: '#F8F8F8',
    borderRadius: 14,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
    color: '#333',
  },
  searchIcon: {
    fontSize: 18,
    marginLeft: 8,
  },
  // Catégories
  categoriesContainer: {
    marginBottom: 22,
  },
  categoriesTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 12,
    marginLeft: 2,
  },
  categoriesScroll: {
    flexDirection: 'row',
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    marginRight: 10,
    backgroundColor: '#F8F9FA',
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryButtonActive: {
    backgroundColor: '#667EEA',
    borderColor: '#667EEA',
    shadowColor: '#667EEA',
    shadowOpacity: 0.3,
    elevation: 3,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  // News List
  newsListContainer: {
    marginBottom: 20,
  },
  newsItem: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  newsTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  newsIconCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newsIcon: {
    fontSize: 24,
  },
  newsCategory: {
    fontSize: 12,
    fontWeight: '600',
    color: '#667EEA',
    backgroundColor: '#F0F4FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  favoriteIconButton: {
    padding: 8,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    lineHeight: 22,
    marginBottom: 8,
  },
  newsDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  newsStats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#7F8C8D',
    fontWeight: '500',
  },
  newsDate: {
    fontSize: 12,
    color: '#95A5A6',
    fontWeight: '500',
  },
  // Notifications
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 15,
  },
  notificationItem: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  unreadNotification: {
    backgroundColor: '#F8F8FF',
    borderColor: '#E8E8F8',
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 13,
    color: '#555',
    marginBottom: 6,
  },
  notificationTime: {
    fontSize: 12,
    color: '#999',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#667EEA',
    marginLeft: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 20,
  },
  // Profile
  profileContainer: {
    paddingBottom: 20,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 28,
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  profileAvatar: {
    fontSize: 70,
    marginBottom: 18,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  profileLevel: {
    fontSize: 15,
    color: '#667EEA',
    fontWeight: '700',
  },
  profileInfoContainer: {
    gap: 14,
    marginBottom: 24,
  },
  profileInfoItem: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  profileInfoLabel: {
    fontSize: 13,
    color: '#888',
    fontWeight: '700',
    marginBottom: 6,
  },
  profileInfoValue: {
    fontSize: 15,
    color: '#1A1A1A',
    fontWeight: '600',
  },
  editProfileButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#667EEA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  editProfileButtonGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editProfileButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  // Navbar
  navbar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderTopWidth: 1.5,
    borderTopColor: '#F0F0F0',
    paddingVertical: 12,
    paddingBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 5,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  navButtonActive: {
    borderTopWidth: 3,
    borderTopColor: '#667EEA',
    paddingTop: 5,
  },
  navIcon: {
    fontSize: 26,
    marginBottom: 6,
  },
  navLabel: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
  },
  navLabelActive: {
    color: '#667EEA',
    fontWeight: '700',
  },
});

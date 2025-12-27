import React, { useState, useMemo, useRef, useEffect } from 'react';
import { newsService, categoryService, userService } from '../services';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  FlatList,
  TextInput,
  Image,
  Dimensions,
  Alert,
  Modal,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function AdminDashboardScreen({ onBackPress, onLogout, publisherName = 'Admin' }) {
  const [currentTab, setCurrentTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminProfile, setAdminProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Charger les actualités et le profil au démarrage
  useEffect(() => {
    loadNews();
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setProfileLoading(true);
      const profile = await userService.getProfile();
      setAdminProfile({
        nom: `${profile.firstName} ${profile.lastName}`,
        email: profile.email,
        cin: profile.cin,
        role: 'Administrateur',
        departement: 'Direction Générale',
        telephone: profile.telephone || '+216 98 123 456',
        avatar: '👨‍💼',
      });
    } catch (error) {
      console.error('Erreur chargement profil admin:', error);
      // Fallback
      setAdminProfile({
        nom: publisherName,
        email: 'admin@university.edu',
        cin: 'N/A',
        role: 'Administrateur',
        departement: 'Direction Générale',
        telephone: '+216 98 123 456',
        avatar: '👨‍💼',
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const loadNews = async () => {
    try {
      setLoading(true);
      const response = await newsService.getAllNews(0, 100);
      const newsData = response.content.map(item => ({
        id: item.id,
        titre: item.titre,
        description: item.description,
        categorie: item.categoryName || 'Autre',
        publisher: item.publisherName || 'Admin',
        dateCreation: item.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
        epingle: item.isPinned || false,
        fichier: '📄',
        vues: item.viewsCount || 0,
        likes: item.likesCount || 0,
        statut: item.isActive ? 'accepte' : 'refuse',
      }));
      setNews(newsData);
    } catch (error) {
      console.error('Erreur chargement actualités:', error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  // Supprimer une actualité
  const handleDeleteNews = async (newsId) => {
    Alert.alert(
      'Confirmation',
      'Êtes-vous sûr de vouloir supprimer cette actualité?',
      [
        { text: 'Annuler', onPress: () => {}, style: 'cancel' },
        {
          text: 'Supprimer',
          onPress: async () => {
            try {
              await newsService.deleteNews(newsId);
              Alert.alert('Succès', 'Actualité supprimée');
              await loadNews();
            } catch (error) {
              console.error('Erreur suppression:', error);
              Alert.alert('Erreur', 'Impossible de supprimer l\'actualité');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  // Changer le statut d'une actualité
  const handleChangeStatus = (newsId, newStatus) => {
    setNews(news.map(n => 
      n.id === newsId ? { ...n, statut: newStatus } : n
    ));
    Alert.alert('Succès', `Statut changé en ${newStatus}`);
  };

  // Épingler/Dépingler une actualité
  const handleTogglePin = async (newsId) => {
    try {
      const newsItem = news.find(n => n.id === newsId);
      
      await newsService.updateNews(newsId, {
        titre: newsItem.titre,
        description: newsItem.description,
        categoryId: newsItem.categoryId || 1,
        isPinned: !newsItem.epingle,
        fileUrl: 'https://example.com/document.pdf',
      });
      
      Alert.alert('Succès', newsItem.epingle ? 'Actualité dépinglée' : 'Actualité épinglée');
      await loadNews();
    } catch (error) {
      console.error('Erreur épinglage:', error);
      Alert.alert('Erreur', 'Impossible de modifier l\'épinglage');
    }
  };

  // Extraire les catégories uniques
  const categories = useMemo(() => {
    return [...new Set(news.map(n => n.categorie))];
  }, [news]);

  // Actualités acceptées
  const acceptedNews = useMemo(() => {
    return news.filter(n => n.statut === 'accepte');
  }, [news]);

  // Statistiques (seulement actualités acceptées)
  const statistics = useMemo(() => {
    const accepted = acceptedNews;
    return {
      totalVues: accepted.reduce((sum, n) => sum + n.vues, 0),
      totalLikes: accepted.reduce((sum, n) => sum + n.likes, 0),
      totalEpingles: accepted.filter(n => n.epingle).length,
      totalActualites: accepted.length,
    };
  }, [acceptedNews]);

  // Filtrer les actualités acceptées
  const filteredAcceptedNews = useMemo(() => {
    let filtered = acceptedNews.filter(n => {
      const matchSearch =
        n.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = !selectedCategory || n.categorie === selectedCategory;
      return matchSearch && matchCategory;
    });
    return filtered;
  }, [acceptedNews, searchQuery, selectedCategory]);


  // Onglet Menu (Accueil)
  const renderMenuTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Statistiques - Design Professionnel */}
      <View style={styles.statsContainer}>
        <View style={styles.statsGrid}>
          {/* Carte Vues */}
          <View style={styles.statCardItem}>
            <LinearGradient
              colors={['#667EEA', '#764BA2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCardGradient}
            >
              <View style={styles.statCardContent}>
                <Text style={styles.statCardIcon}>👁️</Text>
                <Text style={styles.statCardNumber}>{statistics.totalVues}</Text>
                <Text style={styles.statCardLabel}>Vues Totales</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Carte Likes */}
          <View style={styles.statCardItem}>
            <LinearGradient
              colors={['#F093FB', '#8a7f80ff']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCardGradient}
            >
              <View style={styles.statCardContent}>
                <Text style={styles.statCardIcon}>❤️</Text>
                <Text style={styles.statCardNumber}>{statistics.totalLikes}</Text>
                <Text style={styles.statCardLabel}>Likes Totaux</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Carte Épingles */}
          <View style={styles.statCardItem}>
            <LinearGradient
              colors={['#d5dce2ff', '#595f60ff']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCardGradient}
            >
              <View style={styles.statCardContent}>
                <Text style={styles.statCardIcon}>📌</Text>
                <Text style={styles.statCardNumber}>{statistics.totalEpingles}</Text>
                <Text style={styles.statCardLabel}>Épingles</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Carte Actualités */}
          <View style={styles.statCardItem}>
            <LinearGradient
              colors={['#43E97B', '#77a59dff']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCardGradient}
            >
              <View style={styles.statCardContent}>
                <Text style={styles.statCardIcon}>📰</Text>
                <Text style={styles.statCardNumber}>{statistics.totalActualites}</Text>
                <Text style={styles.statCardLabel}>Actualités</Text>
              </View>
            </LinearGradient>
          </View>
        </View>
      </View>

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

      {/* Filtrer par catégories */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          <TouchableOpacity
            style={[
              styles.categoryButton,
              !selectedCategory && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text
              style={[
                styles.categoryText,
                !selectedCategory && styles.categoryTextActive,
              ]}
            >
              Tous
            </Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryButton,
                selectedCategory === cat && styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat && styles.categoryTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Liste des actualités acceptées */}
      <View style={styles.newsListContainer}>
        <Text style={styles.sectionTitle}>Actualités Validées ({filteredAcceptedNews.length})</Text>
        {filteredAcceptedNews.length > 0 ? (
          filteredAcceptedNews.map(item => (
            <View key={item.id} style={styles.newsCard}>
              <View style={styles.newsHeader}>
                <Text style={styles.newsTitle}>{item.titre}</Text>
                <Text style={styles.newsEmoji}>{item.fichier}</Text>
              </View>
              <Text style={styles.newsDescription} numberOfLines={2}>
                {item.description}
              </Text>
              <View style={styles.newsFooter}>
                <View style={styles.newsMetaRow}>
                  <Text style={styles.newsMeta}>👁️ {item.vues}</Text>
                  <Text style={styles.newsMeta}>❤️ {item.likes}</Text>
                  {item.epingle && <Text style={styles.newsMeta}>📌 Épinglé</Text>}
                </View>
                <View style={styles.newsActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleTogglePin(item.id)}
                  >
                    <Text style={styles.actionButtonText}>{item.epingle ? '📌 Dépingler' : '📌 Épingler'}</Text>
                  </TouchableOpacity>
                 
                 
                </View>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Aucune actualité validée</Text>
        )}
      </View>
    </ScrollView>
  );

  // Onglet Actualités
  const renderNewsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Gestion des Actualités</Text>
      {news.map(item => (
        <View key={item.id} style={styles.newsManagementCard}>
          <View style={styles.newsManagementHeader}>
            <View style={styles.newsManagementTitle}>
              <Text style={styles.newsTitle}>{item.titre}</Text>
              <View
                style={[
                  styles.statusBadge,
                  item.statut === 'accepte' && styles.statusAccepted,
                  item.statut === 'en_attente' && styles.statusPending,
                  item.statut === 'refuse' && styles.statusRefused,
                ]}
              >
                <Text style={styles.statusText}>
                  {item.statut === 'accepte' && '✅ Accepté'}
                  {item.statut === 'en_attente' && '⏳ En attente'}
                  {item.statut === 'refuse' && '❌ Refusé'}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.newsDescription} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.statusButtonsContainer}>
            <TouchableOpacity
              style={[styles.statusChangeButton, styles.acceptButton]}
              onPress={() => handleChangeStatus(item.id, 'accepte')}
            >
              <Text style={styles.statusChangeButtonText}>✅ Accepter</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.statusChangeButton, styles.pendingButton]}
              onPress={() => handleChangeStatus(item.id, 'en_attente')}
            >
              <Text style={styles.statusChangeButtonText}>⏳ En attente</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.statusChangeButton, styles.refuseButton]}
              onPress={() => handleChangeStatus(item.id, 'refuse')}
            >
              <Text style={styles.statusChangeButtonText}>❌ Refuser</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  // État pour le formulaire de publication
  const [publishTitle, setPublishTitle] = useState('');
  const [publishDescription, setPublishDescription] = useState('');
  const [publishCategory, setPublishCategory] = useState('');
  const [publishCategoryId, setPublishCategoryId] = useState(null);
  const [publishPin, setPublishPin] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [backendCategories, setBackendCategories] = useState([]);
  
  // État pour créer une nouvelle catégorie
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [showCreateCategory, setShowCreateCategory] = useState(false);
  const [createCategoryLoading, setCreateCategoryLoading] = useState(false);
  
  // État pour modifier le profil
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editProfileName, setEditProfileName] = useState('');
  const [editProfileEmail, setEditProfileEmail] = useState('');
  const [editProfileTelephone, setEditProfileTelephone] = useState('');
  const [editProfileLoading, setEditProfileLoading] = useState(false);

  // Charger les catégories au démarrage
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      console.log('Chargement des catégories...');
      const cats = await categoryService.getAllCategories();
      console.log('Catégories reçues:', cats);
      setBackendCategories(cats);
    } catch (error) {
      console.error('Erreur chargement catégories:', error);
      Alert.alert('Erreur', 'Impossible de charger les catégories');
    }
  };

  // Ouvrir le modal de modification du profil
  const handleOpenEditProfile = () => {
    if (adminProfile) {
      setEditProfileName(adminProfile.nom);
      setEditProfileEmail(adminProfile.email);
      setEditProfileTelephone(adminProfile.telephone);
      setShowEditProfile(true);
    }
  };

  // Modifier le profil
  const handleUpdateProfile = async () => {
    if (!editProfileName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un nom');
      return;
    }
    if (!editProfileEmail.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un email');
      return;
    }

    setEditProfileLoading(true);
    try {
      const nameParts = editProfileName.trim().split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ') || '';

      await userService.updateProfile({
        firstName: firstName,
        lastName: lastName,
        email: editProfileEmail,
        telephone: editProfileTelephone,
      });

      Alert.alert('Succès', 'Profil mis à jour!');
      
      // Mettre à jour le profil local
      if (adminProfile) {
        setAdminProfile({
          ...adminProfile,
          nom: editProfileName,
          email: editProfileEmail,
          telephone: editProfileTelephone,
        });
      }
      
      setShowEditProfile(false);
    } catch (error) {
      console.error('Erreur modification profil:', error);
      Alert.alert('Erreur', error.response?.data?.error || 'Erreur lors de la modification');
    } finally {
      setEditProfileLoading(false);
    }
  };

  // Créer une nouvelle catégorie
  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un nom de catégorie');
      return;
    }

    setCreateCategoryLoading(true);
    try {
      const newCat = await categoryService.createCategory({
        name: newCategoryName,
        description: newCategoryDesc,
      });
      
      Alert.alert('Succès', 'Catégorie créée!');
      
      // Ajouter la nouvelle catégorie à la liste
      setBackendCategories([...backendCategories, newCat]);
      
      // Sélectionner la nouvelle catégorie
      setPublishCategoryId(newCat.id);
      setPublishCategory(newCat.name);
      
      // Réinitialiser et fermer le formulaire
      setNewCategoryName('');
      setNewCategoryDesc('');
      setShowCreateCategory(false);
    } catch (error) {
      console.error('Erreur création catégorie:', error);
      Alert.alert('Erreur', error.response?.data?.error || 'Erreur lors de la création');
    } finally {
      setCreateCategoryLoading(false);
    }
  };

  // Fonction pour publier une actualité
  const handlePublishNews = async () => {
    if (!publishTitle.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un titre');
      return;
    }
    if (!publishDescription.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer une description');
      return;
    }
    if (!publishCategoryId) {
      Alert.alert('Erreur', 'Veuillez sélectionner une catégorie');
      return;
    }

    setPublishLoading(true);
    try {
      const newsData = {
        titre: publishTitle,
        description: publishDescription,
        categoryId: publishCategoryId,
        isPinned: publishPin,
        fileUrl: 'https://example.com/document.pdf',
      };

      await newsService.createNews(newsData);
      Alert.alert('Succès', 'Actualité publiée avec succès!');
      
      // Réinitialiser le formulaire
      setPublishTitle('');
      setPublishDescription('');
      setPublishCategory('');
      setPublishCategoryId(null);
      setPublishPin(false);
      
      // Recharger les actualités
      await loadNews();
    } catch (error) {
      console.error('Erreur publication:', error);
      Alert.alert('Erreur', error.response?.data?.error || 'Erreur lors de la publication');
    } finally {
      setPublishLoading(false);
    }
  };

  // Onglet Publier
  const renderPublishTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.publishContainer}>
        <Text style={styles.sectionTitle}>Créer une Actualité</Text>
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Titre *</Text>
            <TextInput
              style={styles.input}
              placeholder="Entrez le titre de l'actualité"
              placeholderTextColor="#999"
              value={publishTitle}
              onChangeText={setPublishTitle}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Entrez la description"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              value={publishDescription}
              onChangeText={setPublishDescription}
            />
          </View>

          <View style={styles.inputGroup}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={styles.label}>Catégorie *</Text>
              <TouchableOpacity 
                style={{ backgroundColor: '#6B2FB5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 }}
                onPress={() => setShowCreateCategory(true)}
              >
                <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '600' }}>➕ Créer</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.categorySelector}>
                {backendCategories.map(cat => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryOption,
                      publishCategoryId === cat.id && styles.categoryOptionActive,
                    ]}
                    onPress={() => {
                      setPublishCategoryId(cat.id);
                      setPublishCategory(cat.name);
                    }}
                  >
                    <Text
                      style={[
                        styles.categoryOptionText,
                        publishCategoryId === cat.id && styles.categoryOptionTextActive,
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Épingler cette actualité?</Text>
            <View style={styles.checkboxContainer}>
              <TouchableOpacity 
                style={styles.checkbox}
                onPress={() => setPublishPin(!publishPin)}
              >
                <Text style={styles.checkboxText}>{publishPin ? '☑️' : '☐'}</Text>
              </TouchableOpacity>
              <Text style={styles.checkboxLabel}>Oui, épingler</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.submitButton, publishLoading && { opacity: 0.5 }]}
            onPress={handlePublishNews}
            disabled={publishLoading}
          >
            <LinearGradient
              colors={['#6B2FB5', '#8B4FD9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitButtonGradient}
            >
              <Text style={styles.submitButtonText}>
                {publishLoading ? '⏳ Publication...' : '✍️ Publier l\'actualité'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  // Onglet Profil
  const renderProfileTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.profileContainer}>
        <View style={styles.profileHeader}>
          <Text style={styles.profileAvatar}>{adminProfile.avatar}</Text>
          <Text style={styles.profileName}>{adminProfile.nom}</Text>
          <Text style={styles.profileRole}>{adminProfile.role}</Text>
        </View>

        <View style={styles.profileInfoContainer}>
          <View style={styles.profileInfoItem}>
            <Text style={styles.profileInfoLabel}>Email</Text>
            <Text style={styles.profileInfoValue}>{adminProfile.email}</Text>
          </View>

          <View style={styles.profileInfoItem}>
            <Text style={styles.profileInfoLabel}>Département</Text>
            <Text style={styles.profileInfoValue}>{adminProfile.departement}</Text>
          </View>

          <View style={styles.profileInfoItem}>
            <Text style={styles.profileInfoLabel}>Téléphone</Text>
            <Text style={styles.profileInfoValue}>{adminProfile.telephone}</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.editProfileButton}
          onPress={handleOpenEditProfile}
        >
          <LinearGradient
            colors={['#6B2FB5', '#8B4FD9']}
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

  // Modal pour modifier le profil
  const renderEditProfileModal = () => (
    <Modal
      visible={showEditProfile}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowEditProfile(false)}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 40 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 20 }}>Modifier le Profil</Text>
          
          <View style={{ marginBottom: 15 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' }}>Nom Complet *</Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14 }}
              placeholder="Nom et prénom"
              placeholderTextColor="#999"
              value={editProfileName}
              onChangeText={setEditProfileName}
            />
          </View>

          <View style={{ marginBottom: 15 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' }}>Email *</Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14 }}
              placeholder="Email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              value={editProfileEmail}
              onChangeText={setEditProfileEmail}
            />
          </View>

          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' }}>Téléphone</Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14 }}
              placeholder="+216 XX XXX XXX"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              value={editProfileTelephone}
              onChangeText={setEditProfileTelephone}
            />
          </View>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity 
              style={{ flex: 1, backgroundColor: '#E0E0E0', padding: 12, borderRadius: 8 }}
              onPress={() => setShowEditProfile(false)}
            >
              <Text style={{ textAlign: 'center', fontWeight: '600', color: '#333' }}>Annuler</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{ flex: 1, backgroundColor: '#6B2FB5', padding: 12, borderRadius: 8 }}
              onPress={handleUpdateProfile}
              disabled={editProfileLoading}
            >
              <Text style={{ textAlign: 'center', fontWeight: '600', color: '#FFF' }}>
                {editProfileLoading ? '⏳...' : '✅ Enregistrer'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Modal pour créer une catégorie
  const renderCreateCategoryModal = () => (
    <Modal
      visible={showCreateCategory}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowCreateCategory(false)}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 40 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 20 }}>Créer une Catégorie</Text>
          
          <View style={{ marginBottom: 15 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' }}>Nom *</Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14 }}
              placeholder="Ex: Sécurité, Examen..."
              placeholderTextColor="#999"
              value={newCategoryName}
              onChangeText={setNewCategoryName}
            />
          </View>

          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' }}>Description (optionnel)</Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 12, fontSize: 14, height: 80, textAlignVertical: 'top' }}
              placeholder="Description de la catégorie..."
              placeholderTextColor="#999"
              multiline
              value={newCategoryDesc}
              onChangeText={setNewCategoryDesc}
            />
          </View>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity 
              style={{ flex: 1, backgroundColor: '#E0E0E0', padding: 12, borderRadius: 8 }}
              onPress={() => setShowCreateCategory(false)}
            >
              <Text style={{ textAlign: 'center', fontWeight: '600', color: '#333' }}>Annuler</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{ flex: 1, backgroundColor: '#6B2FB5', padding: 12, borderRadius: 8 }}
              onPress={handleCreateCategory}
              disabled={createCategoryLoading}
            >
              <Text style={{ textAlign: 'center', fontWeight: '600', color: '#FFF' }}>
                {createCategoryLoading ? '⏳...' : '✅ Créer'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#FFFFFF', '#F5F5F5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <TouchableOpacity 
            onPress={onLogout}
            style={styles.logoutButton}
          >
            <Text style={styles.logoutButtonText}>🚪 Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Contenu des onglets */}
        <View style={styles.tabsContent}>
          {currentTab === 0 && renderMenuTab()}
          {currentTab === 1 && renderNewsTab()}
          {currentTab === 2 && renderPublishTab()}
          {currentTab === 3 && renderProfileTab()}
        </View>

        {/* Navbar au bas */}
        <View style={styles.navbar}>
          <TouchableOpacity
            style={[styles.navButton, currentTab === 0 && styles.navButtonActive]}
            onPress={() => setCurrentTab(0)}
          >
            <Text style={styles.navIcon}>📊</Text>
            <Text style={[styles.navLabel, currentTab === 0 && styles.navLabelActive]}>
              Menu
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navButton, currentTab === 1 && styles.navButtonActive]}
            onPress={() => setCurrentTab(1)}
          >
            <Text style={styles.navIcon}>📰</Text>
            <Text style={[styles.navLabel, currentTab === 1 && styles.navLabelActive]}>
              Actualités
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navButton, currentTab === 2 && styles.navButtonActive]}
            onPress={() => setCurrentTab(2)}
          >
            <Text style={styles.navIcon}>✍️</Text>
            <Text style={[styles.navLabel, currentTab === 2 && styles.navLabelActive]}>
              Publier
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navButton, currentTab === 3 && styles.navButtonActive]}
            onPress={() => setCurrentTab(3)}
          >
            <Text style={styles.navIcon}>👤</Text>
            <Text style={[styles.navLabel, currentTab === 3 && styles.navLabelActive]}>
              Profil
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Modal pour modifier le profil */}
      {renderEditProfileModal()}
      
      {/* Modal pour créer une catégorie */}
      {renderCreateCategoryModal()}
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
    backgroundColor: 'rgba(107, 47, 181, 0.08)',
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6B2FB5',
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
  // Statistiques
  statsContainer: {
    marginBottom: 25,
    paddingHorizontal: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCardItem: {
    width: '48%',
    aspectRatio: 1.1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  statCardGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  statCardContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statCardIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  statCardNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 5,
  },
  statCardLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '600',
    textAlign: 'center',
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
  categoriesScroll: {
    flexDirection: 'row',
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
    marginRight: 12,
    backgroundColor: '#F5F5F5',
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
  },
  categoryButtonActive: {
    backgroundColor: '#6B2FB5',
    borderColor: '#6B2FB5',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  // Section Title
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 15,
  },
  // News List
  newsListContainer: {
    marginBottom: 20,
  },
  newsCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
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
  newsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    flex: 1,
    marginRight: 10,
    lineHeight: 22,
  },
  newsEmoji: {
    fontSize: 24,
  },
  newsDescription: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 14,
  },
  newsFooter: {
    gap: 12,
  },
  newsMetaRow: {
    flexDirection: 'row',
    gap: 18,
  },
  newsMeta: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  newsActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#6B2FB5',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6B2FB5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFF',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginTop: 20,
  },
  // News Management
  newsManagementCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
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
  newsManagementHeader: {
    marginBottom: 12,
  },
  newsManagementTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
  },
  statusAccepted: {
    backgroundColor: '#E8F5E9',
  },
  statusPending: {
    backgroundColor: '#FFF8E1',
  },
  statusRefused: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#333',
  },
  statusButtonsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  statusChangeButton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  acceptButton: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  pendingButton: {
    backgroundColor: '#FFF8E1',
    borderColor: '#FBC02D',
  },
  refuseButton: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  statusChangeButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
  },
  // Publish Form
  publishContainer: {
    paddingBottom: 20,
  },
  formContainer: {
    gap: 18,
  },
  inputGroup: {
    marginBottom: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    backgroundColor: '#F8F8F8',
    color: '#333',
  },
  textArea: {
    height: 110,
    textAlignVertical: 'top',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderWidth: 2,
    borderColor: '#6B2FB5',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
  },
  checkboxText: {
    fontSize: 16,
    color: '#6B2FB5',
  },
  checkboxLabel: {
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 15,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#6B2FB5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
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
  profileRole: {
    fontSize: 15,
    color: '#6B2FB5',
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
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  profileInfoValue: {
    fontSize: 15,
    color: '#1A1A1A',
    fontWeight: '600',
  },
  editProfileButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#6B2FB5',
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
    borderTopColor: '#6B2FB5',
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
    color: '#6B2FB5',
    fontWeight: '700',
  },
});

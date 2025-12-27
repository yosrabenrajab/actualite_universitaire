import React, { useState, useEffect } from 'react';
import { newsService, categoryService } from '../services';
import { convertNewsFrontendToBackend } from '../utils/conversions';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Switch,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function CreateEditNewsScreen({ news, onSave, onBackPress, navigation }) {
  const [titre, setTitre] = useState(news?.titre || '');
  const [description, setDescription] = useState(news?.description || '');
  const [contenuComplet, setContenuComplet] = useState(news?.contenuComplet || '');
  const [selectedCategory, setSelectedCategory] = useState(news?.categorie || null);
  const [epingle, setEpingle] = useState(news?.epingle || false);
  const [fichier, setFichier] = useState(news?.fichier || '📄');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditMode] = useState(!!news?.id);
  const newsId = news?.id;

  // Charger les catégories au démarrage
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await categoryService.getAllCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Erreur chargement catégories:', error);
      Alert.alert('Erreur', 'Impossible de charger les catégories');
    }
  };

  const handleSave = async () => {
    if (!titre.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un titre');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer une description');
      return;
    }
    if (!selectedCategory) {
      Alert.alert('Erreur', 'Veuillez sélectionner une catégorie');
      return;
    }

    setLoading(true);
    try {
      const newsData = convertNewsFrontendToBackend({
        titre,
        description,
        categorie: selectedCategory,
        epingle,
        fichier,
      });

      if (isEditMode) {
        await newsService.updateNews(newsId, newsData);
        Alert.alert('Succès', 'Actualité modifiée');
      } else {
        await newsService.createNews(newsData);
        Alert.alert('Succès', 'Actualité créée');
      }
      
      // Retour à l'écran précédent
      if (onSave) onSave(newsData);
      if (navigation) navigation.goBack();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      Alert.alert('Erreur', error.response?.data?.error || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#6B2FB5', '#5B1E9F', '#4A0E8F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {news ? 'Modifier' : 'Créer'} une Actualité
          </Text>
          <View style={{ width: 60 }} />
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Titre */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Titre *</Text>
          <TextInput
            style={styles.input}
            placeholder="Entrez le titre de l'actualité"
            placeholderTextColor="#999"
            value={titre}
            onChangeText={setTitre}
            maxLength={100}
          />
          <Text style={styles.charCount}>{titre.length}/100</Text>
        </View>

        {/* Description */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Entrez une description courte"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            maxLength={300}
            multiline
            numberOfLines={4}
          />
          <Text style={styles.charCount}>{description.length}/300</Text>
        </View>

        {/* Contenu Complet */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Contenu Complet</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Entrez le contenu complet de l'actualité"
            placeholderTextColor="#999"
            value={contenuComplet}
            onChangeText={setContenuComplet}
            maxLength={2000}
            multiline
            numberOfLines={6}
          />
          <Text style={styles.charCount}>{contenuComplet.length}/2000</Text>
        </View>

        {/* Catégorie */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Catégorie *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categorySelector}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryOption,
                    selectedCategory === cat.nom && styles.categoryOptionActive,
                  ]}
                  onPress={() => setSelectedCategory(cat.nom)}
                >
                  <Text
                    style={[
                      styles.categoryOptionText,
                      selectedCategory === cat.nom && styles.categoryOptionTextActive,
                    ]}
                  >
                    {cat.nom}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Fichier/Icône */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Icône/Fichier</Text>
          <View style={styles.emojiSelector}>
            {['📄', '📚', '⚙️', '🔗', '🎉', '📌'].map(emoji => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.emojiOption,
                  fichier === emoji && styles.emojiOptionActive,
                ]}
                onPress={() => setFichier(emoji)}
              >
                <Text style={styles.emojiText}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Épinglé */}
        <View style={styles.formGroup}>
          <View style={styles.switchContainer}>
            <Text style={styles.label}>Épingler cette actualité</Text>
            <Switch
              value={epingle}
              onValueChange={setEpingle}
              trackColor={{ false: '#E0E0E0', true: '#6B2FB5' }}
              thumbColor={epingle ? '#FFF' : '#999'}
            />
          </View>
          <Text style={styles.helperText}>
            Les actualités épinglées apparaissent en haut de la liste
          </Text>
        </View>

        {/* Boutons d'action */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onBackPress}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>
              {news ? '✏️ Modifier' : '✨ Publier'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    flex: 1,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 30,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    backgroundColor: '#F9F9F9',
    color: '#333',
  },
  textArea: {
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 6,
    textAlign: 'right',
  },
  categorySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFF',
  },
  categoryOptionActive: {
    backgroundColor: '#6B2FB5',
    borderColor: '#6B2FB5',
  },
  categoryOptionText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
  },
  categoryOptionTextActive: {
    color: '#FFF',
  },
  emojiSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  emojiOption: {
    width: '30%',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#F9F9F9',
    alignItems: 'center',
  },
  emojiOptionActive: {
    borderColor: '#6B2FB5',
    backgroundColor: '#F0E8FF',
  },
  emojiText: {
    fontSize: 32,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginTop: 6,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#6B2FB5',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
});

import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Share,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function NewsDetailScreen({ news, onBackPress }) {
  if (!news) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Aucune actualité sélectionnée</Text>
      </SafeAreaView>
    );
  }

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${news.titre}\n\n${news.description}\n\nLu sur Xinau News`,
        title: news.titre,
      });
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de partager');
    }
  };

  const handleSave = () => {
    Alert.alert('Succès', 'Actualité sauvegardée');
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
          <Text style={styles.headerTitle}>Détail</Text>
          <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
            <Text style={styles.shareButtonText}>📤</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Badge épinglé */}
        {news.epingle && (
          <View style={styles.pinnedBanner}>
            <Text style={styles.pinnedBannerText}>📌 Cette actualité est épinglée</Text>
          </View>
        )}

        {/* Icône/Illustration */}
        <View style={styles.illustrationContainer}>
          <Text style={styles.illustrationIcon}>{news.fichier}</Text>
        </View>

        {/* Titre */}
        <Text style={styles.title}>{news.titre}</Text>

        {/* Métadonnées */}
        <View style={styles.metadata}>
          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Catégorie</Text>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{news.categorie}</Text>
            </View>
          </View>

          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Date</Text>
            <Text style={styles.metadataValue}>{news.dateCreation}</Text>
          </View>

          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Publié par</Text>
            <Text style={styles.publisherName}>{news.publisher}</Text>
          </View>
        </View>

        {/* Séparateur */}
        <View style={styles.divider} />

        {/* Description complète */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{news.description}</Text>
        </View>

        {/* Contenu additionnel */}
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Contenu Complet</Text>
          <Text style={styles.sectionContent}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
          </Text>
        </View>

        {/* Boutons d'action */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>💾 Sauvegarder</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.shareActionButton} onPress={handleShare}>
            <Text style={styles.shareActionButtonText}>📤 Partager</Text>
          </TouchableOpacity>
        </View>

        {/* Contenu du fichier */}
        <View style={styles.fileSection}>
          <Text style={styles.sectionTitle}>Fichier Associé</Text>
          <View style={styles.fileContainer}>
            <Text style={styles.fileIcon}>{news.fichier}</Text>
            <View style={styles.fileInfo}>
              <Text style={styles.fileName}>document.pdf</Text>
              <Text style={styles.fileSize}>2.5 MB</Text>
            </View>
            <TouchableOpacity style={styles.downloadButton}>
              <Text style={styles.downloadButtonText}>⬇️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Espace vide */}
        <View style={{ height: 20 }} />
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
  shareButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  shareButtonText: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 50,
  },
  pinnedBanner: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  pinnedBannerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginBottom: 20,
  },
  illustrationIcon: {
    fontSize: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 20,
    lineHeight: 34,
  },
  metadata: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metadataLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
  },
  metadataValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  categoryBadge: {
    backgroundColor: '#E8D4F8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B2FB5',
  },
  publisherName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B2FB5',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 20,
  },
  descriptionSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  contentSection: {
    marginBottom: 20,
  },
  sectionContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  shareActionButton: {
    flex: 1,
    backgroundColor: '#6B2FB5',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  shareActionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  fileSection: {
    marginBottom: 20,
  },
  fileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  fileIcon: {
    fontSize: 36,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 12,
    color: '#999',
  },
  downloadButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#6B2FB5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  downloadButtonText: {
    fontSize: 20,
  },
});

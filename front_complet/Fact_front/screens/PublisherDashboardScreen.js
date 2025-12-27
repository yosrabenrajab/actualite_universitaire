import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  FlatList,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function PublisherDashboardScreen({
  onBackPress,
  onCreateNews,
  onEditNews,
  publisherName = 'Mon Dashboard',
}) {

  const handleDelete = (id) => {
    Alert.alert(
      'Confirmer la suppression',
      'Êtes-vous sûr de vouloir supprimer cette actualité ?',
      [
        { text: 'Annuler', onPress: () => {} },
        {
          text: 'Supprimer',
          onPress: () => {
            setMyNews(myNews.filter(news => news.id !== id));
            Alert.alert('Succès', 'Actualité supprimée');
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleEdit = (news) => {
    onEditNews(news);
  };

  const stats = [
    { label: 'Total', value: myNews.length, icon: '📰' },
    { label: 'Vues', value: myNews.reduce((sum, n) => sum + n.views, 0), icon: '👁️' },
    { label: 'Likes', value: myNews.reduce((sum, n) => sum + n.likes, 0), icon: '❤️' },
    { label: 'Épinglées', value: myNews.filter(n => n.epingle).length, icon: '📌' },
  ];

  const NewsItem = ({ news }) => (
    <View style={styles.newsItem}>
      <View style={styles.newsItemLeft}>
        <Text style={styles.newsItemIcon}>{news.fichier}</Text>
        <View style={styles.newsItemContent}>
          <Text style={styles.newsItemTitle} numberOfLines={2}>
            {news.titre}
          </Text>
          <View style={styles.newsItemMeta}>
            <Text style={styles.newsItemCategory}>{news.categorie}</Text>
            <Text style={styles.newsItemDate}>{news.dateCreation}</Text>
          </View>
          <View style={styles.newsItemStats}>
            <Text style={styles.stat}>👁️ {news.views}</Text>
            <Text style={styles.stat}>❤️ {news.likes}</Text>
          </View>
        </View>
      </View>

      {news.epingle && (
        <View style={styles.pinnedIndicator}>
          <Text>📌</Text>
        </View>
      )}

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEdit(news)}
        >
          <Text style={styles.actionButtonText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(news.id)}
        >
          <Text style={styles.actionButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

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
          <Text style={styles.headerTitle}>Mon Dashboard</Text>
          <View style={{ width: 60 }} />
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Publisher Info */}
        <View style={styles.publisherCard}>
          <Text style={styles.publisherIcon}>👤</Text>
          <View style={styles.publisherInfo}>
            <Text style={styles.publisherName}>{publisherName}</Text>
            <Text style={styles.publisherStatus}>Éditeur Vérifié ✓</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          {stats.map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Create Button */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={onCreateNews}
        >
          <Text style={styles.createButtonIcon}>✨</Text>
          <View style={styles.createButtonText}>
            <Text style={styles.createButtonTitle}>Créer une Actualité</Text>
            <Text style={styles.createButtonSubtitle}>
              Partagez vos nouvelles avec le public
            </Text>
          </View>
        </TouchableOpacity>

        {/* My News */}
        <View style={styles.myNewsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Mes Actualités</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{myNews.length}</Text>
            </View>
          </View>

          {myNews.length > 0 ? (
            <FlatList
              data={myNews}
              renderItem={({ item }) => <NewsItem news={item} />}
              keyExtractor={item => item.id.toString()}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>📭</Text>
              <Text style={styles.emptyStateText}>
                Aucune actualité pour le moment
              </Text>
              <Text style={styles.emptyStateSubtext}>
                Créez votre première actualité
              </Text>
            </View>
          )}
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
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
    flex: 1,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    paddingBottom: 30,
  },
  publisherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 20,
  },
  publisherIcon: {
    fontSize: 40,
    marginRight: 12,
  },
  publisherInfo: {
    flex: 1,
  },
  publisherName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  publisherStatus: {
    fontSize: 12,
    color: '#6B2FB5',
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingVertical: 12,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: '#6B2FB5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  createButtonIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  createButtonText: {
    flex: 1,
  },
  createButtonTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 2,
  },
  createButtonSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  myNewsSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  badge: {
    backgroundColor: '#6B2FB5',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF',
  },
  newsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  newsItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  newsItemIcon: {
    fontSize: 32,
    marginTop: 4,
  },
  newsItemContent: {
    flex: 1,
  },
  newsItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  newsItemMeta: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  newsItemCategory: {
    fontSize: 11,
    backgroundColor: '#E8D4F8',
    color: '#6B2FB5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    fontWeight: '500',
  },
  newsItemDate: {
    fontSize: 11,
    color: '#999',
  },
  newsItemStats: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  pinnedIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#FFE8E8',
  },
  actionButtonText: {
    fontSize: 16,
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 13,
    color: '#999',
  },
});

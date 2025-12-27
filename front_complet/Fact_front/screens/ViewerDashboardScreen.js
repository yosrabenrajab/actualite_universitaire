import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  FlatList,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { userService } from "../services/userService";
import { newsService } from "../services/newsService";
import { favoriteService } from "../services/favoriteService";
import { notificationService } from "../services/notificationService";



const ViewerDashboardScreen = ({ navigation, onBackPress }) => {
  const [activeTab, setActiveTab] = useState("profile");

  const [profile, setProfile] = useState({
    id: "",
    name: "",
    role: "",
    adresse: "",
    email: "",
    phoneNumber: "",
    
  });

  const [news, setNews] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(false);
  const [filteredNews, setFilteredNews] = useState([]);
  const [searchText, setSearchText] = useState("");

  // -------------------------------
  // 🔹 Charger données utilisateur
  // -------------------------------
  const handleFetchUser = async () => {
    try {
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
      console.log("Erreur profil :", error.message);
    }
  };

  // -------------------------------
  // 🔹 Charger actualités
  // -------------------------------
  const handleFetchNews = async () => {
    try {
      const data = await newsService.getNews(0, 100);
      setNews(data.content);
      setFilteredNews(data.content);
    } catch (error) {
      console.log("Erreur news :", error.message);
    }
  };

  // -------------------------------
  // 🔹 Charger favoris
  // -------------------------------
  const handleFetchFavorites = async () => {
    try {
      const favs = await favoriteService.getFavorites();
      setFavorites(favs);
    } catch (error) {
      console.log("Erreur favoris :", error.message);
    }
  };

  // -------------------------------
  // 🔹 Charger notifications
  // -------------------------------
  const handleFetchNotifications = async () => {
    try {
      const notif = await notificationService.getUnreadNotificationsList();
      setNotifications(notif);
    } catch (error) {
      console.log("Erreur notifications :", error.message);
    }
  };

  // -------------------------------
  // 🔹 Refresh data à chaque tab
  // -------------------------------
  useEffect(() => {
    setLoading(true);

    if (activeTab === "profile") handleFetchUser();
    if (activeTab === "news") handleFetchNews();
    if (activeTab === "favorites") handleFetchFavorites();
    if (activeTab === "notifications") handleFetchNotifications();

    setLoading(false);
  }, [activeTab]);

  // -------------------------------
  // 🔹 Impossible d'utiliser useMemo asynchrone → supprimé
  // -------------------------------

  // -------------------------------
  // 🔹 Gestion recherche actualités
  // -------------------------------
  const handleSearch = (text) => {
    setSearchText(text);
    setFilteredNews(
      news.filter((item) =>
        item.titre.toLowerCase().includes(text.toLowerCase())
      )
    );
  };

  // -------------------------------
  // 🔹 Ajouter / retirer favoris
  // -------------------------------
  const toggleFavorite = async (newsItem) => {
    try {
      const isFav = favorites.some((fav) => fav.id === newsItem.id);

      if (isFav) {
        await favoriteService.removeFavorite(newsItem.id);
      } else {
        await favoriteService.addFavorite(newsItem.id);
      }

      handleFetchFavorites();
    } catch (error) {
      console.log("Erreur favoris :", error.message);
    }
  };

  // -------------------------------
  // 🔹 Marquer notification lue
  // -------------------------------
  const handleNotificationClick = async (notif) => {
    try {
      await notificationService.markAsRead(notif.id);
      handleFetchNotifications();
    } catch (error) {
      console.log("Erreur notification :", error.message);
    }
  };

  // -------------------------------
  // 🔹 Rendu UI
  // -------------------------------

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Dashboard</Text>
      </View>

      {/* TABS */}
      <View style={styles.tabContainer}>
        {["profile", "news", "favorites", "notifications"].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tabButton,
              activeTab === tab && styles.activeTabButton,
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* CONTENU SELON TAB */}
      <View style={styles.content}>
        {/* 🔹 PROFIL */}
        {activeTab === "profile" && (
          <View style={styles.profileContainer}>
            <Image
              source={
                profile.picture
                  ? { uri: profile.picture }
                  : fallbackProfile
              }
              style={styles.profileImage}
            />

            <Text style={styles.profileName}>{profile.name}</Text>
            <Text style={styles.profileRole}>{profile.role}</Text>

            <Text style={styles.profileInfo}>📧 {profile.email}</Text>
            <Text style={styles.profileInfo}>📍 {profile.adresse}</Text>
            <Text style={styles.profileInfo}>📞 {profile.phoneNumber}</Text>
          </View>
        )}

        {/* 🔹 ACTUALITÉS */}
        {activeTab === "news" && (
          <>
            <TextInput
              style={styles.searchBar}
              placeholder="Rechercher..."
              value={searchText}
              onChangeText={handleSearch}
            />

            <FlatList
              data={filteredNews}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.newsItem}>
                  <Text style={styles.newsTitle}>{item.titre}</Text>
                  <Text style={styles.newsDescription}>{item.description}</Text>
                </TouchableOpacity>
              )}
            />
          </>
        )}

        {/* 🔹 FAVORIS */}
        {activeTab === "favorites" && (
          <FlatList
            data={favorites}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.newsItem}>
                <Text style={styles.newsTitle}>{item.titre}</Text>
                <TouchableOpacity onPress={() => toggleFavorite(item)}>
                  <Ionicons name="heart" size={26} color="red" />
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        )}

        {/* 🔹 NOTIFICATIONS */}
        {activeTab === "notifications" && (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.notificationItem}
                onPress={() => handleNotificationClick(item)}
              >
                <Text style={styles.notificationTitle}>{item.title}</Text>
                <Text style={styles.notificationMessage}>{item.message}</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </View>
  );
};

// ----------------------------------------------------------------
// 🔥 STYLE SHEET
// ----------------------------------------------------------------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2c3e50",
    padding: 15,
  },

  backButton: { marginRight: 10 },
  headerTitle: { color: "white", fontSize: 20, fontWeight: "bold" },

  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "white",
    paddingVertical: 10,
  },

  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  activeTabButton: {
    borderBottomWidth: 2,
    borderBottomColor: "#2980b9",
  },

  tabText: { color: "#555", fontSize: 16 },
  activeTabText: { color: "#2980b9", fontWeight: "bold" },

  content: { flex: 1, paddingHorizontal: 15, paddingTop: 10 },

  profileContainer: {
    alignItems: "center",
    marginTop: 20,
  },

  profileImage: {
    width: 110,
    height: 110,
    borderRadius: 60,
    marginBottom: 10,
  },

  profileName: { fontSize: 22, fontWeight: "bold" },
  profileRole: { fontSize: 16, color: "#555" },
  profileInfo: { fontSize: 14, marginTop: 6 },

  searchBar: {
    backgroundColor: "white",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },

  newsItem: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginVertical: 6,
    elevation: 2,
  },

  newsTitle: { fontSize: 18, fontWeight: "bold" },
  newsDescription: { color: "#666" },

  notificationItem: {
    backgroundColor: "white",
    padding: 15,
    marginVertical: 5,
    borderRadius: 8,
    elevation: 2,
  },

  notificationTitle: { fontWeight: "bold", fontSize: 16 },
  notificationMessage: { color: "#444" },
});

export default ViewerDashboardScreen;

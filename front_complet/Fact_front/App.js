import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import WelcomeScreen from './screens/WelcomeScreen';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import NewsListScreen from './screens/NewsListScreen';
import NewsDetailScreen from './screens/NewsDetailScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import CreateEditNewsScreen from './screens/CreateEditNewsScreen';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('welcome');
  const [selectedNews, setSelectedNews] = useState(null);
  const [editingNews, setEditingNews] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null); // 'publisher' ou 'viewer'
  const [userName, setUserName] = useState('');

  const handleCreateAccount = () => {
    setCurrentScreen('signup');
    console.log('Create Account pressed');
  };

  const handleBackFromLogin = () => {
    setCurrentScreen('welcome');
  };

  const handleBackFromSignup = () => {
    setCurrentScreen('welcome');
  };

  const handleNavigateToLogin = () => {
    setCurrentScreen('login');
  };

  const handleNavigateToSignup = () => {
    setCurrentScreen('signup');
  };

  const handleNewsSelect = (news) => {
    setSelectedNews(news);
    setCurrentScreen('newsDetail');
  };

  const handleBackFromNews = () => {
    setCurrentScreen('newsList');
  };

  const handleBackFromNewsList = () => {
    setCurrentScreen('welcome');
  };

  const handleCreateNews = () => {
    setEditingNews(null);
    setCurrentScreen('createEditNews');
  };

  const handleEditNews = (news) => {
    setEditingNews(news);
    setCurrentScreen('createEditNews');
  };

  const handleSaveNews = (news) => {
    // Ici, vous pouvez ajouter la logique pour sauvegarder l'actualité
    console.log('News saved:', news);
    setCurrentScreen('publisherDashboard');
  };

  const handleBackFromCreateNews = () => {
    setCurrentScreen('publisherDashboard');
  };

  const handleBackFromPublisherDashboard = () => {
    setCurrentScreen('welcome');
  };

  // Fonction de login (le rôle est défini lors de la création du compte)
  const handleLoginSubmit = (response) => {
    // response contient: { token, userId, role, firstName, lastName, cin, email }
    if (response && response.token) {
      setIsAuthenticated(true);
      setUserRole(response.role);
      setUserName(response.firstName + ' ' + response.lastName);
      
      // Redirection automatique selon le rôle
      if (response.role === 'PUBLISHER' || response.role === 'ADMIN') {
        setCurrentScreen('publisherDashboard');
      } else if (response.role === 'VIEWER') {
        setCurrentScreen('newsList');
      }
    }
  };

  // Fonction de signup avec rôle
  const handleSignupSubmit = (firstName, lastName, cin, email, password, role) => {
    // Simulation d'inscription
    if (cin && password && role) {
      setIsAuthenticated(true);
      setUserRole(role);
      setUserName(cin);
      
      // Redirection automatique selon le rôle
      if (role === 'publisher' || role === 'admin') {
        setCurrentScreen('publisherDashboard');
      } else if (role === 'viewer') {
        setCurrentScreen('newsList');
      }
    }
  };

  // Fonction de logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserRole(null);
    setUserName('');
    setCurrentScreen('welcome');
  };

  return (
    <SafeAreaView style={styles.container}>
      {currentScreen === 'welcome' ? (
        <WelcomeScreen 
          onCreateAccount={handleCreateAccount}
          onLogIn={handleNavigateToLogin}
        />
      ) : currentScreen === 'login' ? (
        <LoginScreen 
          onBackPress={handleBackFromLogin}
          onNavigateToSignup={handleNavigateToSignup}
          onLoginSubmit={handleLoginSubmit}
        />
      ) : currentScreen === 'signup' ? (
        <SignupScreen 
          onBackPress={handleBackFromSignup}
          onNavigateToLogin={handleNavigateToLogin}
          onSignupSubmit={handleSignupSubmit}
        />
      ) : currentScreen === 'newsList' ? (
        <NewsListScreen 
          onNewsSelect={handleNewsSelect}
          onBackPress={handleBackFromNewsList}
          onLogout={handleLogout}
        />
      ) : currentScreen === 'newsDetail' ? (
        <NewsDetailScreen 
          news={selectedNews}
          onBackPress={handleBackFromNews}
        />
      ) : currentScreen === 'publisherDashboard' ? (
        <AdminDashboardScreen 
          onBackPress={handleBackFromPublisherDashboard}
          onLogout={handleLogout}
          publisherName="Équipe Marketing"
        />
      ) : currentScreen === 'createEditNews' ? (
        <CreateEditNewsScreen 
          news={editingNews}
          onSave={handleSaveNews}
          onBackPress={handleBackFromCreateNews}
        />
      ) : null}
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});

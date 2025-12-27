import React, { useState } from 'react';
import { authService } from '../services';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Dimensions,
  SafeAreaView,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ onBackPress, onNavigateToSignup, onLoginSubmit }) {

  const [cin, setCin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async () => {
    console.log("Login button pressed !");
    if (!cin || !password) {
      Alert.alert('Erreur', 'Remplissez tous les champs');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login(cin, password);

      Alert.alert('Succès', 'Connecté');

      // Appeler le callback d'App.js avec les données
      if (onLoginSubmit) {
        onLoginSubmit(response);
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Erreur', error.response?.data?.error || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert('Mot de passe oublié', 'Fonction à implémenter');
  };

  const handleRememberMe = () => {
    // Logique pour "Se souvenir de moi"
  };

  const handleSignUpPress = () => {
    if (onNavigateToSignup) {
      onNavigateToSignup();
    }
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <LinearGradient
        colors={['#FFFFFF', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        {/* Animation Header */}
        <View style={styles.animationHeader}>
          <LottieView
            source={require('../assets/Educatin.json')}
            autoPlay
            loop
            style={styles.headerAnimation}
          />
          <TouchableOpacity
            style={styles.backButtonHeader}
            onPress={onBackPress}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.formScroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.mainTitle}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Ready to continue your learning journey?
          </Text>
          <Text style={styles.subtitle}>Your path is right here.</Text>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* CIN Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>CIN</Text>
            <TextInput
              style={styles.input}
              placeholder="Entrez votre CIN ou email"
              placeholderTextColor="#999"
              value={cin}
              onChangeText={setCin}
              keyboardType="default"
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Entrez votre mot de passe"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <Text style={styles.eyeIcon}>
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Remember Me & Forgot Password */}
          <View style={styles.optionsContainer}>
            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={styles.forgotPassword}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          {/* Log In Button */}
          <TouchableOpacity
            style={styles.logInButton}
            onPress={handleLoginSubmit}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#6B2FB5', '#6B2FB5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.logInButtonGradient}
            >
              <Text style={styles.logInButtonText}>Log in</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Sign Up Link */}
          <View style={styles.signUpContainer}>
            <Text style={styles.signUpText}>Don't have an account? </Text>
            <TouchableOpacity onPress={handleSignUpPress}>
              <Text style={styles.signUpLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>

        </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  container: {
    flex: 1,
  },
  animationHeader: {
    height: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  headerAnimation: {
    width: width * 0.5,
    height: width * 0.5,
  },
  backButtonHeader: {
    position: 'absolute',
    top: 10,
    left: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    zIndex: 10,
  },
  formScroll: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B2FB5',
  },
  titleContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  formContainer: {
    gap: 20,
  },
  inputGroup: {
    marginBottom: 5,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    backgroundColor: '#F9F9F9',
    color: '#333',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F9F9F9',
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 14,
    color: '#333',
  },
  eyeIcon: {
    fontSize: 18,
    paddingRight: 8,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 5,
  },
  rememberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderColor: '#6B2FB5',
    borderRadius: 4,
    backgroundColor: '#FFF',
  },
  rememberText: {
    fontSize: 13,
    color: '#666',
  },
  forgotPassword: {
    fontSize: 13,
    color: '#6B2FB5',
    fontWeight: '500',
  },
  logInButton: {
    marginTop: 10,
    overflow: 'hidden',
    borderRadius: 50,
  },
  logInButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logInButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  signUpText: {
    fontSize: 14,
    color: '#666',
  },
  signUpLink: {
    fontSize: 14,
    color: '#6B2FB5',
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 15,
    gap: 10,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  dividerText: {
    fontSize: 13,
    color: '#999',
    fontWeight: '500',
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  socialButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9F9F9',
  },
  socialIcon: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
});

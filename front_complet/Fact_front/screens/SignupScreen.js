import React, { useState } from 'react';
import { authService } from '../services';
import { convertRoleToBackend } from '../utils/conversions';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

export default function SignupScreen({ onBackPress, onNavigateToLogin, onSignupSubmit }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [cin, setCin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('viewer');
  const [loading, setLoading] = useState(false);

  const handleSignupSubmit = async () => {
    if (!firstName || !lastName || !cin || !email || !password || !selectedRole) {
      Alert.alert('Erreur', 'Remplissez tous les champs');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.signup({
        firstName,
        lastName,
        cin,
        email,
        password,
        role: convertRoleToBackend(selectedRole),
      });

      Alert.alert('Succès', 'Compte créé avec succès');
      
      // Utilisation de la prop pour naviguer vers login
      onNavigateToLogin?.();
    } catch (error) {
      Alert.alert('Erreur', error.response?.data?.error || 'Erreur d\'inscription');
    } finally {
      setLoading(false);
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
            <Text style={styles.mainTitle}>Create Account</Text>
            <Text style={styles.subtitle}>
              Join us today and start your journey
            </Text>
          </View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            {/* First Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Prénom</Text>
              <TextInput
                style={styles.input}
                placeholder="Entrez votre prénom"
                placeholderTextColor="#999"
                value={firstName}
                onChangeText={setFirstName}
                keyboardType="default"
              />
            </View>

            {/* Last Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nom</Text>
              <TextInput
                style={styles.input}
                placeholder="Entrez votre nom"
                placeholderTextColor="#999"
                value={lastName}
                onChangeText={setLastName}
                keyboardType="default"
              />
            </View>

            {/* CIN */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>CIN</Text>
              <TextInput
                style={styles.input}
                placeholder="Entrez votre numéro CIN"
                placeholderTextColor="#999"
                value={cin}
                onChangeText={setCin}
                keyboardType="numeric"
              />
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="Entrez votre email"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password */}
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

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirmer le mot de passe</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirmez votre mot de passe"
                  placeholderTextColor="#999"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.eyeIcon}>
                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Role Selection */}
            <View style={styles.roleContainer}>
              <Text style={styles.label}>Rôle</Text>
              <View style={styles.roleButtonsContainer}>
                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    selectedRole === 'viewer' && styles.roleButtonActive,
                  ]}
                  onPress={() => setSelectedRole('viewer')}
                >
                  <View
                    style={[
                      styles.radioButton,
                      selectedRole === 'viewer' && styles.radioButtonActive,
                    ]}
                  />
                  <Text
                    style={[
                      styles.roleButtonText,
                      selectedRole === 'viewer' && styles.roleButtonTextActive,
                    ]}
                  >
                    Viewer
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    selectedRole === 'publisher' && styles.roleButtonActive,
                  ]}
                  onPress={() => setSelectedRole('publisher')}
                >
                  <View
                    style={[
                      styles.radioButton,
                      selectedRole === 'publisher' && styles.radioButtonActive,
                    ]}
                  />
                  <Text
                    style={[
                      styles.roleButtonText,
                      selectedRole === 'publisher' && styles.roleButtonTextActive,
                    ]}
                  >
                    Admin
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sign Up Button */}
            <TouchableOpacity
              style={styles.signUpButton}
              onPress={handleSignupSubmit}
              activeOpacity={0.8}
              disabled={loading}
            >
              <LinearGradient
                colors={['#a16edfff', '#6B2FB5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signUpButtonGradient}
              >
                <Text style={styles.signUpButtonText}>
                  {loading ? 'Loading...' : 'Sign Up'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Log In Link */}
            <View style={styles.logInContainer}>
              <Text style={styles.logInText}>Already have an account? </Text>
              <TouchableOpacity onPress={onNavigateToLogin}>
                <Text style={styles.logInLink}>Log In</Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

// Styles inchangés
const styles = StyleSheet.create({
  safeContainer: { flex: 1, backgroundColor: '#FFF' },
  container: { flex: 1 },
  animationHeader: { height: height * 0.25, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  headerAnimation: { width: width * 0.5, height: width * 0.5 },
  backButtonHeader: { position: 'absolute', top: 10, left: 20, paddingVertical: 8, paddingHorizontal: 12, zIndex: 10 },
  backButtonText: { fontSize: 16, fontWeight: '600', color: '#6B2FB5' },
  formScroll: { flex: 1, backgroundColor: '#FFF' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  titleContainer: { marginBottom: 25, alignItems: 'center' },
  mainTitle: { fontSize: 32, fontWeight: '700', color: '#333', marginBottom: 12 },
  subtitle: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20 },
  formContainer: { gap: 16 },
  inputGroup: { marginBottom: 5 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, backgroundColor: '#F9F9F9', color: '#333' },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, paddingHorizontal: 16, backgroundColor: '#F9F9F9' },
  passwordInput: { flex: 1, paddingVertical: 14, fontSize: 14, color: '#333' },
  eyeIcon: { fontSize: 18, paddingRight: 8 },
  roleContainer: { marginVertical: 10 },
  roleButtonsContainer: { flexDirection: 'row', gap: 12 },
  roleButton: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderWidth: 2, borderColor: '#E0E0E0', borderRadius: 12, backgroundColor: '#F9F9F9' },
  roleButtonActive: { borderColor: '#6B2FB5', backgroundColor: 'rgba(255, 153, 216, 0.08)' },
  radioButton: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#E0E0E0', marginRight: 10 },
  radioButtonActive: { borderColor: '#6B2FB5', backgroundColor: '#6B2FB5' },
  roleButtonText: { fontSize: 14, color: '#666', fontWeight: '500' },
  roleButtonTextActive: { color: '#6B2FB5', fontWeight: '600' },
  signUpButton: { marginTop: 10, overflow: 'hidden', borderRadius: 50 },
  signUpButtonGradient: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  signUpButtonText: { fontSize: 16, fontWeight: '600', color: '#FFF' },
  logInContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 15 },
  logInText: { fontSize: 14, color: '#666' },
  logInLink: { fontSize: 14, color: '#6B2FB5', fontWeight: '600' },
});

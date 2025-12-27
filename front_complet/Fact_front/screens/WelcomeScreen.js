import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
  SafeAreaView,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen({ onCreateAccount, onLogIn }) {
  return (
    <SafeAreaView style={styles.safeContainer}>
      <LinearGradient
        colors={['#fbffffff', '#ffffffff']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.contentContainer}>
          {/* Logo Section - Centered and Large */}
          <View style={styles.logoSection}>
            <Image
              source={require('../assets/logo_app-removebg-preview.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.createAccountButton}
              onPress={onCreateAccount}
              activeOpacity={0.8}
            >
              <Text style={styles.createAccountText}>Create Account</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.logInButton}
              onPress={onLogIn}
              activeOpacity={0.8}
            >
              <Text style={styles.logInText}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  logoSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: width * 0.85,
    height: width * 0.85,
  },
  textSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
  welcomeText: {
    fontSize: 40,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  illustrationArea: {
    height: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  lottieAnimation: {
    width: width * 0.6,
    height: width * 0.6,
  },
  buttonContainer: {
    marginBottom: height * 0.05,
    gap: 15,
  },
  createAccountButton: {
    backgroundColor: '#6B2FB5',
    borderRadius: 50,
    paddingVertical: 16,
    paddingHorizontal: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  createAccountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  logInButton: {
    backgroundColor: 'rgba(107, 47, 181, 0.1)',
    borderRadius: 50,
    paddingVertical: 16,
    paddingHorizontal: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#6B2FB5',
  },
  logInText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B2FB5',
  },
});

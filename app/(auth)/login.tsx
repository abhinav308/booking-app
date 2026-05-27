import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';

const BRAND_COLOR = '#FF385C';
const TEXT_PRIMARY = '#222222';
const TEXT_SECONDARY = '#717171';
const BORDER_COLOR = '#E8E8E8';
const BACKGROUND = '#FFFFFF';
const SURFACE = '#F7F7F7';

export default function LoginScreen() {
  const { login, loginWithGoogle, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleLogin = async () => {
    setError('');
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      await login(email, password, false);
      router.replace('/(app)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await loginWithGoogle();
      router.replace('/(app)');
    } catch (err) {
      Alert.alert('Google Login Error', err instanceof Error ? err.message : 'Google login failed');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: BACKGROUND }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🏠</Text>
          <Text style={[styles.title, { color: TEXT_PRIMARY }]}>Welcome back to Stayfinder</Text>
          <Text style={[styles.subtitle, { color: TEXT_SECONDARY }]}>Sign in to your account</Text>
        </View>

        {/* Error Message */}
        {error ? (
          <View style={[styles.errorContainer, { backgroundColor: '#FFE5E5', borderColor: BRAND_COLOR }]}>
            <Text style={[styles.errorText, { color: BRAND_COLOR }]}>⚠️ {error}</Text>
          </View>
        ) : null}

        {/* Form */}
        <View style={styles.form}>
          {/* Email Input */}
          <View
            style={[
              styles.inputContainer,
              {
                borderColor: focusedField === 'email' ? BRAND_COLOR : BORDER_COLOR,
                backgroundColor: focusedField === 'email' ? '#FFFBFB' : SURFACE,
              },
            ]}
          >
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={[styles.input, { color: TEXT_PRIMARY }]}
              placeholder="your@email.com"
              placeholderTextColor={TEXT_SECONDARY}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              editable={!isLoading}
            />
          </View>

          {/* Password Input */}
          <View
            style={[
              styles.inputContainer,
              {
                borderColor: focusedField === 'password' ? BRAND_COLOR : BORDER_COLOR,
                backgroundColor: focusedField === 'password' ? '#FFFBFB' : SURFACE,
              },
            ]}
          >
            <View style={styles.passwordHeader}>
              <Text style={styles.inputLabel}>Password</Text>
              <Link href="/(auth)/forgot-password" asChild>
                <TouchableOpacity disabled={isLoading}>
                  <Text style={[styles.forgotLink, { color: BRAND_COLOR }]}>Forgot?</Text>
                </TouchableOpacity>
              </Link>
            </View>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={[styles.input, { color: TEXT_PRIMARY, flex: 1 }]}
                placeholder="••••••••"
                placeholderTextColor={TEXT_SECONDARY}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                editable={!isLoading}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} disabled={isLoading}>
                <Text style={styles.toggleText}>{showPassword ? '👁' : '👁‍🗨'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.button, { backgroundColor: BRAND_COLOR, opacity: isLoading ? 0.7 : 1 }]}
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>{isLoading ? 'Signing in...' : 'Log In'}</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={[styles.divider, { backgroundColor: BORDER_COLOR }]} />
            <Text style={[styles.dividerText, { color: TEXT_SECONDARY }]}>or</Text>
            <View style={[styles.divider, { backgroundColor: BORDER_COLOR }]} />
          </View>

{/* Google Button */}
           <TouchableOpacity 
             style={[styles.googleButton, { borderColor: BORDER_COLOR }]} 
             disabled={isLoading}
             onPress={handleGoogleLogin}
           >
             <Text style={styles.googleIcon}>🔍</Text>
             <Text style={[styles.googleText, { color: TEXT_PRIMARY }]}>Continue with Google</Text>
             
           </TouchableOpacity>

          {/* Signup Link */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: TEXT_SECONDARY }]}>Don't have an account? </Text>
            <Link href="/(auth)/signup" asChild>
              <TouchableOpacity disabled={isLoading}>
                <Text style={[styles.signupLink, { color: BRAND_COLOR }]}>Sign up</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>

        {/* Terms Footer */}
        <Text style={[styles.terms, { color: TEXT_SECONDARY }]}>
          By logging in, you agree to Stayfinder's Terms & Conditions
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingVertical: 40, minHeight: '100%' },
  header: { marginBottom: 32, alignItems: 'center' },
  logo: { fontSize: 56, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: 'center' },
  errorContainer: { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 20 },
  errorText: { fontSize: 14, fontWeight: '500' },
  form: { marginBottom: 32 },
  inputContainer: { borderRadius: 16, borderWidth: 1.5, marginBottom: 16, padding: 16 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#222222', marginBottom: 8 },
  input: { fontSize: 16, fontWeight: '400', minHeight: 40 },
  passwordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  passwordInputWrapper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggleText: { fontSize: 16 },
  forgotLink: { fontSize: 14, fontWeight: '500' },
  button: { borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 8, elevation: 3 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '700' },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 24, gap: 12 },
  divider: { flex: 1, height: 1 },
  dividerText: { fontSize: 14, fontWeight: '500' },
  googleButton: { borderRadius: 12, borderWidth: 1.5, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  googleIcon: { fontSize: 18 },
  googleText: { fontSize: 14, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  footerText: { fontSize: 14 },
  signupLink: { fontSize: 14, fontWeight: '700' },
  terms: { fontSize: 12, textAlign: 'center', marginTop: 24 },
});

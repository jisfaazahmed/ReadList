import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRegisterMutation } from '../../api/authApi';
import { AppButton } from '../../components/AppButton';
import { AppIcon } from '../../components/AppIcon';
import { IconButton } from '../../components/IconButton';
import type { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/useTheme';
import { RegisterFormValues, registerSchema } from './authSchema';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setApiError(null);
    try {
      const created = await registerUser({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      }).unwrap();

      navigation.navigate('Login', {
        registeredUsername: created.username || values.username.trim(),
      });
    } catch {
      setApiError(
        'Could not complete registration. Please check your connection and try again.',
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { padding: theme.spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <IconButton
            icon="arrow-left"
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back to sign in"
            backgroundColor={theme.colors.surfaceMuted}
          />
        </View>

        <Text
          style={[
            theme.typography.heading,
            { color: theme.colors.textPrimary, marginTop: theme.spacing.md },
          ]}
        >
          Create Account
        </Text>
        <Text
          style={[
            theme.typography.body,
            {
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.xs,
              marginBottom: theme.spacing.lg,
            },
          ]}
        >
          Register a new profile (simulated via DummyJSON /users/add).
        </Text>

        {apiError ? (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: theme.colors.dangerSoft,
                borderRadius: theme.radii.md,
                padding: theme.spacing.md,
                marginBottom: theme.spacing.lg,
              },
            ]}
          >
            <AppIcon
              name="alert-circle"
              size={18}
              color={theme.colors.danger}
              style={{ marginRight: theme.spacing.sm }}
            />
            <Text
              style={[
                theme.typography.caption,
                styles.bannerText,
                { color: theme.colors.danger },
              ]}
            >
              {apiError}
            </Text>
          </View>
        ) : null}

        <View style={styles.nameRow}>
          <View style={styles.nameField}>
            <Text
              style={[
                theme.typography.label,
                {
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.xs,
                },
              ]}
            >
              First Name
            </Text>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Alex"
                  placeholderTextColor={theme.colors.textMuted}
                  style={[
                    theme.typography.body,
                    styles.plainInput,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: errors.firstName
                        ? theme.colors.danger
                        : theme.colors.border,
                      borderRadius: theme.radii.md,
                      minHeight: theme.touchTarget.minHeight,
                      color: theme.colors.textPrimary,
                      paddingHorizontal: theme.spacing.md,
                    },
                  ]}
                />
              )}
            />
            {errors.firstName ? (
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.danger, marginTop: theme.spacing.xs },
                ]}
              >
                {errors.firstName.message}
              </Text>
            ) : null}
          </View>

          <View style={styles.nameField}>
            <Text
              style={[
                theme.typography.label,
                {
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.xs,
                },
              ]}
            >
              Last Name
            </Text>
            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Reader"
                  placeholderTextColor={theme.colors.textMuted}
                  style={[
                    theme.typography.body,
                    styles.plainInput,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: errors.lastName
                        ? theme.colors.danger
                        : theme.colors.border,
                      borderRadius: theme.radii.md,
                      minHeight: theme.touchTarget.minHeight,
                      color: theme.colors.textPrimary,
                      paddingHorizontal: theme.spacing.md,
                    },
                  ]}
                />
              )}
            />
            {errors.lastName ? (
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.danger, marginTop: theme.spacing.xs },
                ]}
              >
                {errors.lastName.message}
              </Text>
            ) : null}
          </View>
        </View>

        <Text
          style={[
            theme.typography.label,
            {
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.md,
              marginBottom: theme.spacing.xs,
            },
          ]}
        >
          Username
        </Text>
        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="alex_reader"
              placeholderTextColor={theme.colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                theme.typography.body,
                styles.plainInput,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: errors.username
                    ? theme.colors.danger
                    : theme.colors.border,
                  borderRadius: theme.radii.md,
                  minHeight: theme.touchTarget.minHeight,
                  color: theme.colors.textPrimary,
                  paddingHorizontal: theme.spacing.md,
                },
              ]}
            />
          )}
        />
        {errors.username ? (
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.danger, marginTop: theme.spacing.xs },
            ]}
          >
            {errors.username.message}
          </Text>
        ) : null}

        <Text
          style={[
            theme.typography.label,
            {
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.md,
              marginBottom: theme.spacing.xs,
            },
          ]}
        >
          Email
        </Text>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="alex@example.com"
              placeholderTextColor={theme.colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                theme.typography.body,
                styles.plainInput,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: errors.email
                    ? theme.colors.danger
                    : theme.colors.border,
                  borderRadius: theme.radii.md,
                  minHeight: theme.touchTarget.minHeight,
                  color: theme.colors.textPrimary,
                  paddingHorizontal: theme.spacing.md,
                },
              ]}
            />
          )}
        />
        {errors.email ? (
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.danger, marginTop: theme.spacing.xs },
            ]}
          >
            {errors.email.message}
          </Text>
        ) : null}

        <Text
          style={[
            theme.typography.label,
            {
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.md,
              marginBottom: theme.spacing.xs,
            },
          ]}
        >
          Password
        </Text>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <View
              style={[
                styles.inputRow,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: errors.password
                    ? theme.colors.danger
                    : theme.colors.border,
                  borderRadius: theme.radii.md,
                  minHeight: theme.touchTarget.minHeight,
                  paddingLeft: theme.spacing.md,
                },
              ]}
            >
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="At least 6 characters"
                placeholderTextColor={theme.colors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                style={[
                  theme.typography.body,
                  styles.input,
                  { color: theme.colors.textPrimary },
                ]}
              />
              <IconButton
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword(prev => !prev)}
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
                color={theme.colors.textMuted}
                size={18}
              />
            </View>
          )}
        />
        {errors.password ? (
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.danger, marginTop: theme.spacing.xs },
            ]}
          >
            {errors.password.message}
          </Text>
        ) : null}

        <Text
          style={[
            theme.typography.label,
            {
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.md,
              marginBottom: theme.spacing.xs,
            },
          ]}
        >
          Confirm Password
        </Text>
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="Re-enter password"
              placeholderTextColor={theme.colors.textMuted}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              style={[
                theme.typography.body,
                styles.plainInput,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: errors.confirmPassword
                    ? theme.colors.danger
                    : theme.colors.border,
                  borderRadius: theme.radii.md,
                  minHeight: theme.touchTarget.minHeight,
                  color: theme.colors.textPrimary,
                  paddingHorizontal: theme.spacing.md,
                },
              ]}
            />
          )}
        />
        {errors.confirmPassword ? (
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.danger, marginTop: theme.spacing.xs },
            ]}
          >
            {errors.confirmPassword.message}
          </Text>
        ) : null}

        <AppButton
          label="Create Account"
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
          icon="user-plus"
          fullWidth
          style={{ marginTop: theme.spacing.xl }}
        />

        <View style={styles.footerRow}>
          <Text
            style={[
              theme.typography.body,
              { color: theme.colors.textSecondary },
            ]}
          >
            Already have an account?{' '}
          </Text>
          <Pressable
            onPress={() => navigation.navigate('Login')}
            style={styles.linkButton}
            accessibilityRole="button"
          >
            <Text
              style={[
                theme.typography.subtitle,
                styles.linkLabel,
                { color: theme.colors.primary },
              ]}
            >
              Sign in
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  headerRow: {
    alignItems: 'flex-start',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bannerText: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  nameField: {
    flex: 1,
  },
  plainInput: {
    borderWidth: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  linkButton: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  linkLabel: {
    fontWeight: '600',
  },
});

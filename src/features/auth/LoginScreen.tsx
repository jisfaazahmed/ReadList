import React, { useEffect, useState } from 'react';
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
import { useLoginMutation } from '../../api/authApi';
import { AppButton } from '../../components/AppButton';
import { AppIcon } from '../../components/AppIcon';
import { IconButton } from '../../components/IconButton';
import type { AuthStackParamList } from '../../navigation/types';
import { useAppDispatch } from '../../store/hooks';
import { useTheme } from '../../theme/useTheme';
import { LoginFormValues, loginSchema } from './authSchema';
import { setCredentials } from './authSlice';
import { saveAuthToken } from './tokenStorage';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const { theme, isDark, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const registeredUsername = route.params?.registeredUsername;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: registeredUsername ?? '',
      password: '',
    },
  });

  useEffect(() => {
    if (registeredUsername) {
      setValue('username', registeredUsername);
    }
  }, [registeredUsername, setValue]);

  const fillDemoCredentials = () => {
    setApiError(null);
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  const onSubmit = async (values: LoginFormValues) => {
    setApiError(null);
    try {
      const response = await login({
        username: values.username.trim(),
        password: values.password,
      }).unwrap();

      await saveAuthToken(response.accessToken);
      dispatch(
        setCredentials({
          id: response.id,
          username: response.username,
          email: response.email,
          firstName: response.firstName,
          lastName: response.lastName,
          image: response.image,
        }),
      );
    } catch (err: unknown) {
      const message =
        typeof err === 'object' &&
        err !== null &&
        'data' in err &&
        typeof (err as { data?: { message?: string } }).data?.message ===
          'string'
          ? (err as { data: { message: string } }).data.message
          : 'Unable to sign in. Check your credentials and network connection.';
      setApiError(message);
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
        <View style={styles.topBar}>
          <IconButton
            icon={isDark ? 'sun' : 'moon'}
            onPress={toggleTheme}
            accessibilityLabel={
              isDark ? 'Switch to light mode' : 'Switch to dark mode'
            }
            backgroundColor={theme.colors.surfaceMuted}
          />
        </View>

        <View style={styles.brandSection}>
          <View
            style={[
              styles.logoBadge,
              {
                backgroundColor: theme.colors.accentSoft,
                borderRadius: theme.radii.lg,
              },
            ]}
          >
            <AppIcon
              name="book-open"
              size={30}
              color={theme.colors.primary}
            />
          </View>
          <Text
            style={[
              theme.typography.display,
              { color: theme.colors.textPrimary, marginTop: theme.spacing.md },
            ]}
          >
            ReadList
          </Text>
          <Text
            style={[
              theme.typography.body,
              styles.subtitleCenter,
              {
                color: theme.colors.textSecondary,
                marginTop: theme.spacing.xs,
              },
            ]}
          >
            Sign in to explore Open Library and curate your reading list.
          </Text>
        </View>

        {registeredUsername ? (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: theme.colors.successSoft,
                borderRadius: theme.radii.md,
                padding: theme.spacing.md,
                marginBottom: theme.spacing.lg,
              },
            ]}
          >
            <AppIcon
              name="check-circle"
              size={18}
              color={theme.colors.success}
              style={{ marginRight: theme.spacing.sm }}
            />
            <Text
              style={[
                theme.typography.caption,
                styles.bannerText,
                { color: theme.colors.success },
              ]}
            >
              Account created for @{registeredUsername}. Note: DummyJSON simulated
              registrations are not persisted on their server — use demo
              credentials below to sign in.
            </Text>
          </View>
        ) : null}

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

        <View style={styles.form}>
          <Text
            style={[
              theme.typography.label,
              {
                color: theme.colors.textSecondary,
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
              <View
                style={[
                  styles.inputRow,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: errors.username
                      ? theme.colors.danger
                      : theme.colors.border,
                    borderRadius: theme.radii.md,
                    minHeight: theme.touchTarget.minHeight,
                    paddingHorizontal: theme.spacing.md,
                  },
                ]}
              >
                <AppIcon
                  name="user"
                  size={18}
                  color={theme.colors.textMuted}
                  style={{ marginRight: theme.spacing.sm }}
                />
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Enter username"
                  placeholderTextColor={theme.colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[
                    theme.typography.body,
                    styles.input,
                    { color: theme.colors.textPrimary },
                  ]}
                />
              </View>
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
                marginTop: theme.spacing.lg,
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
                <AppIcon
                  name="lock"
                  size={18}
                  color={theme.colors.textMuted}
                  style={{ marginRight: theme.spacing.sm }}
                />
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Enter password"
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

          <AppButton
            label="Sign In"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            icon="log-in"
            fullWidth
            style={{ marginTop: theme.spacing.xl }}
          />

          <View
            style={[
              styles.demoBox,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.md,
                padding: theme.spacing.md,
                marginTop: theme.spacing.lg,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.caption,
                {
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.sm,
                },
              ]}
            >
              DummyJSON demo account: emilys / emilyspass
            </Text>
            <AppButton
              label="Fill Demo Credentials"
              onPress={fillDemoCredentials}
              variant="secondary"
              icon="zap"
              fullWidth
            />
          </View>

          <View style={styles.footerRow}>
            <Text
              style={[
                theme.typography.body,
                { color: theme.colors.textSecondary },
              ]}
            >
              New to ReadList?{' '}
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Register')}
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
                Create account
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitleCenter: {
    textAlign: 'center',
  },
  linkLabel: {
    fontWeight: '600',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bannerText: {
    flex: 1,
  },
  form: {
    width: '100%',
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
  demoBox: {
    borderWidth: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  linkButton: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
});

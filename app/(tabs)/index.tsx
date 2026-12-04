import React from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { THEME } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { AccessiblePressable } from '../../components/common/AccessiblePressable';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useWeather } from '../../hooks/useWeather';
import { WeatherCard } from '../../components/common/WeatherCard';

const ROLE_LABELS: Record<string, string> = {
  farmer: 'Agricultor / Produtor',
  student: 'Estudante / Extensionista',
  visitor: 'Visitante / Consumidor',
};

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user, logout } = useAuth();
  const isVeryNarrow = width < 350;

  const handleSwitchProfile = () => {
    router.push('/(auth)/login');
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const city = user?.preferredCity || 'Piripiri - PI';
  const roleName = user ? ROLE_LABELS[user.role] || user.role : null;
  const { weather, loading, isRefreshing, refresh } = useWeather(city);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header com Saudação Personalizada */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>
            {user ? `Olá, ${user.displayName}!` : 'Bem-vindo ao CajuTech'}
          </Text>
          <Text style={styles.subtitle}>
            {user
              ? `Perfil: ${roleName} • ${city}`
              : 'Inovação, manejo sustentável e agregação de valor na cajucultura.'}
          </Text>
        </View>

        {user && (
          <View style={styles.profileBadge}>
            <Feather name="user-check" size={16} color={THEME.colors.primary} />
            <Text style={styles.profileBadgeText}>{roleName}</Text>
          </View>
        )}
      </View>

      {/* Clima e Temperatura em Tempo Real */}
      <WeatherCard
        weather={weather}
        loading={loading}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
      />

      {/* 2-Touch Direct Access Modules */}
      <Text style={styles.sectionTitle}>Módulos Principais</Text>

      <View style={styles.grid}>
        <AccessiblePressable
          onPress={() => router.push('/cultivo')}
          style={[styles.moduleCard, isVeryNarrow && styles.moduleCardFull]}
          accessibilityLabel="Acessar módulo de Cultivo"
        >
          <View style={[styles.iconCircle, { backgroundColor: '#E8F5E9' }]}>
            <Feather name="feather" size={24} color={THEME.colors.primary} />
          </View>
          <Text style={styles.moduleTitle}>Cultivo</Text>
          <Text style={styles.moduleDescription}>Plantio, irrigação, manejo e pragas</Text>
        </AccessiblePressable>

        <AccessiblePressable
          onPress={() => router.push('/derivados')}
          style={[styles.moduleCard, isVeryNarrow && styles.moduleCardFull]}
          accessibilityLabel="Acessar módulo de Derivados"
        >
          <View style={[styles.iconCircle, { backgroundColor: '#FFF8E1' }]}>
            <Feather name="package" size={24} color={THEME.colors.cajuOrange} />
          </View>
          <Text style={styles.moduleTitle}>Derivados</Text>
          <Text style={styles.moduleDescription}>Aproveitamento integral e receitas</Text>
        </AccessiblePressable>

        <AccessiblePressable
          onPress={() => router.push('/sustentabilidade')}
          style={[styles.moduleCard, isVeryNarrow && styles.moduleCardFull]}
          accessibilityLabel="Acessar módulo de Sustentabilidade"
        >
          <View style={[styles.iconCircle, { backgroundColor: '#E0F2F1' }]}>
            <Feather name="bar-chart-2" size={24} color="#00796B" />
          </View>
          <Text style={styles.moduleTitle}>Sustentabilidade</Text>
          <Text style={styles.moduleDescription}>Clima, cotações e indicadores rurais</Text>
        </AccessiblePressable>

        <AccessiblePressable
          onPress={() => router.push('/recursos')}
          style={[styles.moduleCard, isVeryNarrow && styles.moduleCardFull]}
          accessibilityLabel="Acessar módulo de Recursos"
        >
          <View style={[styles.iconCircle, { backgroundColor: '#F3E5F5' }]}>
            <Feather name="book-open" size={24} color="#7B1FA2" />
          </View>
          <Text style={styles.moduleTitle}>Recursos</Text>
          <Text style={styles.moduleDescription}>Quiz, cartilha técnica e vídeos</Text>
        </AccessiblePressable>
      </View>

      {/* Ações de Perfil e Sessão */}
      <View style={styles.footerAction}>
        {user ? (
          <View style={styles.sessionActions}>
            <Button
              label="Alterar Perfil"
              variant="outline"
              onPress={handleSwitchProfile}
              style={styles.sessionActionButton}
              icon={<Feather name="refresh-cw" size={18} color={THEME.colors.primary} />}
            />
            <Button
              label="Sair / Redefinir"
              variant="outline"
              onPress={handleLogout}
              style={styles.sessionActionButton}
              icon={<Feather name="log-out" size={18} color={THEME.colors.error} />}
            />
          </View>
        ) : (
          <Button
            label="Alterar Perfil"
            variant="outline"
            onPress={handleSwitchProfile}
            fullWidth
            icon={<Feather name="user" size={18} color={THEME.colors.primary} />}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    padding: THEME.dimensions.spacing.md,
    paddingBottom: THEME.dimensions.spacing.xl,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    marginBottom: THEME.dimensions.spacing.md,
    gap: 8,
  },
  headerContent: {
    gap: 4,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.colors.primaryDark,
  },
  subtitle: {
    fontSize: 15,
    color: THEME.colors.textSecondary,
    lineHeight: 22,
  },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.dimensions.radius.full,
    marginTop: 4,
  },
  profileBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryDark,
  },
  weatherCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: THEME.dimensions.spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.primary,
  },
  weatherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.textPrimary,
  },
  weatherCondition: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  temperature: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.textPrimary,
  },
  weatherAdvice: {
    fontSize: 14,
    color: THEME.colors.textSecondary,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.textPrimary,
    marginBottom: THEME.dimensions.spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: THEME.dimensions.spacing.lg,
  },
  moduleCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 140,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.dimensions.radius.lg,
    padding: THEME.dimensions.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  moduleCardFull: {
    width: '100%',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.textPrimary,
    marginBottom: 4,
  },
  moduleDescription: {
    fontSize: 12,
    color: THEME.colors.textSecondary,
    lineHeight: 16,
  },
  footerAction: {
    marginTop: THEME.dimensions.spacing.sm,
    marginBottom: THEME.dimensions.spacing.xl,
  },
  sessionActions: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  sessionActionButton: {
    flex: 1,
    minWidth: 140,
  },
});

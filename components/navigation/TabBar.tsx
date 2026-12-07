import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEME } from '../../constants/theme';
import { AccessiblePressable } from '../common/AccessiblePressable';

const TAB_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  index: 'home',
  cultivo: 'feather',
  derivados: 'package',
  sustentabilidade: 'bar-chart-2',
  recursos: 'book-open',
};

const TAB_LABELS: Record<string, string> = {
  index: 'Início',
  cultivo: 'Cultivo',
  derivados: 'Derivados',
  sustentabilidade: 'Sustentabilidade',
  recursos: 'Recursos',
};

// Expo Router v4 converte `href: null` em `tabBarItemStyle: { display: 'none' }`
// e envia todas as sub-rotas em `state.routes`; mantemos apenas as 5 abas principais.
const VISIBLE_TAB_ROUTES = new Set([
  'index',
  'cultivo/index',
  'derivados/index',
  'sustentabilidade/index',
  'recursos/index',
]);

// Proporção sutil para acomodar "Sustentabilidade" sem truncar em telas móveis estreitas
const TAB_FLEX_WEIGHTS: Record<string, number> = {
  index: 0.85,
  cultivo: 0.9,
  derivados: 1.0,
  sustentabilidade: 1.4,
  recursos: 0.95,
};

export const TabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompactWidth = width < 400;
  const activeRouteName = state.routes[state.index]?.name || '';
  const activeBase = activeRouteName.split('/')[0];

  return (
    <View
      style={[
        styles.tabBarContainer,
        { paddingBottom: Math.max(insets.bottom, 6) },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isHiddenByExpo =
          (options as any).href === null ||
          (options.tabBarItemStyle as any)?.display === 'none';

        if (isHiddenByExpo || !VISIBLE_TAB_ROUTES.has(route.name)) {
          return null;
        }

        const baseName = route.name.split('/')[0];
        const isExactFocused = state.index === index;
        const isSectionFocused =
          isExactFocused || (baseName !== 'index' && activeBase === baseName);
        const label = TAB_LABELS[baseName] || options.title || route.name;
        const iconName = TAB_ICONS[baseName] || 'circle';
        const flexWeight = TAB_FLEX_WEIGHTS[baseName] ?? 1;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isExactFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        const color = isSectionFocused ? THEME.colors.primary : THEME.colors.textMuted;

        return (
          <AccessiblePressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={isSectionFocused ? { selected: true } : {}}
            accessibilityLabel={label}
            testID={options.tabBarButtonTestID || `tab-${route.name}`}
            onPress={onPress}
            onLongPress={onLongPress}
            style={[styles.tabButton, { flex: flexWeight }]}
          >
            <Feather name={iconName} size={isCompactWidth ? 20 : 22} color={color} />
            <Text
              style={[
                styles.tabLabel,
                isCompactWidth && styles.tabLabelCompact,
                { color },
                isSectionFocused && styles.tabLabelFocused,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              maxFontSizeMultiplier={1.15}
            >
              {label}
            </Text>
          </AccessiblePressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: THEME.colors.surface,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    paddingTop: 4,
    paddingHorizontal: 2,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  tabButton: {
    minHeight: 52,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
    textAlign: 'center',
  },
  tabLabelCompact: {
    fontSize: 9.5,
  },
  tabLabelFocused: {
    fontWeight: '700',
  },
});

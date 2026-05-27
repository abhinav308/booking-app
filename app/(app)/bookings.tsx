import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { colors, radius, spacing, typography } from '../../src/theme/colors';
import { formatDate } from '../../src/utils/format';
import { Booking } from '../../src/types';

type Tab = 'upcoming' | 'past';

export default function BookingsScreen() {
  const bookings = useAppStore((s) => s.bookings);
  const cancelBooking = useAppStore((s) => s.cancelBooking);
  const userEmail = useAppStore((s) => s.bookings[0]?.guestEmail);
  const userName = useAppStore((s) => s.bookings[0]?.guestName);

  const [tab, setTab] = useState<Tab>('upcoming');

  const today = new Date().toISOString().split('T')[0];
  const list = useMemo(() => {
    if (tab === 'upcoming') return bookings.filter((b) => b.checkOutDate >= today);
    return bookings.filter((b) => b.checkOutDate < today);
  }, [bookings, tab, today]);

  const onCancel = (booking: Booking) => {
    Alert.alert(
      'Cancel booking?',
      `This will remove your stay at ${booking.property.title}. This action cannot be undone.`,
      [
        { text: 'Keep booking', style: 'cancel' },
        { text: 'Cancel booking', style: 'destructive', onPress: () => cancelBooking(booking.id) },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>My profile</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* ProfileHeader */}
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(userName ?? 'Guest').trim().slice(0, 1).toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Hi, {userName || 'Traveler'} 👋</Text>
          <Text style={styles.email}>{userEmail || 'Sign in to sync your stays'}</Text>
        </View>
      </View>

      {/* TabsContainer */}
      <View style={styles.tabs}>
        {(['upcoming', 'past'] as Tab[]).map((t) => {
          const active = tab === t;
          return (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {t === 'upcoming' ? 'Upcoming stays' : 'Past trips'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* BookedItemsList */}
      <FlatList
        data={list}
        keyExtractor={(b) => b.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="bed-outline" size={36} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>
              {tab === 'upcoming' ? 'No upcoming stays yet' : 'No past trips'}
            </Text>
            <Text style={styles.emptyBody}>
              {tab === 'upcoming'
                ? 'Time to plan your next adventure. Browse stays and book in minutes.'
                : 'Once you complete a stay, it will appear here.'}
            </Text>
            {tab === 'upcoming' && (
              <PrimaryButton label="Browse stays" icon="search" onPress={() => router.replace('/')} />
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              onPress={() => {
                useAppStore.getState().setActiveProperty(item.property);
                router.push(`/property/${item.property.id}`);
              }}
              style={styles.cardTop}
            >
              <Image source={{ uri: item.property.images[0] }} style={styles.cardImage} />
              <View style={{ flex: 1 }}>
                <Text style={styles.cardCategory}>{item.property.category}</Text>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {item.property.title}
                </Text>
                <Text style={styles.cardLocation} numberOfLines={1}>
                  <Ionicons name="location-outline" size={11} color={colors.textSecondary} />{' '}
                  {item.property.location}
                </Text>
              </View>
            </Pressable>

            <View style={styles.cardDivider} />

            <View style={styles.cardMetaRow}>
              <View>
                <Text style={styles.metaLabel}>Confirmation</Text>
                <Text style={styles.metaValue}>{item.id}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.metaLabel}>Total</Text>
                <Text style={styles.metaValue}>${item.totalPrice}</Text>
              </View>
            </View>

            <View style={styles.cardMetaRow}>
              <View>
                <Text style={styles.metaLabel}>Check in</Text>
                <Text style={styles.metaValue}>{formatDate(item.checkInDate)}</Text>
              </View>
              <Ionicons name="arrow-forward" size={14} color={colors.textMuted} />
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.metaLabel}>Check out</Text>
                <Text style={styles.metaValue}>{formatDate(item.checkOutDate)}</Text>
              </View>
            </View>

            {tab === 'upcoming' && (
              <Pressable onPress={() => onCancel(item)} style={styles.cancelBtn}>
                <Ionicons name="close-circle-outline" size={16} color={colors.primary} />
                <Text style={styles.cancelText}>Cancel booking</Text>
              </Pressable>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...typography.h3 },

  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontSize: 22, fontWeight: '700' },
  greeting: { fontSize: 18, fontWeight: '700', color: colors.text },
  email: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },

  tabs: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: colors.text },
  tabText: { fontSize: 13, fontWeight: '600', color: colors.text },
  tabTextActive: { color: colors.white },

  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  cardTop: { flexDirection: 'row', gap: spacing.md },
  cardImage: { width: 88, height: 88, borderRadius: radius.md, backgroundColor: colors.surface },
  cardCategory: { fontSize: 11, fontWeight: '700', color: colors.primary },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 2 },
  cardLocation: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  cardDivider: { height: 1, backgroundColor: colors.border },
  cardMetaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaLabel: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase' },
  metaValue: { fontSize: 13, fontWeight: '600', color: colors.text, marginTop: 2 },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  cancelText: { color: colors.primary, fontWeight: '600', fontSize: 13 },

  empty: { alignItems: 'center', gap: spacing.md, padding: spacing.xl, paddingTop: spacing.xxl },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { ...typography.h3, marginTop: spacing.sm },
  emptyBody: { ...typography.caption, textAlign: 'center', paddingHorizontal: spacing.xl },
});

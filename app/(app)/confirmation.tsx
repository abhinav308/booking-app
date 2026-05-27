import React, { useEffect, useRef } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { colors, radius, spacing, typography } from '../../src/theme/colors';
import { formatDate } from '../../src/utils/format';

export default function ConfirmationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const booking = useAppStore((s) => s.bookings.find((b) => b.id === id));

  const scale = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(fade, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.empty}>
          <Text style={typography.h3}>Booking not found</Text>
          <PrimaryButton label="Back to home" onPress={() => router.replace('/')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* SuccessHero */}
        <Animated.View
          style={[
            styles.checkCircle,
            { transform: [{ scale }] },
          ]}
        >
          <Ionicons name="checkmark" size={56} color={colors.white} />
        </Animated.View>

        <Animated.View style={{ opacity: fade, alignItems: 'center' }}>
          <Text style={styles.statusTitle}>Booking confirmed!</Text>
          <Text style={styles.statusSubtitle}>
            We sent the receipt to {booking.guestEmail}
          </Text>
        </Animated.View>

        {/* ReceiptCard */}
        <Animated.View style={[styles.receipt, { opacity: fade }]}>
          <View style={styles.receiptTop}>
            <Text style={styles.receiptLabel}>Booking ID</Text>
            <Text style={styles.receiptId}>{booking.id}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.receiptRow}>
            <Ionicons name="home-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.receiptRowText} numberOfLines={1}>
              {booking.property.title}
            </Text>
          </View>
          <View style={styles.receiptRow}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.receiptRowText} numberOfLines={1}>
              {booking.property.location}
            </Text>
          </View>
          <View style={styles.receiptRow}>
            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.receiptRowText}>
              {formatDate(booking.checkInDate)} → {formatDate(booking.checkOutDate)}
            </Text>
          </View>
          <View style={styles.receiptRow}>
            <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.receiptRowText}>
              {booking.guests.adults + booking.guests.children} guests · {booking.nights} nights
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Amount paid</Text>
            <Text style={styles.totalValue}>${booking.totalPrice}</Text>
          </View>

          <View style={styles.divider} />

          <View>
            <Text style={styles.rulesHeader}>Check-in rules</Text>
            <Text style={styles.rulesText}>• Check in any time after 3:00 PM</Text>
            <Text style={styles.rulesText}>• Check out by 11:00 AM</Text>
            <Text style={styles.rulesText}>• Photo ID required at arrival</Text>
            <Text style={styles.rulesText}>• Free cancellation up to 48 hours before check-in</Text>
          </View>
        </Animated.View>

        {/* NavigationActions */}
        <Animated.View style={{ opacity: fade, width: '100%', gap: spacing.sm }}>
          <PrimaryButton
            variant="dark"
            label="View my bookings"
            icon="bookmark-outline"
            onPress={() => router.replace('/bookings')}
          />
          <PrimaryButton
            variant="secondary"
            label="Back to home"
            icon="home-outline"
            onPress={() => router.replace('/')}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, alignItems: 'center', gap: spacing.lg, paddingTop: spacing.xxl },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg },

   checkCircle: {
     width: 96,
     height: 96,
     borderRadius: 48,
     backgroundColor: colors.success,
     alignItems: 'center',
     justifyContent: 'center',
     ...Platform.select({
       web: {
         boxShadow: `0px 8px 16px ${colors.success}80`, // 0.3 opacity in hex
       },
       default: {
         shadowColor: colors.success,
         shadowOpacity: 0.3,
         shadowRadius: 16,
         shadowOffset: { width: 0, height: 8 },
       },
     }),
   },
  statusTitle: { ...typography.h1, fontSize: 26, textAlign: 'center' },
  statusSubtitle: {
    ...typography.caption,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
  },

  receipt: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  receiptTop: { alignItems: 'center' },
  receiptLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },
  receiptId: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 4, letterSpacing: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 6,
  },
  receiptRowText: { fontSize: 14, color: colors.text, flex: 1 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  totalValue: { fontSize: 22, fontWeight: '800', color: colors.success },
  rulesHeader: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  rulesText: { fontSize: 13, color: colors.textSecondary, lineHeight: 20 },
});

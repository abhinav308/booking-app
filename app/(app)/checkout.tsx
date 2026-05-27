import React, { useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { colors, radius, spacing, typography } from '../../src/theme/colors';
import {
  calculateNights,
  formatDate,
  generateBookingId,
} from '../../src/utils/format';
import { Booking } from '../../src/types';

export default function CheckoutScreen() {
  const property = useAppStore((s) => s.activeProperty);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const addBooking = useAppStore((s) => s.addBooking);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [loading, setLoading] = useState(false);

  const nights = useMemo(
    () => calculateNights(searchQuery.checkInDate, searchQuery.checkOutDate),
    [searchQuery.checkInDate, searchQuery.checkOutDate]
  );

  if (!property) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.empty}>
          <Text style={typography.h3}>No property selected</Text>
          <PrimaryButton label="Browse stays" onPress={() => router.replace('/')} />
        </View>
      </SafeAreaView>
    );
  }

  const subtotal = property.pricePerNight * nights;
  const cleaningFee = 35;
  const serviceFee = Math.round(subtotal * 0.12);
  const taxes = Math.round(subtotal * 0.08);
  const total = subtotal + cleaningFee + serviceFee + taxes;

  const formValid =
    name.trim().length >= 2 &&
    /\S+@\S+\.\S+/.test(email) &&
    phone.trim().length >= 7 &&
    cardNumber.replace(/\s/g, '').length >= 12 &&
    cardExpiry.length >= 4 &&
    cardCvc.length >= 3;

  const onConfirm = () => {
    if (!formValid) return;
    setLoading(true);
    setTimeout(() => {
      const booking: Booking = {
        id: generateBookingId(),
        property,
        checkInDate: searchQuery.checkInDate ?? new Date().toISOString().split('T')[0],
        checkOutDate:
          searchQuery.checkOutDate ??
          new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        guests: searchQuery.guests,
        nights,
        totalPrice: total,
        guestName: name,
        guestEmail: email,
        guestPhone: phone,
        createdAt: new Date().toISOString(),
        status: 'upcoming',
      };
      addBooking(booking);
      setLoading(false);
      router.replace({ pathname: '/confirmation', params: { id: booking.id } });
    }, 1100);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Confirm and pay</Text>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* RightColumn (Summary) — placed first on mobile vertical layout */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Image source={{ uri: property.images[0] }} style={styles.summaryImage} />
              <View style={{ flex: 1 }}>
                <Text style={styles.summaryCategory}>{property.category}</Text>
                <Text style={styles.summaryTitle} numberOfLines={2}>
                  {property.title}
                </Text>
                <View style={styles.summaryRating}>
                  <Ionicons name="star" size={11} color={colors.star} />
                  <Text style={styles.summaryRatingText}>
                    {property.rating.toFixed(2)} · {property.reviewCount}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryRow}>
              <View>
                <Text style={styles.summaryLabel}>Check in</Text>
                <Text style={styles.summaryValue}>
                  {formatDate(searchQuery.checkInDate) || 'Today'}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={16} color={colors.textMuted} />
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.summaryLabel}>Check out</Text>
                <Text style={styles.summaryValue}>
                  {formatDate(searchQuery.checkOutDate) || `+${nights} nights`}
                </Text>
              </View>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Guests</Text>
              <Text style={styles.summaryValue}>
                {searchQuery.guests.adults + searchQuery.guests.children} guests ·{' '}
                {searchQuery.guests.rooms} rooms
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <Text style={styles.breakdownHeading}>Price details</Text>
            <PriceLine label={`$${property.pricePerNight} × ${nights} nights`} value={`$${subtotal}`} />
            <PriceLine label="Cleaning fee" value={`$${cleaningFee}`} />
            <PriceLine label="Service fee" value={`$${serviceFee}`} />
            <PriceLine label="Taxes" value={`$${taxes}`} />

            <View style={styles.summaryDivider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total (USD)</Text>
              <Text style={styles.totalValue}>${total}</Text>
            </View>
          </View>

          {/* LeftColumn (Form) */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Guest details</Text>
            <Field
              label="Full name"
              value={name}
              onChangeText={setName}
              placeholder="Jane Doe"
              icon="person-outline"
            />
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="jane@example.com"
              keyboardType="email-address"
              icon="mail-outline"
              autoCapitalize="none"
            />
            <Field
              label="Phone"
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 555 000 1234"
              keyboardType="phone-pad"
              icon="call-outline"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Payment (mock)</Text>
            <Field
              label="Card number"
              value={cardNumber}
              onChangeText={(t) =>
                setCardNumber(
                  t
                    .replace(/\D/g, '')
                    .slice(0, 16)
                    .replace(/(\d{4})/g, '$1 ')
                    .trim()
                )
              }
              placeholder="1234 5678 9012 3456"
              keyboardType="number-pad"
              icon="card-outline"
            />
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Field
                  label="Expiry"
                  value={cardExpiry}
                  onChangeText={(t) => {
                    const digits = t.replace(/\D/g, '').slice(0, 4);
                    const formatted =
                      digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
                    setCardExpiry(formatted);
                  }}
                  placeholder="MM/YY"
                  keyboardType="number-pad"
                  icon="calendar-outline"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Field
                  label="CVC"
                  value={cardCvc}
                  onChangeText={(t) => setCardCvc(t.replace(/\D/g, '').slice(0, 4))}
                  placeholder="123"
                  keyboardType="number-pad"
                  icon="lock-closed-outline"
                />
              </View>
            </View>
            <View style={styles.notice}>
              <Ionicons name="information-circle-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.noticeText}>
                Demo only — no payment is processed. Enter any digits to simulate checkout.
              </Text>
            </View>
          </View>

          <View style={{ height: spacing.xxl }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ActionFooter */}
      <SafeAreaView edges={['bottom']} style={styles.footerWrap}>
        <View style={styles.footer}>
          <View>
            <Text style={styles.footerLabel}>Total</Text>
            <Text style={styles.footerTotal}>${total}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <PrimaryButton
              label="Confirm Booking"
              onPress={onConfirm}
              loading={loading}
              disabled={!formValid}
              icon="lock-closed"
            />
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'number-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

const Field: React.FC<FieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
}) => (
  <View style={fieldStyles.wrap}>
    <Text style={fieldStyles.label}>{label}</Text>
    <View style={fieldStyles.input}>
      {icon && <Ionicons name={icon} size={16} color={colors.textSecondary} />}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={fieldStyles.text}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  </View>
);

const PriceLine: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.priceLine}>
    <Text style={styles.priceLineLabel}>{label}</Text>
    <Text style={styles.priceLineValue}>{value}</Text>
  </View>
);

const fieldStyles = StyleSheet.create({
  wrap: { gap: 6, marginBottom: spacing.md },
  label: { fontSize: 12, fontWeight: '600', color: colors.text, marginLeft: 2 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  text: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 0 },
});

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
  content: { padding: spacing.lg, gap: spacing.lg },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg },

  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  summaryHeader: { flexDirection: 'row', gap: spacing.md },
  summaryImage: { width: 80, height: 80, borderRadius: radius.md, backgroundColor: colors.surface },
  summaryCategory: { fontSize: 11, fontWeight: '700', color: colors.primary },
  summaryTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 2 },
  summaryRating: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  summaryRatingText: { fontSize: 11, color: colors.textSecondary, fontWeight: '600' },
  summaryDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  summaryLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },
  summaryValue: { fontSize: 14, color: colors.text, fontWeight: '600', marginTop: 2 },
  breakdownHeading: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  priceLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  priceLineLabel: { fontSize: 13, color: colors.textSecondary },
  priceLineValue: { fontSize: 13, color: colors.text, fontWeight: '500' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  totalValue: { fontSize: 18, fontWeight: '700', color: colors.text },

  formSection: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: { ...typography.h3, marginBottom: spacing.md },

  notice: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radius.sm,
    marginTop: spacing.xs,
  },
  noticeText: { flex: 1, fontSize: 12, color: colors.textSecondary, lineHeight: 16 },

  footerWrap: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  footerLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },
  footerTotal: { fontSize: 18, fontWeight: '700', color: colors.text },
});

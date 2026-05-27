import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useAppStore } from '../../../src/store/useAppStore';
import { PROPERTIES } from '../../../src/data/properties';
import { AMENITY_LABEL, AmenityIcon } from '../../../src/components/AmenityIcon';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { colors, radius, spacing, typography } from '../../../src/theme/colors';

const { width } = Dimensions.get('window');

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const activeProperty = useAppStore((s) => s.activeProperty);
  const setActiveProperty = useAppStore((s) => s.setActiveProperty);

  const property =
    activeProperty?.id === id ? activeProperty : PROPERTIES.find((p) => p.id === id);

  const [activeImage, setActiveImage] = useState(0);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const galleryRef = useRef<FlatList>(null);

  if (!property) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Property not found</Text>
          <PrimaryButton label="Back to search" onPress={() => router.replace('/')} />
        </View>
      </SafeAreaView>
    );
  }

  const onReserve = () => {
    setActiveProperty(property);
    router.push('/checkout');
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* MediaGallery */}
        <View>
          <FlatList
            ref={galleryRef}
            data={property.images}
            keyExtractor={(uri, i) => `${uri}-${i}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / width);
              setActiveImage(idx);
            }}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={{ width, height: 320 }} resizeMode="cover" />
            )}
          />
          <SafeAreaView edges={['top']} style={styles.galleryHeader}>
            <Pressable onPress={() => router.back()} style={styles.iconBtn}>
              <Ionicons name="arrow-back" size={20} color={colors.text} />
            </Pressable>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Pressable style={styles.iconBtn}>
                <Ionicons name="share-outline" size={18} color={colors.text} />
              </Pressable>
              <Pressable style={styles.iconBtn}>
                <Ionicons name="heart-outline" size={18} color={colors.text} />
              </Pressable>
            </View>
          </SafeAreaView>
          <View style={styles.dots}>
            {property.images.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === activeImage && styles.dotActive]}
              />
            ))}
          </View>
          <View style={styles.imageCount}>
            <Ionicons name="images-outline" size={12} color={colors.white} />
            <Text style={styles.imageCountText}>
              {activeImage + 1} / {property.images.length}
            </Text>
          </View>
        </View>

        {/* MainInfoBlock */}
        <View style={styles.section}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>{property.category}</Text>
          </View>
          <Text style={styles.title}>{property.title}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={colors.star} />
            <Text style={styles.ratingText}>{property.rating.toFixed(2)}</Text>
            <Text style={styles.ratingMeta}> · {property.reviewCount} reviews</Text>
            <View style={styles.verifiedBadge}>
              <Ionicons name="shield-checkmark" size={11} color={colors.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>
          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.addressText}>{property.address}</Text>
          </View>
          <View style={styles.statsRow}>
            <Stat icon="people-outline" label={`${property.maxGuests} guests`} />
            <Stat icon="bed-outline" label={`${property.bedrooms} bedrooms`} />
            <Stat icon="water-outline" label={`${property.bathrooms} bathrooms`} />
          </View>
        </View>

        <View style={styles.divider} />

        {/* AmenitiesGrid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What this place offers</Text>
          <View style={styles.amenityGrid}>
            {property.amenities.map((a) => (
              <View key={a} style={styles.amenityCell}>
                <View style={styles.amenityIconWrap}>
                  <AmenityIcon amenity={a} size={20} color={colors.text} />
                </View>
                <Text style={styles.amenityText}>{AMENITY_LABEL[a]}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.divider} />

        {/* DescriptionBlock */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this stay</Text>
          <Text style={styles.description} numberOfLines={descriptionExpanded ? undefined : 3}>
            {property.description} Guests rave about the thoughtful design, generous space, and
            personal touches that make this stay unforgettable. Hosts respond within an hour and go
            out of their way to ensure a smooth, welcoming experience.
          </Text>
          <Pressable onPress={() => setDescriptionExpanded((v) => !v)}>
            <Text style={styles.showMore}>
              {descriptionExpanded ? 'Show less' : 'Show more'}
              {' '}
              <Ionicons
                name={descriptionExpanded ? 'chevron-up' : 'chevron-down'}
                size={13}
                color={colors.text}
              />
            </Text>
          </Pressable>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Where you'll be</Text>
          <View style={styles.mapPlaceholder}>
            <Ionicons name="map-outline" size={36} color={colors.textMuted} />
            <Text style={styles.mapText}>{property.location}</Text>
          </View>
        </View>
      </ScrollView>

      {/* FixedBottomActionBar */}
      <SafeAreaView edges={['bottom']} style={styles.actionBarWrap}>
        <View style={styles.actionBar}>
          <View>
            <Text style={styles.barPrice}>
              ${property.pricePerNight}
              <Text style={styles.barPriceUnit}> / night</Text>
            </Text>
            <View style={styles.barRatingRow}>
              <Ionicons name="star" size={11} color={colors.star} />
              <Text style={styles.barRating}>
                {property.rating.toFixed(2)} · {property.reviewCount} reviews
              </Text>
            </View>
          </View>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <PrimaryButton label="Reserve" onPress={onReserve} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const Stat: React.FC<{ icon: keyof typeof Ionicons.glyphMap; label: string }> = ({
  icon,
  label,
}) => (
  <View style={styles.stat}>
    <Ionicons name={icon} size={14} color={colors.textSecondary} />
    <Text style={styles.statText}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safe: { flex: 1, backgroundColor: colors.background },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  notFoundText: { ...typography.h3 },

  galleryHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    position: 'absolute',
    bottom: spacing.md,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { backgroundColor: colors.white, width: 16 },
  imageCount: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  imageCountText: { color: colors.white, fontSize: 11, fontWeight: '600' },

  section: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, gap: spacing.sm },
  categoryPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    backgroundColor: '#FFE4E9',
    borderRadius: radius.pill,
  },
  categoryPillText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  title: { ...typography.h1, fontSize: 24 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  ratingText: { fontSize: 13, fontWeight: '700', color: colors.text },
  ratingMeta: { fontSize: 13, color: colors.textSecondary },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.successBg,
    marginLeft: spacing.sm,
  },
  verifiedText: { fontSize: 10, fontWeight: '700', color: colors.success },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  addressText: { ...typography.caption, flex: 1 },
  statsRow: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 13, color: colors.textSecondary },

  divider: { height: 1, backgroundColor: colors.border },
  sectionTitle: { ...typography.h3 },
  amenityGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  amenityCell: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  amenityIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amenityText: { fontSize: 14, color: colors.text },
  description: { fontSize: 14, lineHeight: 22, color: colors.text },
  showMore: { fontSize: 13, fontWeight: '600', color: colors.text, marginTop: spacing.sm, textDecorationLine: 'underline' },

  mapPlaceholder: {
    height: 160,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mapText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },

  actionBarWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  barPrice: { fontSize: 18, fontWeight: '700', color: colors.text },
  barPriceUnit: { fontSize: 13, fontWeight: '400', color: colors.textSecondary },
  barRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  barRating: { fontSize: 11, color: colors.textSecondary },
});

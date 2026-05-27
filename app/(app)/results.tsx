import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { PropertyCard } from '../../src/components/PropertyCard';
import { PriceSlider } from '../../src/components/PriceSlider';
import { RatingFilter } from '../../src/components/RatingFilter';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { AMENITY_LABEL, AmenityIcon } from '../../src/components/AmenityIcon';
import { colors, radius, spacing, typography } from '../../src/theme/colors';
import { Amenity } from '../../src/types';
import { formatDateShort } from '../../src/utils/format';

const ALL_AMENITIES: Amenity[] = ['wifi', 'pool', 'kitchen', 'parking', 'ac', 'tv', 'gym', 'breakfast', 'pet', 'beach'];

type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'rating';

export default function ResultsScreen() {
  const searchQuery = useAppStore((s) => s.searchQuery);
  const filters = useAppStore((s) => s.filters);
  const setFilter = useAppStore((s) => s.setFilter);
  const toggleAmenityFilter = useAppStore((s) => s.toggleAmenityFilter);
  const resetFilters = useAppStore((s) => s.resetFilters);
  const applyFilters = useAppStore((s) => s.applyFilters);
  const setActiveProperty = useAppStore((s) => s.setActiveProperty);

  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState<SortKey>('recommended');

  const results = useMemo(() => {
    const list = applyFilters();
    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.pricePerNight - b.pricePerNight);
    else if (sort === 'price-desc') sorted.sort((a, b) => b.pricePerNight - a.pricePerNight);
    else if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [applyFilters, sort, filters]);

  const activeFilterCount =
    (filters.maxPrice < 1000 ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    filters.amenities.length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* StickySearchBar */}
      <View style={styles.headerWrap}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>
        <Pressable onPress={() => router.back()} style={styles.searchBar}>
          <Ionicons name="search-outline" size={16} color={colors.text} />
          <View style={{ flex: 1 }}>
            <Text style={styles.searchBarTitle} numberOfLines={1}>
              {searchQuery.destination || 'Anywhere'}
            </Text>
            <Text style={styles.searchBarSub} numberOfLines={1}>
              {searchQuery.checkInDate && searchQuery.checkOutDate
                ? `${formatDateShort(searchQuery.checkInDate)} – ${formatDateShort(searchQuery.checkOutDate)}`
                : 'Any dates'}
              {' · '}
              {searchQuery.guests.adults + searchQuery.guests.children} guests
            </Text>
          </View>
          <Ionicons name="options-outline" size={18} color={colors.text} />
        </Pressable>
      </View>

      {/* FilterControlBar */}
      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
        >
          <Pressable
            onPress={() => setShowFilters(true)}
            style={[styles.filterChip, activeFilterCount > 0 && styles.filterChipActive]}
          >
            <Ionicons
              name="options-outline"
              size={14}
              color={activeFilterCount > 0 ? colors.white : colors.text}
            />
            <Text
              style={[styles.filterChipText, activeFilterCount > 0 && { color: colors.white }]}
            >
              Filters{activeFilterCount > 0 ? ` · ${activeFilterCount}` : ''}
            </Text>
          </Pressable>

          {(['recommended', 'price-asc', 'price-desc', 'rating'] as SortKey[]).map((k) => {
            const active = sort === k;
            const label =
              k === 'recommended'
                ? 'Recommended'
                : k === 'price-asc'
                  ? 'Price: low → high'
                  : k === 'price-desc'
                    ? 'Price: high → low'
                    : 'Top rated';
            return (
              <Pressable
                key={k}
                onPress={() => setSort(k)}
                style={[styles.filterChip, active && styles.filterChipActiveAlt]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && { color: colors.text, fontWeight: '700' },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* ResultsCountBanner */}
      <View style={styles.resultsBanner}>
        <Text style={styles.resultsText}>
          {results.length} {results.length === 1 ? 'stay' : 'stays'}
          {searchQuery.destination ? ` in ${searchQuery.destination}` : ' available'}
        </Text>
      </View>

      {/* PropertyListView */}
      <FlatList
        data={results}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() => {
              setActiveProperty(item);
              router.push(`/property/${item.id}`);
            }}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={40} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No stays match your filters</Text>
            <Text style={styles.emptyBody}>Try clearing some filters or searching elsewhere.</Text>
            <Pressable onPress={resetFilters} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>Clear filters</Text>
            </Pressable>
          </View>
        }
      />

      {/* Filters Modal */}
      <Modal visible={showFilters} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSafe} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <Pressable onPress={() => setShowFilters(false)} style={styles.modalClose}>
              <Ionicons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.modalBody}>
            <PriceSlider
              value={filters.maxPrice}
              onChange={(v) => setFilter('maxPrice', v)}
            />
            <View style={styles.modalDivider} />
            <RatingFilter
              value={filters.minRating}
              onChange={(v) => setFilter('minRating', v)}
            />
            <View style={styles.modalDivider} />
            <Text style={styles.modalSection}>Amenities</Text>
            <View style={styles.amenityGrid}>
              {ALL_AMENITIES.map((a) => {
                const active = filters.amenities.includes(a);
                return (
                  <Pressable
                    key={a}
                    onPress={() => toggleAmenityFilter(a)}
                    style={[styles.amenityChip, active && styles.amenityChipActive]}
                  >
                    <AmenityIcon
                      amenity={a}
                      size={16}
                      color={active ? colors.white : colors.text}
                    />
                    <Text style={[styles.amenityText, active && { color: colors.white }]}>
                      {AMENITY_LABEL[a]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          <View style={styles.modalFooter}>
            <Pressable onPress={resetFilters} style={styles.resetBtn}>
              <Text style={styles.resetText}>Clear all</Text>
            </Pressable>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                variant="dark"
                label={`Show ${results.length} stays`}
                onPress={() => setShowFilters(false)}
              />
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  headerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  searchBarTitle: { fontSize: 13, fontWeight: '700', color: colors.text },
  searchBarSub: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
  filterBar: { paddingVertical: spacing.sm, backgroundColor: colors.white },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  filterChipActive: { backgroundColor: colors.text, borderColor: colors.text },
  filterChipActiveAlt: { borderColor: colors.text, backgroundColor: colors.white },
  filterChipText: { fontSize: 12, color: colors.text, fontWeight: '500' },
  resultsBanner: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  resultsText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  empty: { alignItems: 'center', paddingTop: spacing.xxl, gap: spacing.sm },
  emptyTitle: { ...typography.h3, marginTop: spacing.sm },
  emptyBody: { ...typography.caption, textAlign: 'center', paddingHorizontal: spacing.xl },
  clearBtn: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.text,
  },
  clearBtnText: { fontSize: 13, fontWeight: '600', color: colors.text },

  modalSafe: { flex: 1, backgroundColor: colors.white },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: { ...typography.h2, fontSize: 18 },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: { padding: spacing.lg, gap: spacing.lg },
  modalDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  modalSection: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  amenityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  amenityChipActive: { backgroundColor: colors.text, borderColor: colors.text },
  amenityText: { fontSize: 13, color: colors.text },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  resetBtn: { paddingVertical: spacing.sm, paddingHorizontal: spacing.sm },
  resetText: { fontSize: 14, fontWeight: '600', color: colors.text, textDecorationLine: 'underline' },
});

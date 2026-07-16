import { ScrollView, View, Text, Image, StyleSheet, Button } from 'react-native';
import EcoScoreBadge from '../components/EcoScoreBadge';

export default function ResultScreen({ route, navigation }) {
  const { product } = route.params;
  const breakdown = product.ecoScore?.breakdown;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {product.imageUrl ? (
        <Image source={{ uri: product.imageUrl }} style={styles.image} />
      ) : null}

      <Text style={styles.name}>{product.name}</Text>
      {product.brand ? <Text style={styles.brand}>{product.brand}</Text> : null}

      <View style={styles.badgeRow}>
        <EcoScoreBadge ecoScore={product.ecoScore} />
      </View>

      {breakdown ? (
        <View style={styles.breakdown}>
          <Text style={styles.sectionTitle}>Score breakdown</Text>
          <BreakdownRow label="Packaging" value={breakdown.packaging} max={25} />
          <BreakdownRow label="Ingredients" value={breakdown.ingredients} max={25} />
          <BreakdownRow label="Transport" value={breakdown.transport} max={25} />
          <BreakdownRow label="Certifications" value={breakdown.certifications} max={25} />
        </View>
      ) : null}

      <View style={styles.scanAgain}>
        <Button title="Scan another product" onPress={() => navigation.navigate('Scan')} />
      </View>
    </ScrollView>
  );
}

function BreakdownRow({ label, value, max }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${(value / max) * 100}%` }]} />
      </View>
      <Text style={styles.rowValue}>{value}/{max}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, alignItems: 'center' },
  image: { width: 140, height: 140, borderRadius: 12, marginBottom: 16 },
  name: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  brand: { fontSize: 14, color: '#666', marginTop: 4 },
  badgeRow: { marginVertical: 20 },
  breakdown: { width: '100%', marginTop: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '600', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  rowLabel: { width: 100, fontSize: 13, color: '#444' },
  barTrack: { flex: 1, height: 8, backgroundColor: '#eee', borderRadius: 4, marginHorizontal: 8 },
  barFill: { height: 8, backgroundColor: '#1D9E75', borderRadius: 4 },
  rowValue: { width: 44, fontSize: 12, color: '#666', textAlign: 'right' },
  scanAgain: { marginTop: 24, width: '100%' },
});

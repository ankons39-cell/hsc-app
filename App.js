import { FlatList, StyleSheet, Text, View } from 'react-native';

const subjects = ['বাংলা', 'ইংরেজি', 'আইসিটি', 'পদার্থবিজ্ঞান', 'রসায়ন', 'জীববিজ্ঞান', 'উচ্চতর গণিত', 'হিসাববিজ্ঞান', 'ইতিহাস'];

export default function App() {
  return (
    <View style={s.screen}>
      <Text style={s.title}>HSC + SSC All-in-One</Text>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item}
        renderItem={({ item }) => (
          <View style={s.card}>
            <Text style={s.name}>{item}</Text>
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f172a', paddingTop: 48, paddingHorizontal: 16 },
  title: { color: '#facc15', fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  card: { backgroundColor: '#1e293b', padding: 18, borderRadius: 14, marginBottom: 10 },
  name: { color: '#fff', fontSize: 18 },
});

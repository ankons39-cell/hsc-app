import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const URL = 'https://ankons39-cell.github.io/hsc-content/manifest.json';

export default function Files({ level, subject, section }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(URL + '?t=' + Date.now())
      .then((r) => r.json())
      .then((d) => setItems(d.items))
      .catch(() => setError(true));
  }, []);

  if (error) return <Text style={s.info}>ইন্টারনেট চালু করে আবার চেষ্টা করুন।</Text>;
  if (!items) return <Text style={s.info}>লোড হচ্ছে...</Text>;

  const name = subject.replace(/ (১ম|২য়) পত্র$/, '');
  const found = items.filter((i) => i.level === level && i.subject === name && i.type === section);

  if (!found.length) return <Text style={s.info}>এখানে শিগগিরই ফাইল যোগ হবে।</Text>;

  return found.map((i) => (
    <View key={i.id} style={s.card}>
      <Text style={s.title}>{i.title}</Text>
      <Text style={s.body}>{i.text}</Text>
    </View>
  ));
}

const s = StyleSheet.create({
  info: { color: '#94a3b8', fontSize: 16, textAlign: 'center', marginTop: 24 },
  card: { backgroundColor: '#121a2f', borderRadius: 20, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: '#d4af37' },
  title: { color: '#f5d77a', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  body: { color: '#e2e8f0', fontSize: 16, lineHeight: 26 },
});

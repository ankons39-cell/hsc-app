import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Quiz, useItems } from './Files';
import { load } from './store';

export default function Daily() {
  const { items } = useItems();
  const [open, setOpen] = useState(null);
  const [weak, setWeak] = useState([]);

  const mcq = (items || []).filter((i) => i.questions);
  const all = mcq.flatMap((i) => i.questions);
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

  const show = async (name) => {
    const d = await load();
    const count = {};
    Object.keys(d.wrong).forEach((text) => {
      const item = mcq.find((i) => i.questions.some((q) => q.q === text));
      if (!item) return;
      const key = item.level + ' • ' + item.subject;
      count[key] = (count[key] || 0) + 1;
    });
    setWeak(Object.entries(count).sort((a, b) => b[1] - a[1]));
    setOpen(open === name ? null : name);
  };

  const button = (name, label) => (
    <Pressable style={[s.button, open === name && s.active]} onPress={() => show(name)}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );

  return (
    <View>
      <View style={s.row}>
        {button('daily', '📅 আজকের প্রশ্ন')}
        {button('weak', '📊 দুর্বল বিষয়')}
      </View>

      {open === 'daily' && (all.length
        ? <View style={s.card}><Quiz key={day} questions={[all[day % all.length]]} /></View>
        : <Text style={s.info}>এখনো কোনো প্রশ্ন নেই।</Text>)}

      {open === 'weak' && (weak.length
        ? weak.map(([name, n]) => (
          <View key={name} style={s.card}>
            <Text style={s.label}>{name}</Text>
            <Text style={s.info}>{n}টি প্রশ্নে ভুল আছে, আবার অনুশীলন করো।</Text>
          </View>
        ))
        : <Text style={s.info}>কোনো দুর্বল বিষয় পাওয়া যায়নি।</Text>)}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  button: { width: '48.5%', backgroundColor: '#121a2f', borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#26324f', alignItems: 'center' },
  active: { borderColor: '#d4af37' },
  label: { color: '#fff', fontSize: 15 },
  card: { backgroundColor: '#121a2f', borderRadius: 20, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#d4af37' },
  info: { color: '#94a3b8', fontSize: 15, marginVertical: 8 },
});

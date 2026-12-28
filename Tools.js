import { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, Quiz, useItems } from './Files';
import { load, update } from './store';

const daysLeft = (text) => {
  const m = text.match(/^(\d\d)(\d\d)(\d{4})$/);
  if (!m) return null;
  const date = new Date(+m[3], m[2] - 1, +m[1]);
  if (date.getDate() !== +m[1] || date.getMonth() !== m[2] - 1) return null;
  return Math.round((date - new Date().setHours(0, 0, 0, 0)) / 86400000);
};

export default function Tools() {
  const { items } = useItems();
  const [open, setOpen] = useState(null);
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [exam, setExam] = useState('');
  const [wrong, setWrong] = useState([]);

  useEffect(() => {
    load().then((d) => {
      setData(d);
      setExam(d.exam);
    });
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!open) return false;
      setOpen(null);
      return true;
    });
    return () => sub.remove();
  }, [open]);

  const show = async (name) => {
    const d = await load();
    setData({ ...d });
    setWrong(Object.values(d.wrong));
    setOpen(open === name ? null : name);
  };

  const saveExam = (value) => {
    const digits = value.replace(/[০-৯]/g, (c) => '০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/\D/g, '');
    setExam(digits);
    update((d) => { d.exam = digits; });
  };

  const left = daysLeft(exam);
  const q = query.trim().toLowerCase();
  const found = q.length < 2 ? [] : (items || []).filter((i) =>
    [i.title, i.subject, i.text, ...(i.questions || []).map((x) => x.q)].join(' ').toLowerCase().includes(q));
  const marked = (items || []).filter((i) => data?.marks.includes(i.id));

  const button = (name, label) => (
    <Pressable style={[s.button, open === name && s.active]} onPress={() => show(name)}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={s.wrap}>
      <View style={s.row}>
        {button('search', '🔍 সার্চ')}
        {button('marks', '★ বুকমার্ক')}
        {button('wrong', '🔁 ভুল উত্তর')}
        {button('exam', '⏳ কাউন্টডাউন')}
      </View>

      {left !== null && left >= 0 && (
        <Text style={s.count}>{left === 0 ? 'আজ পরীক্ষা, শুভকামনা!' : `পরীক্ষার আর ${left} দিন বাকি`}</Text>
      )}

      {open === 'exam' && (
        <View>
          <Text style={s.info}>পরীক্ষার তারিখ লেখো: দিন মাস বছর (যেমন 05042027)</Text>
          <TextInput style={s.input} value={exam} onChangeText={saveExam} keyboardType="number-pad" maxLength={8} />
        </View>
      )}

      {open === 'search' && (
        <View>
          <TextInput style={s.input} value={query} onChangeText={setQuery} placeholder="বিষয় বা অধ্যায় লেখো" placeholderTextColor="#64748b" />
          {q.length >= 2 && !found.length && <Text style={s.info}>কিছু পাওয়া যায়নি।</Text>}
          {found.map((i) => (
            <View key={i.id}>
              <Text style={s.info}>{i.level} • {i.subject} • {i.type}</Text>
              <Card item={i} />
            </View>
          ))}
        </View>
      )}

      {open === 'marks' && (marked.length
        ? marked.map((i) => <Card key={i.id} item={i} />)
        : <Text style={s.info}>এখনো কোনো বুকমার্ক নেই।</Text>)}

      {open === 'wrong' && (wrong.length
        ? <Quiz questions={wrong} practice />
        : <Text style={s.info}>কোনো ভুল উত্তর জমা নেই।</Text>)}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginTop: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  button: { width: '48.5%', backgroundColor: '#121a2f', borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#26324f', alignItems: 'center' },
  active: { borderColor: '#d4af37' },
  label: { color: '#fff', fontSize: 15 },
  count: { color: '#f5d77a', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginVertical: 10 },
  info: { color: '#94a3b8', fontSize: 15, marginVertical: 8 },
  input: { backgroundColor: '#121a2f', color: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#d4af37', padding: 14, fontSize: 16, marginBottom: 12 },
});

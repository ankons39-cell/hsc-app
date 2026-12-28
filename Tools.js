import { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, Quiz, useItems } from './Files';
import { load, update } from './store';

const months = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

const bn = (n) => String(n).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[c]);

const toDate = (text) => {
  const m = text.match(/^(\d\d)(\d\d)(\d{4})$/);
  return m ? new Date(+m[3], m[2] - 1, +m[1]) : null;
};

const pad = (n) => String(n).padStart(2, '0');

function Countdown({ exam, editing, onChange }) {
  const saved = toDate(exam);
  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const date = saved || today;
  const left = saved ? Math.round((saved - today) / 86400000) : null;

  const move = (day, month, year) => {
    const last = new Date(year, month + 1, 0).getDate();
    const next = new Date(year, month, Math.min(day, last));
    onChange(pad(next.getDate()) + pad(next.getMonth() + 1) + next.getFullYear());
  };

  const d = date.getDate();
  const m = date.getMonth();
  const y = date.getFullYear();
  const days = new Date(y, m + 1, 0).getDate();

  const row = (label, value, minus, plus) => (
    <View style={s.pick}>
      <Text style={s.pickLabel}>{label}</Text>
      <Pressable style={s.step} onPress={minus}><Text style={s.stepText}>−</Text></Pressable>
      <Text style={s.value}>{value}</Text>
      <Pressable style={s.step} onPress={plus}><Text style={s.stepText}>+</Text></Pressable>
    </View>
  );

  return (
    <View>
      {left !== null && left >= 0 && (
        <View style={s.countCard}>
          <Text style={s.countSmall}>⏳ পরীক্ষার বাকি</Text>
          <Text style={s.countBig}>{left === 0 ? 'আজ!' : bn(left)}</Text>
          <Text style={s.countSmall}>{left === 0 ? 'শুভকামনা' : 'দিন'}</Text>
          <Text style={s.countDate}>{bn(d)} {months[m]} {bn(y)}</Text>
        </View>
      )}
      {editing && (
        <View>
          <Text style={s.info}>+ বা − চেপে পরীক্ষার তারিখ বাছাই করো</Text>
          {row('দিন', bn(d), () => move(d === 1 ? days : d - 1, m, y), () => move(d === days ? 1 : d + 1, m, y))}
          {row('মাস', months[m], () => move(d, (m + 11) % 12, y), () => move(d, (m + 1) % 12, y))}
          {row('বছর', bn(y), () => move(d, m, y - 1), () => move(d, m, y + 1))}
        </View>
      )}
    </View>
  );
}

export default function Tools() {
  const { items } = useItems();
  const [open, setOpen] = useState(null);
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [exam, setExam] = useState('');
  const [wrong, setWrong] = useState([]);
  const [starred, setStarred] = useState([]);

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
    setStarred(Object.values(d.qmarks || {}));
    setOpen(open === name ? null : name);
  };

  const saveExam = (value) => {
    setExam(value);
    update((d) => { d.exam = value; });
  };

  const q = query.trim().toLowerCase();
  const found = q.length < 2 ? [] : (items || []).filter((i) =>
    [i.title, i.subject, i.text, ...(i.questions || []).map((x) => x.q)].join(' ').toLowerCase().includes(q));
  const marked = (items || []).filter((i) => !i.questions && data?.marks.includes(i.id));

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

      <Countdown exam={exam} editing={open === 'exam'} onChange={saveExam} />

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

      {open === 'marks' && (
        <View>
          {marked.map((i) => <Card key={i.id} item={i} />)}
          {starred.length > 0 && <Quiz questions={starred} />}
          {!marked.length && !starred.length && <Text style={s.info}>এখনো কোনো বুকমার্ক নেই।</Text>}
        </View>
      )}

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
  countCard: { backgroundColor: '#15103a', borderRadius: 24, borderWidth: 2, borderColor: '#d4af37', alignItems: 'center', padding: 18, marginVertical: 10 },
  countSmall: { color: '#f5d77a', fontSize: 16 },
  countBig: { color: '#fff', fontSize: 64, fontWeight: 'bold' },
  countDate: { color: '#94a3b8', fontSize: 14, marginTop: 8 },
  pick: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#121a2f', borderRadius: 16, padding: 10, marginBottom: 8 },
  pickLabel: { color: '#94a3b8', width: 46, fontSize: 15 },
  value: { flex: 1, color: '#fff', fontSize: 20, textAlign: 'center' },
  step: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  stepText: { color: '#f5d77a', fontSize: 24 },
  info: { color: '#94a3b8', fontSize: 15, marginVertical: 8 },
  input: { backgroundColor: '#121a2f', color: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#d4af37', padding: 14, fontSize: 16, marginBottom: 12 },
});

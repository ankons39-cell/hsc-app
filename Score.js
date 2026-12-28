import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { useItems } from './Files';
import { load, update } from './store';

const bn = (n) => String(n).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[c]);
const time = (sec) => bn(Math.floor(sec / 3600)) + ' ঘণ্টা ' + bn(Math.floor(sec / 60) % 60) + ' মিনিট';

export default function Score({ level, subject, section }) {
  const { items } = useItems();
  const [data, setData] = useState(null);
  const name = subject ? level + ' • ' + subject.replace(/ (১ম|২য়) পত্র$/, '') : null;

  useEffect(() => {
    setData(null);
    if (!section) return;
    const timer = setInterval(() => {
      if (AppState.currentState !== 'active') return;
      update((d) => {
        d.time = { ...d.time };
        d.time[name] = (d.time[name] || 0) + 10;
      });
    }, 10000);
    return () => clearInterval(timer);
  }, [name, section]);

  useEffect(() => setData(null), [level]);

  if (section || (level && !subject)) return null;

  const toggle = async () => {
    const d = await load();
    setData(data ? null : { stats: { ...d.stats }, time: { ...d.time } });
  };

  const board = () => {
    const mcq = (items || []).filter((i) => i.questions && (!name || i.level + ' • ' + i.subject === name));
    const chapters = mcq.map((i) => {
      const done = i.questions.filter((q) => data.stats[q.q] !== undefined);
      return {
        id: i.id,
        title: (name ? '' : i.level + ' • ' + i.subject + ': ') + i.title,
        done: done.length,
        right: done.filter((q) => data.stats[q.q]).length,
      };
    });
    const done = chapters.reduce((a, c) => a + c.done, 0);
    const right = chapters.reduce((a, c) => a + c.right, 0);
    const spent = name ? data.time[name] || 0 : Object.values(data.time).reduce((a, b) => a + b, 0);

    return (
      <View style={s.card}>
        <Text style={s.big}>{done ? bn(Math.round((right * 100) / done)) + '%' : '—'}</Text>
        <Text style={s.info}>ঠিক {bn(right)} • ভুল {bn(done - right)}</Text>
        <Text style={s.info}>পড়ার সময়: {time(spent)}</Text>
        {chapters.filter((c) => c.done).map((c) => {
          const rate = c.right / c.done;
          return (
            <View key={c.id} style={s.line}>
              <Text style={s.text}>{c.title}</Text>
              <Text style={s.info}>
                {rate >= 0.8 ? '🟢 স্ট্রং' : rate < 0.5 ? '🔴 দুর্বল' : '🟡 মোটামুটি'} ({bn(c.right)}/{bn(c.done)})
              </Text>
            </View>
          );
        })}
        {!done && <Text style={s.info}>MCQ দিলে এখানে হিসাব দেখা যাবে।</Text>}
      </View>
    );
  };

  return (
    <View>
      <Pressable style={s.button} onPress={toggle}>
        <Text style={s.text}>🏅 {name ? 'এই বিষয়ের স্কোর বোর্ড' : 'আমার স্কোর বোর্ড'}</Text>
      </Pressable>
      {data && board()}
    </View>
  );
}

const s = StyleSheet.create({
  button: { backgroundColor: '#15103a', borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#d4af37', alignItems: 'center' },
  card: { backgroundColor: '#121a2f', borderRadius: 20, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: '#d4af37' },
  big: { color: '#f5d77a', fontSize: 48, fontWeight: 'bold', textAlign: 'center' },
  text: { color: '#fff', fontSize: 16 },
  info: { color: '#94a3b8', fontSize: 15, textAlign: 'center', marginTop: 4 },
  line: { borderTopWidth: 1, borderColor: '#26324f', marginTop: 12, paddingTop: 12, alignItems: 'center' },
});

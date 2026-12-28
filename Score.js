import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { useItems } from './Files';
import { load, update } from './store';

const bn = (n) => String(n).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[c]);
const time = (sec) => bn(Math.floor(sec / 3600)) + ' ঘণ্টা ' + bn(Math.floor(sec / 60) % 60) + ' মিনিট ' + bn(sec % 60) + ' সেকেন্ড';
const dayKey = (ago = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
};
const grade = (rate) => rate >= 0.8 ? '🟢 খুব ভালো' : rate >= 0.6 ? '🟡 ভালো' : rate >= 0.4 ? '🟠 আরও পড়তে হবে' : '🔴 দুর্বল';

export default function Score({ level, subject, section }) {
  const { items } = useItems();
  const [data, setData] = useState(null);
  const name = subject ? level + ' • ' + subject.replace(/ (১ম|২য়) পত্র$/, '') : null;

  useEffect(() => {
    const timer = setInterval(() => {
      if (AppState.currentState !== 'active') return;
      update((d) => {
        d.days = { ...d.days };
        d.days[dayKey()] = (d.days[dayKey()] || 0) + 5;
        if (!section) return;
        d.time = { ...d.time };
        d.time[name] = (d.time[name] || 0) + 5;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [name, section]);

  useEffect(() => setData(null), [level, subject, section]);

  if (section || (level && !subject)) return null;

  const toggle = async () => {
    const d = await load();
    setData(data ? null : { stats: { ...d.stats }, time: { ...d.time }, days: { ...d.days } });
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

    const started = chapters.filter((c) => c.done);
    const weak = started.filter((c) => c.right / c.done < 0.6).sort((a, b) => a.right / a.done - b.right / b.done);
    const fresh = chapters.filter((c) => !c.done);
    const tips = weak.slice(0, 3).map((c) => '📌 ' + c.title + ': নোট আবার পড়ো, তারপর MCQ দাও।');
    if (fresh.length) tips.push('📖 এবার শুরু করো: ' + fresh[0].title);
    if (started.length && !weak.length) tips.push('👏 ভালো করছ! এবার CQ অনুশীলন করো।');

    return (
      <View style={s.card}>
        <Text style={s.big}>{done ? bn(Math.round((right * 100) / done)) + '%' : '—'}</Text>
        <Text style={s.info}>ঠিক {bn(right)} • ভুল {bn(done - right)}</Text>
        <Text style={s.info}>পড়ার সময়: {time(spent)}</Text>
        {!name && [0, 1, 2, 3, 4, 5, 6].filter((n) => data.days[dayKey(n)]).map((n) => (
          <Text key={n} style={s.info}>{n === 0 ? 'আজ অ্যাপে' : bn(dayKey(n))}: {time(data.days[dayKey(n)])}</Text>
        ))}
        {tips.length > 0 && <Text style={s.head}>তোমার জন্য পরামর্শ</Text>}
        {tips.map((t) => <Text key={t} style={s.tip}>{t}</Text>)}
        {chapters.map((c) => {
          return (
            <View key={c.id} style={s.line}>
              <Text style={s.text}>{c.title}</Text>
              <Text style={s.info}>
                {c.done ? grade(c.right / c.done) + ' (' + bn(c.right) + '/' + bn(c.done) + ')' : '⚪ এখনো শুরু হয়নি'}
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
  head: { color: '#f5d77a', fontSize: 17, fontWeight: 'bold', marginTop: 14 },
  tip: { color: '#e2e8f0', fontSize: 15, marginTop: 8, lineHeight: 22 },
  text: { color: '#fff', fontSize: 16 },
  info: { color: '#94a3b8', fontSize: 15, textAlign: 'center', marginTop: 4 },
  line: { borderTopWidth: 1, borderColor: '#26324f', marginTop: 12, paddingTop: 12, alignItems: 'center' },
});

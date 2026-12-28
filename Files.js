import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { load, update } from './store';

const URL = 'https://ankons39-cell.github.io/hsc-content/manifest.json';

export function Quiz({ questions, practice }) {
  const [picked, setPicked] = useState({});
  const done = Object.keys(picked).length;
  const score = questions.filter((q, i) => picked[i] === q.answer).length;
  const [marks, setMarks] = useState({});

  useEffect(() => {
    load().then((d) => setMarks({ ...d.qmarks }));
  }, []);

  const toggle = async (q) => {
    await update((d) => {
      d.qmarks = { ...d.qmarks };
      if (d.qmarks[q.q]) delete d.qmarks[q.q];
      else d.qmarks[q.q] = q;
    });
    const d = await load();
    setMarks({ ...d.qmarks });
  };

  return (
    <View>
      {questions.map((q, i) => (
        <View key={i} style={s.question}>
          <Pressable onPress={() => toggle(q)}>
            <Text style={s.mark}>{marks[q.q] ? '★ বুকমার্ক করা' : '☆ বুকমার্ক'}</Text>
          </Pressable>
          <Text style={s.body}>{i + 1}. {q.q}</Text>
          {q.options.map((option, j) => {
            const answered = picked[i] !== undefined;
            const right = answered && j === q.answer;
            const wrong = picked[i] === j && j !== q.answer;
            return (
              <Pressable
                key={j}
                disabled={answered}
                onPress={() => {
                  setPicked({ ...picked, [i]: j });
                  update((d) => {
                    d.stats = { ...d.stats, [q.q]: j === q.answer };
                    if (j !== q.answer) d.wrong[q.q] = q;
                    else if (practice) delete d.wrong[q.q];
                  });
                }}
                style={[s.option, right && s.right, wrong && s.wrong]}
              >
                <Text style={s.body}>{option}{right ? '  ✓' : ''}{wrong ? '  ✗' : ''}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      {done === questions.length && (
        <View>
          <Text style={s.score}>স্কোর: {score} / {questions.length}</Text>
          <Pressable style={s.option} onPress={() => setPicked({})}>
            <Text style={s.again}>আবার পরীক্ষা দাও</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

export function Card({ item }) {
  const [marked, setMarked] = useState(false);

  useEffect(() => {
    load().then((d) => setMarked(d.marks.includes(item.id)));
  }, []);

  const toggle = () => {
    setMarked(!marked);
    update((d) => {
      d.marks = d.marks.filter((id) => id !== item.id);
      if (!marked) d.marks.push(item.id);
    });
  };

  return (
    <View style={s.card}>
      {!item.questions && (
        <Pressable onPress={toggle}>
          <Text style={s.mark}>{marked ? '★ বুকমার্ক করা' : '☆ বুকমার্ক'}</Text>
        </Pressable>
      )}
      <Text style={s.title}>{item.title}</Text>
      {item.questions ? <Quiz questions={item.questions} /> : <Text style={s.body}>{item.text}</Text>}
    </View>
  );
}

export function useItems() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const load = async () => {
      const cache = new File(Paths.document, 'manifest.json');
      let saved = false;
      try {
        if (cache.exists) {
          setItems(JSON.parse(await cache.text()).items);
          saved = true;
        }
      } catch (e) {}

      try {
        const response = await fetch(URL + '?t=' + Date.now());
        if (!response.ok) throw new Error('download failed');
        const text = await response.text();
        const data = JSON.parse(text);
        setItems(data.items);
        if (!cache.exists) cache.create();
        cache.write(text);
      } catch (e) {
        if (!saved) setError(true);
      }
    };
    load();
  }, []);

  return { items, error };
}

export default function Files({ level, subject, section }) {
  const { items, error } = useItems();

  if (error && !items) return <Text style={s.info}>ইন্টারনেট চালু করে আবার চেষ্টা করুন।</Text>;
  if (!items) return <Text style={s.info}>লোড হচ্ছে...</Text>;

  const name = subject.replace(/ (১ম|২য়) পত্র$/, '');
  const found = items.filter((i) => i.level === level && i.subject === name && i.type === section);

  if (!found.length) return <Text style={s.info}>এখানে শিগগিরই ফাইল যোগ হবে।</Text>;

  return found.map((i) => <Card key={i.id} item={i} />);
}

const s = StyleSheet.create({
  info: { color: '#94a3b8', fontSize: 16, textAlign: 'center', marginTop: 24 },
  card: { backgroundColor: '#121a2f', borderRadius: 20, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: '#d4af37' },
  title: { color: '#f5d77a', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  body: { color: '#e2e8f0', fontSize: 16, lineHeight: 26 },
  mark: { color: '#f5d77a', fontSize: 15, textAlign: 'right', marginBottom: 8 },
  question: { marginBottom: 18 },
  option: { padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#334155', marginTop: 8 },
  right: { backgroundColor: '#14532d', borderColor: '#34d399' },
  wrong: { backgroundColor: '#7f1d1d', borderColor: '#fb7185' },
  score: { color: '#f5d77a', fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginVertical: 8 },
  again: { color: '#f5d77a', fontSize: 16, textAlign: 'center' },
});

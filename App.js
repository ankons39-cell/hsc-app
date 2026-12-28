import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Files from './Files';
import Tools from './Tools';
import Daily from './Daily';
import Score from './Score';
const groups = ['বিজ্ঞান', 'মানবিক', 'ব্যবসায় শিক্ষা'];

const subjects = {
  SSC: {
    common: ['বাংলা', 'ইংরেজি', 'গণিত', 'আইসিটি', 'ধর্ম', 'বাংলাদেশ ও বিশ্বপরিচয়'],
    'বিজ্ঞান': ['পদার্থবিজ্ঞান', 'রসায়ন', 'জীববিজ্ঞান', 'উচ্চতর গণিত'],
    'মানবিক': ['বিজ্ঞান', 'ইতিহাস', 'ভূগোল', 'পৌরনীতি', 'অর্থনীতি'],
    'ব্যবসায় শিক্ষা': ['বিজ্ঞান', 'হিসাববিজ্ঞান', 'ফিন্যান্স ও ব্যাংকিং', 'ব্যবসায় উদ্যোগ'],
  },
  HSC: {
    common: ['বাংলা', 'ইংরেজি', 'আইসিটি'],
    'বিজ্ঞান': ['পদার্থবিজ্ঞান', 'রসায়ন', 'জীববিজ্ঞান', 'উচ্চতর গণিত'],
    'মানবিক': ['ইতিহাস', 'পৌরনীতি ও সুশাসন', 'অর্থনীতি', 'যুক্তিবিদ্যা', 'সমাজবিজ্ঞান', 'ভূগোল'],
    'ব্যবসায় শিক্ষা': ['হিসাববিজ্ঞান', 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা', 'ফিন্যান্স, ব্যাংকিং ও বিমা', 'উৎপাদন ব্যবস্থাপনা ও বিপণন'],
  },
};

const colors = ['#38bdf8', '#a78bfa', '#34d399', '#fb7185', '#fbbf24', '#2dd4bf'];

const icons = { SSC: '🎓', HSC: '🏛️', 'বিজ্ঞান': '🔬', 'মানবিক': '🌍', 'ব্যবসায় শিক্ষা': '💼' };

const sections = ['নোট', 'MCQ', 'CQ', 'বোর্ড প্রশ্ন', 'টেস্ট প্রশ্ন'];

const sectionIcons = { 'নোট': '📘', MCQ: '✅', CQ: '✍️', 'বোর্ড প্রশ্ন': '🏆', 'টেস্ট প্রশ্ন': '📝' };

export default function App() {
  const [level, setLevel] = useState(null);
  const [group, setGroup] = useState(null);
  const [subject, setSubject] = useState(null);
  const [section, setSection] = useState(null);

  const goBack = () => {
    if (section) setSection(null);
    else if (subject) setSubject(null);
    else if (group) setGroup(null);
    else setLevel(null);
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!level) return false;
      goBack();
      return true;
    });
    return () => sub.remove();
  }, [level, group, subject, section]);

  let items = ['SSC', 'HSC'];
  let choose = setLevel;
  let heading = 'তোমার শ্রেণি বাছাই করো';
  if (level) {
    items = groups;
    choose = setGroup;
    heading = level + ' • বিভাগ বাছাই করো';
  }
  if (group) {
    items = [...subjects[level].common, ...subjects[level][group]].flatMap((name) => {
      const two = level === 'HSC' ? name !== 'আইসিটি' : name === 'বাংলা' || name === 'ইংরেজি';
      return two ? [name + ' ১ম পত্র', name + ' ২য় পত্র'] : [name];
    });
    choose = setSubject;
    heading = level + ' • ' + group;
  }
  if (subject) {
    items = sections;
    choose = setSection;
    heading = subject;
  }
  if (section) {
    items = [];
    heading = subject + ' • ' + section;
  }
  const grid = group && !subject;

  return (
    <View style={s.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView key={heading} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {level && (
          <Pressable style={s.back} onPress={goBack}>
            <Text style={s.backText}>‹  পেছনে</Text>
          </Pressable>
        )}
        <View style={s.hero}>
          <View style={s.circle} />
          <Text style={s.badge}>★ PREMIUM LEARNING</Text>
          <Text style={s.title}>HSC + SSC</Text>
          <Text style={s.subtitle}>All-in-One</Text>
        </View>
        <Text style={s.heading}>{heading}</Text>
        <View style={s.grid}>
          {items.map((item, i) => {
            const color = colors[i % colors.length];
            return (
              <Pressable
                key={item}
                onPress={() => choose && choose(item)}
                style={({ pressed }) => [s.card, grid ? s.half : s.full, pressed && s.pressed]}
              >
                <View style={[s.icon, { backgroundColor: color + '26', borderColor: color }]}>
                  <Text style={[s.iconText, { color }]}>{grid ? item[0] : icons[item] || sectionIcons[item]}</Text>
                </View>
                <Text style={[s.name, !grid && s.nameFull]}>{item}</Text>
                {!grid && <Text style={s.arrow}>›</Text>}
              </Pressable>
            );
          })}
        </View>
    {section && <Files level={level} subject={subject} section={section} />}
      {!level && <Tools />}
{!level && <Daily />}
<Score level={level} subject={subject} section={section} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
screen: { flex: 1, backgroundColor: '#080d1a', paddingTop: 40 },
  content: { paddingTop: 8, paddingHorizontal: 16, paddingBottom: 90 },
  back: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#d4af37', marginBottom: 12 },
  backText: { color: '#f5d77a', fontSize: 15 },
  hero: { backgroundColor: '#15103a', borderRadius: 24, padding: 22, borderWidth: 1, borderColor: '#d4af37', overflow: 'hidden' },
  circle: { position: 'absolute', width: 170, height: 170, borderRadius: 85, backgroundColor: '#6d28d9', opacity: 0.35, right: -40, top: -60 },
  badge: { color: '#f5d77a', fontSize: 11, letterSpacing: 2, marginBottom: 10 },
  title: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  subtitle: { color: '#f5d77a', fontSize: 22, fontWeight: '300' },
  heading: { color: '#cbd5e1', fontSize: 16, marginTop: 22, marginBottom: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { backgroundColor: '#121a2f', borderRadius: 20, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#26324f' },
  full: { width: '100%', flexDirection: 'row', alignItems: 'center' },
  half: { width: '48.5%', minHeight: 130 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  icon: { width: 48, height: 48, borderRadius: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 22, fontWeight: 'bold' },
  name: { color: '#fff', fontSize: 16, marginTop: 12 },
  nameFull: { flex: 1, fontSize: 19, marginTop: 0, marginLeft: 14 },
  empty: { color: '#94a3b8', fontSize: 16, textAlign: 'center', marginTop: 24 },
  arrow: { color: '#d4af37', fontSize: 28 },
});

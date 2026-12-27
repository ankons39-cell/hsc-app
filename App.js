import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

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

export default function App() {
  const [level, setLevel] = useState(null);
  const [group, setGroup] = useState(null);

  const goBack = () => {
    if (group) setGroup(null);
    else setLevel(null);
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!level) return false;
      goBack();
      return true;
    });
    return () => sub.remove();
  }, [level, group]);

  let items = ['SSC', 'HSC'];
  let choose = setLevel;
  let heading = 'তোমার শ্রেণি বাছাই করো';
  if (level) {
    items = groups;
    choose = setGroup;
    heading = level + ' • বিভাগ বাছাই করো';
  }
  if (group) {
    items = [...subjects[level].common, ...subjects[level][group]];
    choose = null;
    heading = level + ' • ' + group;
  }

  return (
    <View style={s.screen}>
      <Text style={s.title}>HSC + SSC All-in-One</Text>
      <Text style={s.heading}>{heading}</Text>
      <ScrollView key={heading}>
        {items.map((item) => (
          <Pressable key={item} style={s.card} onPress={() => choose && choose(item)}>
            <Text style={s.name}>{item}</Text>
          </Pressable>
        ))}
        {level && (
          <Pressable style={s.back} onPress={goBack}>
            <Text style={s.backText}>← পেছনে যাও</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f172a', paddingTop: 48, paddingHorizontal: 16 },
  title: { color: '#facc15', fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  heading: { color: '#94a3b8', fontSize: 16, marginBottom: 16 },
  card: { backgroundColor: '#1e293b', padding: 18, borderRadius: 14, marginBottom: 10 },
  name: { color: '#fff', fontSize: 18 },
  back: { padding: 18, marginBottom: 24, alignItems: 'center' },
  backText: { color: '#facc15', fontSize: 16 },
});

import { File, Paths } from 'expo-file-system';

let data = null;
const file = () => new File(Paths.document, 'user.json');

export async function load() {
  if (data) return data;
  let saved = {};
  try {
    if (file().exists) saved = JSON.parse(await file().text());
  } catch (e) {}
  if (!data) data = { marks: [], wrong: {}, exam: '', ...saved };
  return data;
}

export async function update(change) {
  const d = await load();
  change(d);
  try {
    const f = file();
    if (!f.exists) f.create();
    f.write(JSON.stringify(d));
  } catch (e) {}
}

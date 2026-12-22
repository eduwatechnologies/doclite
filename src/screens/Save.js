import { useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Header, Press } from '../ui';
import { kb, savePdf, sharePdf } from '../pdf';

const sizes = [['Under 200 KB', 'Best for portals', 200 * 1024], ['Under 500 KB', 'Balanced', 500 * 1024], ['Original', 'High quality', null]];

export default function Save({ go, doc, setDoc, notify }) {
  const [size, setSize] = useState(0);
  const [busy, setBusy] = useState(false);
  const exportPdf = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const out = await savePdf(doc.pages, doc.name, sizes[size][2]);
      notify(out.fits ? `Saved, ${kb(out.size)}` : `Saved at ${kb(out.size)}, above the limit. Try fewer pages`);
      await sharePdf(out.uri);
      go('home');
    } catch (e) {
      notify('Could not create the PDF');
      setBusy(false);
    }
  };
  return (
    <View className="flex-1">
      <Header title="Save and share" onBack={() => go('crop')} />
      <ScrollView className="flex-1 px-5" keyboardShouldPersistTaps="handled">
        <Image source={{ uri: doc.pages[0] }} resizeMode="contain" style={{ width: '100%', height: 180 }} />
        <Text className="mb-1 mt-3 font-bold text-slate-500">Filename</Text>
        <TextInput value={doc.name} onChangeText={(name) => setDoc((d) => ({ ...d, name }))} className="rounded-xl bg-slate-100 px-3 py-3" />
        <Text className="mb-2 mt-4 font-bold text-slate-500">PDF size limit</Text>
        {sizes.map(([title, sub], i) => (
          <Press key={title} onPress={() => setSize(i)} className={`mb-2 rounded-2xl border p-3 ${size === i ? 'border-slate-900 bg-slate-900' : 'border-slate-200'}`}>
            <Text className={`font-bold ${size === i ? 'text-white' : 'text-slate-900'}`}>{title}</Text>
            <Text className={`text-xs ${size === i ? 'text-emerald-300' : 'text-slate-500'}`}>{sub}</Text>
          </Press>
        ))}
      </ScrollView>
      <View className="px-5 py-3">
        {busy ? <ActivityIndicator size="large" color="#0f172a" /> : <Button title="Save and share PDF" onPress={exportPdf} />}
      </View>
    </View>
  );
}

import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { Icon, Press } from '../ui';
import { deletePdf, kb, listPdfs, sharePdf } from '../pdf';

const modes = [['single', 'Single page', 'file'], ['batch', 'Batch scan', 'copy'], ['id', 'ID card', 'credit-card']];

export default function Home({ go, notify }) {
  const [q, setQ] = useState('');
  const [docs, setDocs] = useState(listPdfs);
  const remove = (d) =>
    Alert.alert('Delete PDF?', d.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deletePdf(d.uri); setDocs(listPdfs()); } },
    ]);
  const shown = docs.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <ScrollView className="flex-1 px-5" keyboardShouldPersistTaps="handled">
      <Text className="mt-2 text-xl font-extrabold text-slate-900">DocLite</Text>
      <Text className="mb-4 text-xs text-slate-500">Clean PDFs for portal uploads</Text>
      <TextInput value={q} onChangeText={setQ} placeholder="Search saved PDFs" className="mb-5 rounded-2xl bg-slate-100 px-4 py-3" />
      <View className="mb-6 flex-row gap-2">
        {modes.map(([id, label, icon]) => (
          <Press key={id} style={{ flex: 1 }} onPress={() => go('camera', { mode: id })} className="gap-2 rounded-2xl border border-slate-200 p-3">
            <Icon name={icon} color="#4f46e5" />
            <Text className="text-xs font-bold text-slate-900">{label}</Text>
          </Press>
        ))}
      </View>
      <Text className="mb-2 font-bold text-slate-500">Saved documents</Text>
      {!shown.length && <Text className="py-6 text-center text-slate-400">{docs.length ? 'No match' : 'Tap the scan button to make your first PDF'}</Text>}
      {shown.map((d, i) => (
        <Animated.View key={d.uri} entering={FadeInDown.delay(i * 60)} layout={LinearTransition}>
          <Pressable onPress={() => sharePdf(d.uri).catch(() => notify('Could not open sharing'))} onLongPress={() => remove(d)} className="mb-2 flex-row items-center gap-3 rounded-2xl border border-slate-200 p-3">
            <Icon name="file-text" color="#64748b" />
            <View className="flex-1">
              <Text numberOfLines={1} className="text-sm font-bold text-slate-900">{d.name}</Text>
              <Text className="text-xs text-emerald-700">{kb(d.size)}</Text>
            </View>
            <Icon name="share-2" size={18} color="#94a3b8" />
          </Pressable>
        </Animated.View>
      ))}
      {!!docs.length && <Text className="mb-4 text-center text-xs text-slate-400">Hold a document to delete it</Text>}
    </ScrollView>
  );
}

import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { Icon, Logo, Press } from '../ui';
import { deleteFile, kb, listFiles, shareFile } from '../pdf';

const modes = [
  ['single', 'Single Page', 'Quick scan', 'file-text', 'bg-indigo-50', '#4f46e5'],
  ['batch', 'Batch Scan', 'Multi-page', 'copy', 'bg-emerald-50', '#059669'],
  ['id', 'ID Card', 'Front & back', 'credit-card', 'bg-amber-50', '#d97706'],
];

const isImage = (name) => /\.(jpe?g|png)$/i.test(name);

export default function Home({ go, notify }) {
  const [q, setQ] = useState('');
  const [docs, setDocs] = useState(listFiles);
  const remove = (d) =>
    Alert.alert('Delete file?', d.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteFile(d.uri); setDocs(listFiles()); } },
    ]);
  const shown = docs.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <View className="flex-1 bg-white">
      <ScrollView className="flex-1 px-5" keyboardShouldPersistTaps="handled">
        <View className="mb-4 mt-2 flex-row items-center justify-between">
          <View className="flex-row items-center gap-2.5">
            <Logo size={38} className="rounded-xl" />
            <View>
              <Text className="text-xl font-extrabold tracking-tight text-slate-900">DocLite</Text>
              <Text className="text-[12px] text-slate-500">Clean PDFs for portal uploads</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1">
            <View className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <Text className="text-[12px] font-semibold text-emerald-700">Offline Ready</Text>
          </View>
        </View>

        <View className="mb-5 flex-row items-center rounded-2xl border border-transparent bg-slate-100 px-3.5">
          <Icon name="search" size={16} color="#94a3b8" />
          <TextInput value={q} onChangeText={setQ} placeholder="Search saved files..." placeholderTextColor="#94a3b8" className="flex-1 px-2.5 py-3 text-xs text-slate-800" />
        </View>

        <Text className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">Quick Scan</Text>
        <View className="mb-6 flex-row gap-2.5">
          {modes.map(([id, label, sub, icon, bg, fg]) => (
            <Press key={id} style={{ flex: 1 }} onPress={() => go('camera', { mode: id })} className="rounded-2xl border border-slate-200 bg-white p-3">
              <View className={`mb-2.5 h-9 w-9 items-center justify-center rounded-xl ${bg}`}>
                <Icon name={icon} size={16} color={fg} />
              </View>
              <Text className="text-[12px] font-bold leading-tight text-slate-900">{label}</Text>
              <Text className="mt-0.5 text-[11px] text-slate-400">{sub}</Text>
            </Press>
          ))}
        </View>

        <View className="mb-2.5 flex-row items-center justify-between">
          <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">Recent Documents</Text>
          <View className="flex-row items-center gap-2.5">
            <Text className="text-[12px] font-medium text-slate-400">{shown.length} files</Text>
            <Press onPress={() => go('signature')} label="Signature" className="flex-row items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1">
              <Icon name="edit-2" size={12} color="#334155" />
              <Text className="text-[12px] font-bold text-slate-700">Sign</Text>
            </Press>
            <Press onPress={() => go('merge')} label="Merge PDFs" className="flex-row items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1">
              <Icon name="layers" size={12} color="#4f46e5" />
              <Text className="text-[12px] font-bold text-indigo-600">Merge</Text>
            </Press>
          </View>
        </View>
        {!shown.length && <Text className="py-6 text-center text-slate-400">{docs.length ? 'No match' : 'Tap the scan button to make your first PDF'}</Text>}
        {shown.map((d, i) => (
          <Animated.View key={d.uri} entering={FadeInDown.delay(i * 60)} layout={LinearTransition}>
            <Pressable onPress={() => shareFile(d.uri).catch(() => notify('Could not open sharing'))} onLongPress={() => remove(d)} className="mb-2.5 flex-row items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2.5">
              {isImage(d.name)
                ? <View className="h-14 w-11 overflow-hidden rounded-lg border border-slate-200">
                    <Image source={{ uri: d.uri }} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
                  </View>
                : <View className="h-14 w-11 justify-between rounded-lg border border-slate-200 bg-slate-50 p-1.5">
                    <View className="h-1 w-4 rounded-full bg-indigo-500" />
                    <View className="gap-1">
                      <View className="h-0.5 w-full rounded bg-slate-200" />
                      <View className="h-0.5 w-4/5 rounded bg-slate-200" />
                      <View className="h-0.5 w-3/5 rounded bg-slate-200" />
                    </View>
                    <Text className="text-right text-[6px] font-extrabold text-slate-400">PDF</Text>
                  </View>}
              <View className="flex-1">
                <Text numberOfLines={1} className="mb-1 text-xs font-bold text-slate-900">{d.name}</Text>
                <Text className="self-start rounded bg-emerald-50 px-1.5 py-0.5 text-[12px] font-semibold text-emerald-700">{kb(d.size)}</Text>
              </View>
              <Icon name="chevron-right" size={16} color="#cbd5e1" />
            </Pressable>
          </Animated.View>
        ))}
        {!!docs.length && <Text className="mb-4 mt-1 text-center text-xs text-slate-400">Hold a document to delete it</Text>}
      </ScrollView>

      <View className="mx-4 mb-2 flex-row items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
        <View className="min-w-0 flex-1 flex-row items-center gap-2">
          <Text className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">Ad</Text>
          <Text numberOfLines={1} className="text-[12px] text-slate-500">Remove ads & unlock OCR forever</Text>
        </View>
        <Press onPress={() => go('premium')} className="ml-2 shrink-0">
          <Text className="text-[12px] font-bold text-indigo-600">Upgrade</Text>
        </Press>
      </View>
    </View>
  );
}

import { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Header, Icon, Press } from '../ui';
import { kb, listFiles, mergePdfs } from '../pdf';

export default function Merge({ go, notify }) {
  const [pdfs] = useState(() => listFiles().filter((f) => f.name.toLowerCase().endsWith('.pdf')));
  const [picked, setPicked] = useState([]);
  const [name, setName] = useState('Merged document');
  const [busy, setBusy] = useState(false);

  const toggle = (uri) => setPicked((list) => (list.includes(uri) ? list.filter((u) => u !== uri) : [...list, uri]));

  const run = async () => {
    if (busy || picked.length < 2) return;
    setBusy(true);
    try {
      const { size } = await mergePdfs(picked, name);
      notify(`Merged ${picked.length} PDFs, ${kb(size)}`);
      go('home');
    } catch (e) {
      notify('Could not merge these PDFs');
      setBusy(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <Header title="Merge PDFs" subtitle="Combine into a single file" onBack={() => go('home')} />

      <ScrollView className="flex-1 px-5" keyboardShouldPersistTaps="handled">
        {pdfs.length < 2 ? (
          <View className="mt-16 items-center px-6">
            <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50">
              <Icon name="layers" size={24} color="#4f46e5" />
            </View>
            <Text className="mb-1 text-sm font-bold text-slate-900">Nothing to merge yet</Text>
            <Text className="text-center text-xs text-slate-500">You need at least two saved PDFs. Scan a couple of documents first, then come back here.</Text>
          </View>
        ) : (
          <>
            <Text className="mb-2 mt-4 text-[12px] font-bold uppercase tracking-wider text-slate-400">Tap files in the order you want</Text>
            {pdfs.map((d) => {
              const order = picked.indexOf(d.uri);
              const on = order > -1;
              return (
                <Press key={d.uri} onPress={() => toggle(d.uri)} className={`mb-2.5 flex-row items-center gap-3 rounded-2xl border p-2.5 ${on ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white'}`}>
                  <View className={`h-6 w-6 items-center justify-center rounded-lg border ${on ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 bg-white'}`}>
                    {on ? <Text className="text-[11px] font-bold text-white">{order + 1}</Text> : null}
                  </View>
                  <View className="flex-1">
                    <Text numberOfLines={1} className="text-xs font-bold text-slate-900">{d.name}</Text>
                    <Text className="mt-0.5 text-[12px] text-slate-400">{kb(d.size)}</Text>
                  </View>
                  <Icon name="file-text" size={16} color="#cbd5e1" />
                </Press>
              );
            })}

            <View className="mb-4 mt-4">
              <Text className="mb-2 text-[12px] font-bold uppercase tracking-wider text-slate-400">Merged Filename</Text>
              <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-100 px-3">
                <TextInput value={name} onChangeText={setName} className="flex-1 py-2.5 text-xs font-semibold text-slate-900" />
                <Text className="text-xs font-semibold text-slate-400">.pdf</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      <View className="border-t border-slate-100 px-5 py-4">
        {busy ? (
          <ActivityIndicator size="large" color="#0f172a" />
        ) : (
          <Button icon="layers" title={picked.length < 2 ? 'Select at least 2 PDFs' : `Merge ${picked.length} PDFs`} onPress={run} />
        )}
      </View>
    </View>
  );
}

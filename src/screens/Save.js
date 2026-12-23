import { useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Button, Icon, Press } from '../ui';
import { kb, protectPdf, saveImages, savePdf, shareFile, signPdf } from '../pdf';

const sizes = [['Under 200 KB', 'Best for portals', 200 * 1024], ['Under 500 KB', 'Balanced', 500 * 1024], ['Original', 'High quality', null]];
const proTools = [
  ['type', 'Copy Text (OCR)'],
  ['edit-2', 'Add Signature'],
  ['layers', 'Merge PDFs'],
  ['lock', 'Password Protect'],
];

export default function Save({ go, doc, setDoc, notify }) {
  const { size, format, locked, password } = doc.options;
  const setOpt = (patch) => setDoc((d) => ({ ...d, options: { ...d.options, ...patch } }));
  const [busy, setBusy] = useState(false);
  const lock = format === 'pdf' && locked && password.trim().length > 0;
  const onTool = (label) => {
    if (label === 'Merge PDFs') return go('merge');
    if (label === 'Add Signature') return go('signature');
    if (label === 'Password Protect') {
      setOpt({ format: 'pdf', locked: true });
      return;
    }
    go('premium');
  };
  const exportFile = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (format === 'image') {
        const { files, fits } = await saveImages(doc.pages, doc.name, sizes[size][2]);
        const total = files.reduce((sum, f) => sum + f.size, 0);
        const label = files.length > 1 ? `${files.length} images` : 'image';
        notify(fits ? `Saved ${label}, ${kb(total)}` : `Saved ${label} above the limit. Try fewer pages`);
        await shareFile(files[0].uri);
      } else {
        const out = await savePdf(doc.pages, doc.name, sizes[size][2]);
        const signed = doc.signature ? await signPdf(out.uri, doc.signature) : out;
        const file = lock ? await protectPdf(signed.uri, password) : signed;
        notify(lock ? `Saved and locked, ${kb(file.size)}` : out.fits ? `Saved, ${kb(file.size)}` : `Saved at ${kb(file.size)}, above the limit. Try fewer pages`);
        await shareFile(file.uri);
      }
      go('home');
    } catch (e) {
      notify(format === 'image' ? 'Could not create the image' : 'Could not create the PDF');
      setBusy(false);
    }
  };
  return (
    <View className="flex-1 bg-white">
      <View className="flex-row items-center justify-between border-b border-slate-100 px-5 pb-3 pt-2">
        <Press label="Back" onPress={() => go('crop')} className="h-9 w-9 items-center justify-center rounded-full bg-slate-100">
          <Icon name="chevron-left" size={20} color="#334155" />
        </Press>
        <Text className="text-sm font-bold text-slate-900">Save & Share</Text>
        <Press label="Done" onPress={() => go('home')} className="px-2 py-1">
          <Text className="text-xs font-semibold text-slate-500">Done</Text>
        </Press>
      </View>

      <ScrollView className="flex-1 px-5" keyboardShouldPersistTaps="handled">
        <View className="mt-4 flex-row items-center gap-3.5">
          <View className="h-20 w-16 overflow-hidden rounded-xl border border-slate-200">
            <Image source={{ uri: doc.pages[0] }} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          </View>
          <View className="flex-1">
            <Text className="mb-1 text-[12px] font-bold uppercase tracking-wider text-slate-400">Filename</Text>
            <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-100 px-3">
              <TextInput value={doc.name} onChangeText={(name) => setDoc((d) => ({ ...d, name }))} className="flex-1 py-2.5 text-xs font-semibold text-slate-900" />
              <Text className="text-xs font-semibold text-slate-400">{format === 'image' ? '.jpg' : '.pdf'}</Text>
            </View>
          </View>
        </View>

        <View className="mt-5">
          <Text className="mb-2 text-[12px] font-bold uppercase tracking-wider text-slate-400">Save As</Text>
          <View className="flex-row gap-2">
            {[['pdf', 'PDF', 'file-text'], ['image', 'Image', 'image']].map(([id, label, icon]) => (
              <Press key={id} onPress={() => setOpt({ format: id })} style={{ flex: 1 }} className={`flex-row items-center justify-center gap-2 rounded-2xl border py-3 ${format === id ? 'border-slate-900 bg-slate-900' : 'border-slate-200 bg-white'}`}>
                <Icon name={icon} size={15} color={format === id ? 'white' : '#334155'} />
                <Text className={`text-[12px] font-bold ${format === id ? 'text-white' : 'text-slate-700'}`}>{label}</Text>
              </Press>
            ))}
          </View>
        </View>

        <View className="mt-5">
          <Text className="mb-2 text-[12px] font-bold uppercase tracking-wider text-slate-400">{format === 'image' ? 'Image Size Limit' : 'PDF Size Limit'}</Text>
          <View className="flex-row gap-2">
            {sizes.map(([title, sub], i) => (
              <Press key={title} onPress={() => setOpt({ size: i })} style={{ flex: 1 }} className={`rounded-2xl border p-2.5 ${size === i ? 'border-slate-900 bg-slate-900' : 'border-slate-200 bg-white'}`}>
                <Text className={`text-[12px] font-bold leading-tight ${size === i ? 'text-white' : 'text-slate-700'}`}>{title}</Text>
                <Text className={`mt-0.5 text-[11px] ${size === i ? 'text-emerald-300' : 'text-slate-400'}`}>{sub}</Text>
              </Press>
            ))}
          </View>
        </View>

        <View className="mb-4 mt-5">
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="text-[12px] font-bold uppercase tracking-wider text-slate-400">Quick Tools</Text>
            <Text className="text-[12px] font-semibold text-indigo-600">Pro features</Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {proTools.map(([icon, label]) => (
              <Press key={label} onPress={() => onTool(label)} style={{ width: '48.5%' }} className="flex-row items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
                <View className="h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white">
                  <Icon name={icon} size={14} color="#334155" />
                </View>
                <Text className="flex-1 text-[12px] font-semibold text-slate-800">{label}</Text>
              </Press>
            ))}
          </View>
        </View>

        {format === 'pdf' && (
          <View className="mb-4">
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-[12px] font-bold uppercase tracking-wider text-slate-400">Password Protection</Text>
              {locked && (
                <Press onPress={() => setOpt({ locked: false, password: '' })}>
                  <Text className="text-[12px] font-semibold text-slate-500">Remove</Text>
                </Press>
              )}
            </View>
            {locked ? (
              <View className="flex-row items-center rounded-xl border border-slate-300 bg-slate-100 px-3">
                <Icon name="lock" size={14} color="#4f46e5" />
                <TextInput value={password} onChangeText={(password) => setOpt({ password })} placeholder="Enter a password" secureTextEntry placeholderTextColor="#94a3b8" className="flex-1 px-2.5 py-2.5 text-xs text-slate-800" />
              </View>
            ) : (
              <Press onPress={() => setOpt({ locked: true })} className="flex-row items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-3">
                <Icon name="lock" size={14} color="#64748b" />
                <Text className="text-[12px] font-semibold text-slate-600">Add a password to lock this PDF</Text>
              </Press>
            )}
          </View>
        )}

        {format === 'pdf' && (
          <View className="mb-4">
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-[12px] font-bold uppercase tracking-wider text-slate-400">Signature</Text>
              {doc.signature && (
                <Press onPress={() => setDoc((d) => ({ ...d, signature: null }))}>
                  <Text className="text-[12px] font-semibold text-slate-500">Remove</Text>
                </Press>
              )}
            </View>
            {doc.signature ? (
              <View className="flex-row items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <Svg width={68} height={30} viewBox={`${doc.signature.box.x} ${doc.signature.box.y} ${doc.signature.box.w} ${doc.signature.box.h}`}>
                  <Path d={doc.signature.d} fill="none" stroke="#0f172a" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
                <Text className="flex-1 text-[12px] font-semibold text-slate-600">Added to the last page</Text>
              </View>
            ) : (
              <Press onPress={() => go('signature')} className="flex-row items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-3">
                <Icon name="edit-2" size={14} color="#64748b" />
                <Text className="text-[12px] font-semibold text-slate-600">Draw a signature to add</Text>
              </Press>
            )}
          </View>
        )}
      </ScrollView>

      <View className="border-t border-slate-100 px-5 py-4">
        {busy ? <ActivityIndicator size="large" color="#0f172a" /> : <Button icon={format === 'image' ? 'image' : lock ? 'lock' : 'save'} title={format === 'image' ? 'Save Image' : lock ? 'Save & Lock' : 'Save PDF'} onPress={exportFile} />}
      </View>
    </View>
  );
}

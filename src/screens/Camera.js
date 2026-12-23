import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import DocumentScanner, { ResponseType, ScanDocumentResponseStatus } from 'react-native-document-scanner-plugin';
import { Icon, Paper, Press } from '../ui';

// Page limits only apply on Android
const limits = { single: 1, batch: 10, id: 2 };
const modeTabs = [['single', 'Single'], ['batch', 'Batch'], ['id', 'ID Card']];

export default function Camera({ go, doc, setDoc, notify }) {
  const [busy, setBusy] = useState(false);
  const scan = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { scannedImages, status } = await DocumentScanner.scanDocument({
        maxNumDocuments: limits[doc.mode],
        croppedImageQuality: 80,
        responseType: ResponseType.ImageFilePath,
      });
      if (status === ScanDocumentResponseStatus.Success && scannedImages?.length) {
        go('crop', { pages: scannedImages, name: `Scan_${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}` });
        return;
      }
    } catch (e) {
      notify('Could not open the scanner');
    }
    setBusy(false);
  };
  return (
    <View className="flex-1 bg-slate-950">
      {/* Top bar */}
      <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
        <Press label="Close" onPress={() => go('home')} className="h-9 w-9 items-center justify-center rounded-full bg-white/10">
          <Icon name="x" size={20} color="white" />
        </Press>
        <View className="flex-row items-center gap-2">
          <View className="flex-row items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
            <Icon name="zap" size={13} color="white" />
            <Text className="text-[12px] font-semibold text-white">Flash</Text>
          </View>
          <View className="flex-row items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/25 px-3 py-1.5">
            <View className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <Text className="text-[12px] font-semibold text-emerald-300">Auto</Text>
          </View>
        </View>
      </View>

      {/* Viewfinder */}
      <View className="flex-1 items-center justify-center px-6">
        <View className="rounded-xl border-2 border-emerald-400">
          <Paper />
          <View className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-4 border-t-4 border-emerald-400" />
          <View className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-4 border-t-4 border-emerald-400" />
          <View className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-4 border-l-4 border-emerald-400" />
          <View className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-4 border-r-4 border-emerald-400" />
        </View>
        <View className="mt-6 flex-row items-center gap-1.5 rounded-full border border-white/10 bg-slate-900 px-3.5 py-1.5">
          <View className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <Text className="text-[12px] font-medium text-emerald-300">{doc.mode === 'id' ? 'Fit ID card inside frame' : 'Hold steady — document detected'}</Text>
        </View>
      </View>

      {/* Controls footer */}
      <View className="bg-slate-950 px-6 pb-4 pt-3">
        <View className="flex-row items-center justify-center gap-2">
          {modeTabs.map(([id, label]) => (
            <Pressable key={id} onPress={() => setDoc({ ...doc, mode: id })} className={`rounded-full px-3.5 py-1.5 ${doc.mode === id ? 'bg-white' : 'bg-transparent'}`}>
              <Text className={`text-[12px] font-semibold ${doc.mode === id ? 'text-slate-950' : 'text-slate-400'}`}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <View className="mt-5 flex-row items-center justify-between px-4">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
            <Icon name="image" size={20} color="white" />
          </View>
          <Press label="Capture" onPress={scan} className="h-[74px] w-[74px] items-center justify-center rounded-full border-4 border-white">
            {busy
              ? <ActivityIndicator color="#020617" />
              : <View className="h-full w-full items-center justify-center rounded-full bg-white"><View className="h-7 w-7 rounded-full bg-slate-200" /></View>}
          </Press>
          <View className="h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
            <Icon name="file-text" size={20} color="rgba(255,255,255,0.8)" />
          </View>
        </View>
      </View>
    </View>
  );
}

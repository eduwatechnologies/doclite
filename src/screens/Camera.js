import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import DocumentScanner, { ResponseType, ScanDocumentResponseStatus } from 'react-native-document-scanner-plugin';
import { Header, Paper, Button } from '../ui';

// Page limits only apply on Android
const limits = { single: 1, batch: 10, id: 2 };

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
      <Header dark title="Scan" onBack={() => go('home')} />
      <View className="flex-1 items-center justify-center">
        <Paper />
        <Text className="mt-5 text-xs text-emerald-300">{doc.mode === 'id' ? 'Scan the front, then the back' : 'Place your paper on a flat surface'}</Text>
      </View>
      <View className="mb-5 flex-row justify-center gap-2">
        {[['single', 'Single'], ['batch', 'Batch'], ['id', 'ID card']].map(([id, label]) => (
          <Pressable key={id} onPress={() => setDoc({ ...doc, mode: id })} className={`rounded-full px-4 py-2 ${doc.mode === id ? 'bg-white' : 'bg-white/10'}`}>
            <Text className={`text-xs font-semibold ${doc.mode === id ? 'text-slate-950' : 'text-slate-300'}`}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <View className="px-5 pb-4"><Button light title="Open scanner" onPress={scan} /></View>
    </View>
  );
}

import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Button, Icon, Press } from '../ui';

const features = [
  { icon: 'slash', title: 'No ads', desc: 'Clean, distraction-free scanning' },
  { icon: 'type', title: 'Copy text (OCR)', desc: 'Extract editable text from scans' },
  { icon: 'edit-2', title: 'Signatures', desc: 'Sign forms and letters right in the app' },
  { icon: 'layers', title: 'Merge PDFs', desc: 'Combine multiple scans into one file' },
  { icon: 'lock', title: 'Password-protect PDFs', desc: 'Lock sensitive certificates & IDs' },
];

export default function Premium({ notify }) {
  return (
    <View className="flex-1 bg-slate-50">
      <ScrollView className="flex-1 px-5 pb-6 pt-3">
        <View className="mb-5 items-center">
          <Animated.View entering={ZoomIn} className="mb-3 h-12 w-12 items-center justify-center rounded-2xl bg-slate-900">
            <Icon name="star" size={22} color="#fcd34d" />
          </Animated.View>
          <Text className="mb-2 rounded-full bg-indigo-50 px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-indigo-600">DocLite Pro</Text>
          <Text className="text-xl font-extrabold tracking-tight text-slate-900">Pay once, own it forever</Text>
          <Text className="mt-1 text-center text-xs text-slate-500">No monthly subscriptions. Built for students & corps members.</Text>
        </View>

        <View className="mb-5 rounded-3xl bg-slate-900 p-5">
          <View className="mb-4 flex-row items-end justify-between">
            <View>
              <Text className="text-[12px] font-medium text-slate-400">Lifetime Access</Text>
              <Text className="mt-0.5 text-3xl font-extrabold tracking-tight text-white">₦3,500</Text>
            </View>
            <Text className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-1 text-[12px] font-bold text-emerald-300">One-time</Text>
          </View>
          <Button light title="Unlock Pro" onPress={() => notify('Payments not connected yet')} />
        </View>

        <View className="mb-4 gap-3.5 rounded-3xl border border-slate-200 bg-white p-4">
          {features.map((f, i) => (
            <Animated.View key={f.title} entering={FadeInDown.delay(i * 70)} className="flex-row gap-3">
              <View className="mt-0.5 h-8 w-8 items-center justify-center rounded-xl bg-indigo-50">
                <Icon name={f.icon} size={15} color="#4f46e5" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-900">{f.title}</Text>
                <Text className="text-[12px] text-slate-500">{f.desc}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        <Press onPress={() => notify('Checking previous purchases...')} className="items-center py-1">
          <Text className="text-xs font-semibold text-slate-500 underline">Restore purchase</Text>
        </Press>
      </ScrollView>
    </View>
  );
}

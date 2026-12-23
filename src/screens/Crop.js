import { Image, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Header, Icon, Press } from '../ui';

const filters = ['Auto', 'Colour', 'Grey', 'B&W'];

export default function Crop({ go, doc }) {
  return (
    <View className="flex-1 bg-slate-950">
      <Header dark title="Crop & Enhance" subtitle="Adjust edges & filter" onBack={() => go('camera')} />

      <ScrollView className="flex-1 px-6">
        {(doc.pages ?? []).map((uri, i) => (
          <Animated.View key={uri} entering={FadeInDown.delay(i * 80)} className="mb-4 pt-2">
            <View className="rounded-lg border-2 border-emerald-400/90">
              <Image source={{ uri }} resizeMode="contain" style={{ width: '100%', height: 340 }} />
              <View className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-4 border-t-4 border-emerald-400" />
              <View className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-4 border-t-4 border-emerald-400" />
              <View className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-4 border-l-4 border-emerald-400" />
              <View className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-4 border-r-4 border-emerald-400" />
            </View>
            <Text className="mt-2 text-center text-[12px] text-slate-400">Page {i + 1}</Text>
          </Animated.View>
        ))}
      </ScrollView>

      <View className="gap-4 rounded-t-3xl border-t border-white/10 bg-slate-900 px-5 pb-4 pt-4">
        <View>
          <Text className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-slate-400">Filter</Text>
          <View className="flex-row gap-2">
            {filters.map((label, i) => (
              <View key={label} className={`flex-1 items-center rounded-xl border py-2 ${i === 0 ? 'border-emerald-400 bg-emerald-500' : 'border-white/10 bg-white/5'}`}>
                <Text className={`text-xs font-semibold ${i === 0 ? 'text-slate-950' : 'text-slate-300'}`}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="flex-row items-center justify-around py-1">
          <View className="items-center gap-1">
            <Icon name="rotate-cw" size={16} color="#cbd5e1" />
            <Text className="text-[12px] font-medium text-slate-300">Rotate</Text>
          </View>
          <Press onPress={() => go('camera')} className="items-center gap-1">
            <Icon name="camera" size={16} color="#cbd5e1" />
            <Text className="text-[12px] font-medium text-slate-300">Retake</Text>
          </Press>
          <View className="items-center gap-1">
            <Icon name="refresh-cw" size={16} color="#cbd5e1" />
            <Text className="text-[12px] font-medium text-slate-300">Reset</Text>
          </View>
        </View>

        <Press onPress={() => go('save')} className="flex-row items-center justify-center gap-2 rounded-2xl bg-white py-3.5">
          <Text className="text-sm font-bold text-slate-950">Next: Save PDF</Text>
          <Icon name="arrow-right" size={16} color="#020617" />
        </Press>
      </View>
    </View>
  );
}

import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Button, Icon } from '../ui';

const features = ['No ads', 'Copy text (OCR)', 'Signatures', 'Merge PDFs', 'Password-protect PDFs'];

export default function Premium({ notify }) {
  return (
    <ScrollView className="flex-1 bg-slate-50 px-5">
      <Animated.View entering={ZoomIn} style={{ alignItems: 'center', marginTop: 12 }}>
        <Icon name="star" size={44} color="#f59e0b" />
      </Animated.View>
      <Text className="mt-2 text-center text-xl font-extrabold text-slate-900">Pay once, own it forever</Text>
      <Text className="mb-5 text-center text-xs text-slate-500">No monthly subscription</Text>
      <View className="mb-4 rounded-3xl bg-slate-900 p-5">
        <Text className="mb-3 text-3xl font-extrabold text-white">₦3,500</Text>
        <Button light title="Unlock Pro" onPress={() => notify('Payments not connected yet')} />
      </View>
      {features.map((f, i) => (
        <Animated.View key={f} entering={FadeInDown.delay(i * 70)}>
          <View className="mb-2 flex-row items-center gap-3 rounded-2xl bg-white p-3">
            <Icon name="check" color="#10b981" />
            <Text className="font-semibold text-slate-800">{f}</Text>
          </View>
        </Animated.View>
      ))}
    </ScrollView>
  );
}

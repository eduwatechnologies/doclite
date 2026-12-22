import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInRight, LinearTransition } from 'react-native-reanimated';
import { Button, Icon } from '../ui';

const slides = [
  ['maximize', 'Scan paper cleanly', 'Auto edge detection and cropping right from your phone camera.'],
  ['file-text', 'Built for portal limits', 'Compress PDFs under 200 KB or 500 KB so your uploads go through.'],
  ['shield', 'Private and works offline', 'Your certificates and ID cards stay on your phone.'],
];

export default function Onboarding({ go }) {
  const [i, setI] = useState(0);
  const [icon, title, text] = slides[i];
  return (
    <View className="flex-1 px-6 pb-4">
      <View className="flex-row justify-between py-3">
        <Text className="font-bold text-slate-900">DocLite</Text>
        <Pressable onPress={() => go('home')}><Text className="font-semibold text-slate-500">Skip</Text></Pressable>
      </View>
      <Animated.View key={i} entering={FadeInRight.duration(300)} style={{ flex: 1, justifyContent: 'center' }}>
        <View className="mb-8 h-64 items-center justify-center rounded-3xl bg-slate-50"><Icon name={icon} size={96} color="#10b981" /></View>
        <Text className="mb-3 text-center text-2xl font-extrabold text-slate-900">{title}</Text>
        <Text className="text-center leading-5 text-slate-500">{text}</Text>
      </Animated.View>
      <View className="my-5 flex-row justify-center gap-1.5">
        {slides.map((_, n) => (
          <Animated.View key={n} layout={LinearTransition} style={{ height: 6, borderRadius: 3, width: n === i ? 24 : 6, backgroundColor: n === i ? '#0f172a' : '#e2e8f0' }} />
        ))}
      </View>
      <Button title={i === 2 ? 'Get started' : 'Next'} onPress={() => (i === 2 ? go('home') : setI(i + 1))} />
    </View>
  );
}

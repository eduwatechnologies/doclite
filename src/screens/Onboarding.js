import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInRight, LinearTransition } from 'react-native-reanimated';
import { Icon, Logo } from '../ui';

const slides = [
  { icon: 'maximize', badge: 'Smart Edge Detection', title: 'Scan paper cleanly', desc: 'Auto edge detection and perspective cropping right from your phone camera. No blurry corners.' },
  { icon: 'file-text', badge: 'Portal-Ready PDFs', title: 'Built for portal limits', desc: 'Compress PDFs under 200 KB, 500 KB, or 1 MB so your NYSC, school, and job portal uploads never fail.' },
  { icon: 'shield', badge: '100% On-Device', title: 'Private & works offline', desc: 'All your certificates, ID cards, and letters stay securely on your phone. No internet required to scan or export.' },
];

export default function Onboarding({ go }) {
  const [i, setI] = useState(0);
  const slide = slides[i];
  const last = i === 2;
  return (
    <View className="flex-1 bg-white px-6 pb-6 pt-2">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Logo size={24} />
          <Text className="text-sm font-bold tracking-tight text-slate-900">DocLite</Text>
        </View>
        {last
          ? <Text className="text-xs font-semibold text-emerald-600">Step 3/3</Text>
          : <Pressable onPress={() => go('home')}><Text className="px-2 py-1 text-xs font-semibold text-slate-500">Skip</Text></Pressable>}
      </View>

      <Animated.View key={i} entering={FadeInRight.duration(300)} style={{ flex: 1, justifyContent: 'center' }}>
        <View className="mb-8 h-64 items-center justify-center rounded-3xl border border-slate-100 bg-slate-50">
          <View className="h-40 w-32 items-center justify-center rounded-2xl bg-slate-900">
            <Icon name={slide.icon} size={56} color="#34d399" />
          </View>
        </View>
        <View className="items-center">
          <Text className="mb-3 rounded-full bg-indigo-50 px-3 py-1 text-[12px] font-semibold text-indigo-600">{slide.badge}</Text>
          <Text className="mb-2.5 text-center text-2xl font-extrabold tracking-tight text-slate-900">{slide.title}</Text>
          <Text className="max-w-[280px] text-center text-[13px] leading-5 text-slate-500">{slide.desc}</Text>
        </View>
      </Animated.View>

      <View className="gap-5">
        <View className="flex-row items-center justify-center gap-1.5">
          {slides.map((_, n) => (
            <Animated.View key={n} layout={LinearTransition} style={{ height: 6, borderRadius: 3, width: n === i ? 24 : 6, backgroundColor: n === i ? '#0f172a' : '#e2e8f0' }} />
          ))}
        </View>
        <Pressable onPress={() => (last ? go('home') : setI(i + 1))} className="flex-row items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5">
          <Text className="text-sm font-semibold text-white">{last ? 'Get Started' : 'Next'}</Text>
          <Icon name="arrow-right" size={16} color="white" />
        </Pressable>
      </View>
    </View>
  );
}

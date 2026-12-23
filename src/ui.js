import { Image, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

export const Icon = ({ name, size = 22, color = '#0f172a' }) => <Feather name={name} size={size} color={color} />;

// App brand mark
export const Logo = ({ size = 28, className = 'rounded-lg' }) => (
  <View style={{ width: size, height: size }} className={`overflow-hidden ${className}`}>
    <Image source={require('../assets/logo.png')} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
  </View>
);

// Button that shrinks slightly while pressed
export function Press({ children, onPress, onLongPress, className, label, style }) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[anim, style]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} onLongPress={onLongPress}
        onPressIn={() => (scale.value = withSpring(0.97))} onPressOut={() => (scale.value = withSpring(1))}
        className={className}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export const Button = ({ title, onPress, light, icon }) => (
  <Press onPress={onPress} className={`flex-row items-center justify-center gap-2 rounded-2xl py-3.5 ${light ? 'bg-slate-100' : 'bg-slate-900'}`}>
    {icon ? <Icon name={icon} size={16} color={light ? '#0f172a' : 'white'} /> : null}
    <Text className={`text-sm font-bold ${light ? 'text-slate-900' : 'text-white'}`}>{title}</Text>
  </Press>
);

export const Header = ({ title, subtitle, onBack, dark, right }) => (
  <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
    <Press label="Back" onPress={onBack} className={`h-9 w-9 items-center justify-center rounded-full ${dark ? 'bg-white/10' : 'bg-slate-100'}`}>
      <Icon name="chevron-left" size={20} color={dark ? 'white' : '#0f172a'} />
    </Press>
    <View className="items-center">
      <Text className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{title}</Text>
      {subtitle ? <Text className="mt-0.5 text-[12px] text-slate-400">{subtitle}</Text> : null}
    </View>
    {right ?? <View className="h-9 w-9" />}
  </View>
);

// Stylised NYSC call-up letter illustration
export function Paper({ width = 240 }) {
  return (
    <View style={{ width, height: width * 1.36 }} className="border border-slate-200 bg-white p-4">
      <View className="flex-row items-center justify-between border-b border-slate-200 pb-2">
        <View className="flex-row items-center gap-1.5">
          <View className="h-6 w-6 items-center justify-center rounded-full bg-emerald-600">
            <Text className="text-[9px] font-bold text-white">N</Text>
          </View>
          <View>
            <Text className="text-[8px] font-extrabold uppercase tracking-wider text-emerald-700">National Youth Service Corps</Text>
            <Text className="text-[7px] text-slate-400">Federal Republic of Nigeria</Text>
          </View>
        </View>
        <Text className="rounded bg-slate-100 px-1 py-0.5 text-[7px] font-bold text-slate-600">2026</Text>
      </View>
      <Text className="mb-2 mt-3 text-center text-[10px] font-bold uppercase tracking-wide text-slate-900">Call-Up Letter</Text>
      <View className="gap-1.5">
        <View className="h-1.5 w-4/5 rounded bg-slate-200" />
        <View className="h-1.5 w-full rounded bg-slate-200" />
        <View className="h-1.5 w-11/12 rounded bg-slate-200" />
        <View className="flex-row gap-2 pt-2">
          <View className="flex-1 rounded border border-slate-200 bg-slate-50 p-1.5">
            <Text className="text-[6px] font-semibold uppercase text-slate-400">State Code</Text>
            <Text className="text-[8px] font-bold text-slate-800">KW/26A/1042</Text>
          </View>
          <View className="flex-1 rounded border border-slate-200 bg-slate-50 p-1.5">
            <Text className="text-[6px] font-semibold uppercase text-slate-400">Deployment</Text>
            <Text className="text-[8px] font-bold text-slate-800">Lagos State</Text>
          </View>
        </View>
        <View className="mt-2 h-1.5 w-full rounded bg-slate-200" />
        <View className="h-1.5 w-5/6 rounded bg-slate-200" />
      </View>
      <View className="mt-auto flex-row items-end justify-between pt-2">
        <View className="h-3 w-14 rounded-sm border border-emerald-200 bg-emerald-100" />
        <View className="h-10 w-10 items-center justify-center rounded border border-dashed border-slate-300">
          <Text className="text-[6px] text-slate-400">QR</Text>
        </View>
      </View>
    </View>
  );
}

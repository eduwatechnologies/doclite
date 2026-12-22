import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

export const Icon = ({ name, size = 22, color = '#0f172a' }) => <Feather name={name} size={size} color={color} />;

// Button that shrinks slightly while pressed
export function Press({ children, onPress, className, label, style }) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[anim, style]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
        onPressIn={() => (scale.value = withSpring(0.96))} onPressOut={() => (scale.value = withSpring(1))}
        className={className}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export const Button = ({ title, onPress, light }) => (
  <Press onPress={onPress} className={`items-center rounded-2xl py-4 ${light ? 'bg-slate-100' : 'bg-slate-900'}`}>
    <Text className={`font-bold ${light ? 'text-slate-900' : 'text-white'}`}>{title}</Text>
  </Press>
);

export const Header = ({ title, onBack, dark }) => (
  <View className="flex-row items-center px-5 py-3">
    <Press label="Back" onPress={onBack} className={`h-10 w-10 items-center justify-center rounded-full ${dark ? 'bg-white/10' : 'bg-slate-100'}`}>
      <Icon name="chevron-left" color={dark ? 'white' : '#0f172a'} />
    </Press>
    <Text className={`mr-10 flex-1 text-center font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{title}</Text>
  </View>
);

export function Paper({ tone = 'Auto', width = 240 }) {
  const mono = tone === 'Grey' || tone === 'B&W';
  const line = tone === 'B&W' ? 'bg-black' : 'bg-slate-200';
  return (
    <View style={{ width, height: width * 1.36 }} className="rounded-lg bg-white p-4">
      <Text className={`text-center text-[10px] font-extrabold ${mono ? 'text-slate-900' : 'text-emerald-700'}`}>NATIONAL YOUTH SERVICE CORPS</Text>
      <Text className="mb-3 mt-2 text-center text-xs font-bold text-slate-900">CALL-UP LETTER</Text>
      {['80%', '100%', '92%', '100%', '70%', '85%'].map((w, i) => (
        <View key={i} style={{ width: w }} className={`mb-2 h-1.5 rounded ${line}`} />
      ))}
    </View>
  );
}

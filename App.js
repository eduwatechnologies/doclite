import './global.css';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Text, View, Pressable } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { Icon, Press } from './src/ui';
import { hasOnboarded, setOnboarded } from './src/pdf';
import Onboarding from './src/screens/Onboarding';
import Home from './src/screens/Home';
import Camera from './src/screens/Camera';
import Crop from './src/screens/Crop';
import Save from './src/screens/Save';
import Premium from './src/screens/Premium';

const screens = { onboarding: Onboarding, home: Home, camera: Camera, crop: Crop, save: Save, premium: Premium };

export default function App() {
  const [screen, setScreen] = useState(() => (hasOnboarded() ? 'home' : 'onboarding'));
  const [doc, setDoc] = useState({ name: '', mode: 'single', pages: [] });
  const [toast, setToast] = useState('');
  const timer = useRef();
  const notify = (m) => {
    clearTimeout(timer.current);
    setToast(m);
    timer.current = setTimeout(() => setToast(''), 2200);
  };
  const go = (name, patch) => {
    if (patch) setDoc((d) => ({ ...d, ...patch }));
    if (name === 'home') setOnboarded();
    setScreen(name);
  };
  useEffect(() => {
    const back = { camera: 'home', crop: 'camera', save: 'crop', premium: 'home' };
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!back[screen]) return false;
      setScreen(back[screen]);
      return true;
    });
    return () => sub.remove();
  }, [screen]);
  const Screen = screens[screen];
  const dark = screen === 'camera' || screen === 'crop';
  const tab = (name, icon, label) => (
    <Pressable accessibilityRole="tab" onPress={() => go(name)} className="w-20 items-center py-2">
      <Icon name={icon} size={20} color={screen === name ? '#0f172a' : '#94a3b8'} />
      <Text className="text-[11px] font-semibold text-slate-700">{label}</Text>
    </Pressable>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView className={`flex-1 ${dark ? 'bg-slate-950' : 'bg-white'}`}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Animated.View key={screen} entering={FadeInDown.duration(250)} style={{ flex: 1 }}>
          <Screen go={go} doc={doc} setDoc={setDoc} notify={notify} />
        </Animated.View>
        {(screen === 'home' || screen === 'premium') && (
          <View className="flex-row items-center justify-between border-t border-slate-200 px-8 pt-1">
            {tab('home', 'home', 'Home')}
            <Press label="Scan document" onPress={() => go('camera', { mode: 'single' })} className="h-14 w-14 items-center justify-center rounded-2xl bg-slate-900">
              <Icon name="maximize" color="#34d399" />
            </Press>
            {tab('premium', 'star', 'Premium')}
          </View>
        )}
        {!!toast && (
          <Animated.View entering={FadeIn} exiting={FadeOut} pointerEvents="none" style={{ position: 'absolute', bottom: 110, alignSelf: 'center' }}>
            <Text className="overflow-hidden rounded-full bg-slate-800 px-4 py-2 text-xs text-white">{toast}</Text>
          </Animated.View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

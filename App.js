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
import Merge from './src/screens/Merge';
import Signature from './src/screens/Signature';
import Premium from './src/screens/Premium';

const screens = { onboarding: Onboarding, home: Home, camera: Camera, crop: Crop, save: Save, merge: Merge, signature: Signature, premium: Premium };

export default function App() {
  const [screen, setScreen] = useState(() => (hasOnboarded() ? 'home' : 'onboarding'));
  const [doc, setDoc] = useState({ name: '', mode: 'single', pages: [], options: { size: 0, format: 'pdf', locked: false, password: '' } });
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
    const back = { camera: 'home', crop: 'camera', save: 'crop', merge: 'home', signature: doc.pages.length ? 'save' : 'home', premium: 'home' };
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!back[screen]) return false;
      setScreen(back[screen]);
      return true;
    });
    return () => sub.remove();
  }, [screen, doc.pages.length]);
  const Screen = screens[screen];
  const dark = screen === 'camera' || screen === 'crop';
  const tab = (name, icon, label) => {
    const active = screen === name;
    const premium = name === 'premium';
    const tint = active ? (premium ? '#4f46e5' : '#0f172a') : '#94a3b8';
    return (
      <Pressable accessibilityRole="tab" onPress={() => go(name)} className="w-16 items-center gap-1 py-1.5">
        <Icon name={icon} size={20} color={tint} />
        <Text className={`text-[12px] font-semibold ${active ? (premium ? 'text-indigo-600' : 'text-slate-900') : 'text-slate-400'}`}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView className={`flex-1 ${dark ? 'bg-slate-950' : 'bg-white'}`}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Animated.View key={screen} entering={FadeInDown.duration(250)} style={{ flex: 1 }}>
          <Screen go={go} doc={doc} setDoc={setDoc} notify={notify} />
        </Animated.View>
        {(screen === 'home' || screen === 'premium') && (
          <View className="mt-3 flex-row items-center justify-between border-t border-slate-200 bg-white px-8 pt-2">
            {tab('home', 'home', 'Home')}
            <Press label="Scan document" onPress={() => go('camera', { mode: 'single' })} style={{ marginTop: -16 }} className="h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-slate-900">
              <Icon name="maximize" color="#34d399" />
            </Press>
            {tab('premium', 'star', 'Premium')}
          </View>
        )}
        {!!toast && (
          <Animated.View entering={FadeIn} exiting={FadeOut} pointerEvents="none" style={{ position: 'absolute', bottom: 110, alignSelf: 'center' }}>
            <View className="flex-row items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5">
              <Icon name="check" size={14} color="#34d399" />
              <Text className="text-xs font-medium text-white">{toast}</Text>
            </View>
          </Animated.View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

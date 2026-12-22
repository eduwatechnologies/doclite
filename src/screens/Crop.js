import { Image, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button, Header } from '../ui';

export default function Crop({ go, doc }) {
  return (
    <View className="flex-1 bg-slate-950">
      <Header dark title="Review pages" onBack={() => go('camera')} />
      <ScrollView className="flex-1 px-5">
        {(doc.pages ?? []).map((uri, i) => (
          <Animated.View key={uri} entering={FadeInDown.delay(i * 80)}>
            <Image source={{ uri }} resizeMode="contain" style={{ width: '100%', height: 420 }} />
            <Text className="my-2 text-center text-xs text-slate-400">Page {i + 1}</Text>
          </Animated.View>
        ))}
      </ScrollView>
      <View className="gap-3 px-5 py-4">
        <Button light title="Retake" onPress={() => go('camera')} />
        <Button light title="Next: save PDF" onPress={() => go('save')} />
      </View>
    </View>
  );
}

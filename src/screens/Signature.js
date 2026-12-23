import { useRef, useState } from 'react';
import { ActivityIndicator, PanResponder, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Button, Header, Icon, Press } from '../ui';
import { kb, saveSignaturePng } from '../pdf';

// A stroke is a list of points in the pad's own coordinate space.
const toPath = (points) => points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
const inkBox = (strokes) => {
  const pts = strokes.flat();
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x || 1, h: Math.max(...ys) - y || 1 };
};

export default function Signature({ go, doc, setDoc, notify }) {
  const svg = useRef();
  const size = useRef({ w: 0, h: 0 });
  const [layout, setLayout] = useState(null);
  const [strokes, setStrokes] = useState([]);
  const [live, setLive] = useState([]);
  const [busy, setBusy] = useState(false);
  const hasDoc = (doc.pages ?? []).length > 0;

  const at = (e) => ({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY });
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => setLive([at(e)]),
      onPanResponderMove: (e) => setLive((line) => [...line, at(e)]),
      onPanResponderRelease: () =>
        setLive((line) => {
          if (line.length > 1) setStrokes((all) => [...all, line]);
          return [];
        }),
    })
  ).current;

  const empty = !strokes.length;
  const clear = () => {
    setStrokes([]);
    setLive([]);
  };

  const savePng = () => {
    if (busy || empty || !svg.current) return;
    setBusy(true);
    svg.current.toDataURL(
      (base64) => {
        try {
          const file = saveSignaturePng(base64, 'signature');
          notify(`Signature saved, ${kb(file.size)}`);
        } catch (e) {
          notify('Could not save the signature');
        }
        setBusy(false);
      },
      { width: size.current.w * 2, height: size.current.h * 2 }
    );
  };

  const attach = () => {
    if (empty) return;
    setDoc((d) => ({ ...d, signature: { d: strokes.map(toPath).join(' '), box: inkBox(strokes) } }));
    notify('Signature added to your document');
    go('save');
  };

  return (
    <View className="flex-1 bg-white">
      <Header title="Signature" subtitle="Draw with your finger" onBack={() => go(hasDoc ? 'save' : 'home')} />

      <View className="flex-1 justify-center px-6">
        <View
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            size.current = { w: width, h: height };
            setLayout({ w: width, h: height });
          }}
          className="h-56 w-full overflow-hidden rounded-3xl border-2 border-dashed border-slate-300 bg-white"
          {...responder.panHandlers}>
          {layout && (
            <Svg ref={svg} width={layout.w} height={layout.h} viewBox={`0 0 ${layout.w} ${layout.h}`} pointerEvents="none">
              {[...strokes, live]
                .filter((line) => line.length)
                .map((line, i) => (
                  <Path key={i} d={toPath(line)} fill="none" stroke="#0f172a" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                ))}
            </Svg>
          )}
        </View>
        <Text className="mt-2.5 text-center text-[12px] text-slate-400">
          {empty ? 'Sign above with your finger or a stylus' : 'Looks good — save it or add it to your document'}
        </Text>
      </View>

      <View className="border-t border-slate-100 px-5 py-4">
        <View className="mb-3 flex-row gap-2.5">
          <Press onPress={clear} className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-3">
            <Icon name="rotate-ccw" size={15} color="#334155" />
            <Text className="text-[12px] font-bold text-slate-700">Clear</Text>
          </Press>
          <Press onPress={savePng} className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-3">
            <Icon name="download" size={15} color="#334155" />
            <Text className="text-[12px] font-bold text-slate-700">Save PNG</Text>
          </Press>
        </View>
        {busy ? (
          <ActivityIndicator size="large" color="#0f172a" />
        ) : hasDoc ? (
          <Button icon="edit-2" title="Add to Document" onPress={attach} />
        ) : (
          <Text className="text-center text-[12px] text-slate-400">Scan a document first to sign it, or save this signature as a PNG.</Text>
        )}
      </View>
    </View>
  );
}

import React from 'react';
import { View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';

/** Video corto en bucle, sin sonido. */
export default function VideoClip({ source, size = 260 }: { source: number; size?: number }) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return (
    <View style={{ width: size, height: size, borderRadius: 14, overflow: 'hidden', backgroundColor: '#15171B' }}>
      <VideoView player={player} style={{ width: size, height: size }} contentFit="cover" nativeControls={false} />
    </View>
  );
}

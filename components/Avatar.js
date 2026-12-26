import * as React from 'react';
import { View, Text, Image } from 'react-native';

export default function Avatar({ uri, name, size = 40 }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={shape} />;
  return (
    <View style={[shape, { backgroundColor: 'darkorange', alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: 'white', fontSize: size / 2 }}>{name?.[0]}</Text>
    </View>
  );
}
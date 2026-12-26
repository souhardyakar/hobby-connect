import * as React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

const HOBBIES = ['Instrument', 'Drawing/Painting', 'Singing', 'Dance', 'Photography', 'Other'];
const INSTRUMENTS = ['Piano', 'Guitar', 'Strings', 'Drums', 'Brass', 'Saxophone', 'Flute'];

const groupOf = (v) =>
  !v ? '' : v.startsWith('Instrument') ? 'Instrument' : HOBBIES.includes(v) ? v : 'Other';

function Chips({ items, selected, onPress }) {
  return (
    <View style={s.row}>
      {items.map((item) => (
        <TouchableOpacity key={item} onPress={() => onPress(item)}
          style={[s.chip, selected === item && s.on]}>
          <Text style={selected === item && s.onText}>{item}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function HobbyPicker({ value = '', onChange }) {
  const [picked, setPicked] = React.useState('');
  const group = picked || groupOf(value);

  const choose = (g) => {
    setPicked(g);
    onChange(g === 'Other' ? '' : g);
  };

  return (
    <View>
      <Chips items={HOBBIES} selected={group} onPress={choose} />
      {group === 'Instrument' && (
        <Chips items={INSTRUMENTS} selected={value.split(': ')[1]}
          onPress={(i) => onChange(`Instrument: ${i}`)} />
      )}
      {group === 'Other' && (
        <TextInput style={s.input} placeholder="Your hobby"
          value={value === 'Other' ? '' : value} onChangeText={onChange} />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { borderWidth: 1, borderColor: 'darkorange', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  on: { backgroundColor: 'darkorange' },
  onText: { color: 'white', fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginBottom: 12 },
});
import * as React from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../supabase';
import Avatar from '../components/Avatar';
import HobbyPicker from '../components/HobbyPicker';

const FIELDS = [
  ['name', 'Name'],
  ['location', 'Location'],
  ['dob', 'Date of birth'],
  ['contact', 'Contact number'],
  ['years_experience', 'Years of experience'],
];

export default function EditProfile({ navigation }) {
  const [form, setForm] = React.useState(null);
  const [photo, setPhoto] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  React.useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const id = data.session.user.id;
      const p = await supabase.from('profiles').select().eq('id', id).single();
      const d = await supabase.from('private_details').select().eq('id', id).single();
      if (p.error || d.error) return Alert.alert('Could not load your profile');
      setForm({ ...p.data, ...d.data, years_experience: String(p.data.years_experience) });
    })();
  }, []);

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5,
    });
    if (!result.canceled) setPhoto(result.assets[0]);
  };

  const save = async () => {
    setBusy(true);
    try {

      let avatar_url = form.avatar_url;

      if (photo) {
        const type = photo.mimeType ?? 'image/jpeg';
        const path = `${form.id}/${Date.now()}.${type.split('/')[1]}`;
        const file = await (await fetch(photo.uri)).arrayBuffer();
        const up = await supabase.storage.from('avatars').upload(path, file, { contentType: type });
        if (up.error) throw up.error;
        avatar_url = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
      }

      const { name, location, hobby, dob, contact } = form;
      const years = Math.min(100, Math.max(0, parseInt(form.years_experience, 10) || 0));

      const p = await supabase.from('profiles')
        .update({ name, location, hobby, avatar_url, years_experience: years })
        .eq('id', form.id);
      if (p.error) throw p.error;
      const d = await supabase.from('private_details').update({ dob, contact }).eq('id', form.id);
      if (d.error) throw d.error;
      navigation.goBack();
      
    } catch (e) {
      Alert.alert('Could not save', e.message);
      setBusy(false);
    }
  };

  if (!form) return <Text style={{ padding: 20 }}>Loading…</Text>;

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>

      <TouchableOpacity onPress={pick} style={{ alignItems: 'center', marginBottom: 16 }}>
        <Avatar uri={photo?.uri ?? form.avatar_url} name={form.name} size={110} />
        <Text style={{ color: 'darkorange', marginTop: 8 }}>Change photo</Text>
      </TouchableOpacity>

      {FIELDS.map(([key, label]) => (
        <TextInput key={key} style={s.input} placeholder={label} value={form[key]}
          keyboardType={key === 'years_experience' ? 'numeric' : 'default'}
          onChangeText={(t) => set(key, t)} />
      ))}

      <HobbyPicker value={form.hobby} onChange={(v) => set('hobby', v)} />

      <TouchableOpacity style={s.button} disabled={busy} onPress={save}>
        <Text style={s.buttonText}>{busy ? 'Saving…' : 'Save'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={{ padding: 16 }} onPress={() => supabase.auth.signOut()}>
        <Text style={{ textAlign: 'center', color: '#888' }}>Log out</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const s = StyleSheet.create({
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginBottom: 12 },
  button: { backgroundColor: 'darkorange', borderRadius: 10, padding: 14 },
  buttonText: { color: 'white', fontWeight: 'bold', textAlign: 'center' },
});
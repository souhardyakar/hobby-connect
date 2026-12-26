import * as React from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { supabase } from '../supabase';

import HobbyPicker from '../components/HobbyPicker';

const FIELDS = [
  ['name', 'Name'],
  ['location', 'Location'],
  ['dob', 'Date of birth'],
  ['contact', 'Contact number'],
  ['years_experience', 'Years of experience'],
  ['email', 'Email'],
  ['password', 'Password (6+ characters)'],
];

export default function CreateProfile() {
  const [form, setForm] = React.useState({ hobby: '' });
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const signUp = async () => {
    const { email = '', password = '', ...details } = form;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: details },
    });
    if (error) Alert.alert(error.message);
    else if (!data.session) Alert.alert('Check your email to confirm your account');
  };

  return (
    <ScrollView contentContainerStyle={s.screen}>
      {FIELDS.map(([key, label]) => (
        <TextInput key={key} style={s.input} placeholder={label}
          secureTextEntry={key === 'password'}
          autoCapitalize={key === 'email' || key === 'password' ? 'none' : 'words'}
          keyboardType={key === 'years_experience' ? 'numeric' : 'default'}
          onChangeText={(t) => set(key, t)} />
      ))}
      <HobbyPicker value={form.hobby} onChange={(v) => set('hobby', v)} />
      <TouchableOpacity style={s.button} onPress={signUp}>
        <Text style={s.buttonText}>Create profile</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { padding: 20 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginBottom: 12 },
  button: { backgroundColor: 'darkorange', borderRadius: 10, padding: 14 },
  buttonText: { color: 'white', fontWeight: 'bold', textAlign: 'center' },
});
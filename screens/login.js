import * as React from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { supabase } from '../supabase';

export default function Login({ navigation }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  const login = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) Alert.alert(error.message);
  };

  return (
    <View style={s.screen}>
      <TextInput style={s.input} placeholder="Email" autoCapitalize="none"
        keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={s.input} placeholder="Password" secureTextEntry
        value={password} onChangeText={setPassword} />
      <TouchableOpacity style={s.button} onPress={login}>
        <Text style={s.buttonText}>Log in</Text>
      </TouchableOpacity>
      <TouchableOpacity style={s.button} onPress={() => navigation.navigate('CreateProfile')}>
        <Text style={s.buttonText}>Sign up</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { padding: 20 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginBottom: 12 },
  button: { backgroundColor: 'darkorange', borderRadius: 10, padding: 14, marginTop: 8 },
  buttonText: { color: 'white', fontWeight: 'bold', textAlign: 'center' },
});
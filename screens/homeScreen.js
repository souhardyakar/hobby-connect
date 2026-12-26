import * as React from 'react';
import { View, Text, TextInput, FlatList, Button, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../supabase';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar'

export default function Home({ navigation }) {
  const [profile, setProfile] = React.useState(null);
  const [posts, setPosts] = React.useState([]);
  const [body, setBody] = React.useState('');
  const [media, setMedia] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  const load = async () => {
    const { data } = await supabase.auth.getSession();
    const id = data.session.user.id;
    const me = await supabase.from('profiles').select().eq('id', id).single();
    const mine = await supabase.from('posts').select('*, profiles(name, hobby, avatar_url)')
      .eq('user_id', id).order('created_at', { ascending: false });
    setProfile(me.data);
    setPosts(mine.data ?? []);
  };

  useFocusEffect(React.useCallback(() => { load(); }, []));

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) setMedia(result.assets[0]);
  };

  const upload = async () => {
    const type = media.mimeType ?? (media.type === 'video' ? 'video/mp4' : 'image/jpeg');
    const ext = type.split('/')[1];
    const path = `${profile.id}/${Date.now()}.${ext}`;
    const file = await (await fetch(media.uri)).arrayBuffer();
    const { error } = await supabase.storage.from('post-media')
      .upload(path, file, { contentType: type });
    if (error) throw error;
    return supabase.storage.from('post-media').getPublicUrl(path).data.publicUrl;
  };

  const post = async () => {
    if (!body.trim() && !media) return;
    setBusy(true);
    try {
      const url = media ? await upload() : null;
      const { error } = await supabase.from('posts').insert({
        body: body.trim(),
        media_url: url,
        media_type: media ? (media.type === 'video' ? 'video' : 'image') : null,
      });
      if (error) throw error;
      setBody('');
      setMedia(null);
      await load();
    } catch (e) {
      Alert.alert('Could not post', e.message);
    }
    setBusy(false);
  };

  const header = (
  <View style={{ marginBottom: 16 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Avatar uri={profile?.avatar_url} name={profile?.name} size={64} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{profile?.name}</Text>
        <Text>{profile?.hobby} · {profile?.location}</Text>
      </View>
      <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
        <Text style={{ color: 'darkorange', fontWeight: 'bold' }}>Edit</Text>
      </TouchableOpacity>
    </View>
    <TextInput
      style={{ backgroundColor: 'white', borderRadius: 10, padding: 12, marginVertical: 12, minHeight: 80 }}
      placeholder="Write a post" multiline value={body} onChangeText={setBody} />
    <Button title={media ? 'Change photo or video' : 'Add photo or video'}
      color="darkorange" onPress={pick} />
    <TouchableOpacity disabled={busy} onPress={post}
      style={{ backgroundColor: 'darkorange', borderRadius: 10, padding: 14, marginTop: 8 }}>
      <Text style={{ color: 'white', fontWeight: 'bold', textAlign: 'center' }}>
        {busy ? 'Posting…' : 'Post'}
      </Text>
    </TouchableOpacity>
  </View>
  );

  return (
    <FlatList
      contentContainerStyle={{ padding: 16 }}
      data={posts}
      keyExtractor={(p) => p.id}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text>No posts yet.</Text>}
      renderItem={({ item }) => <PostCard post={item} />}
    />
  );
}
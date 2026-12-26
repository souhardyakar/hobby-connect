import * as React from 'react';
import { View, Text, TextInput, FlatList, Button } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../supabase';
import PostCard from '../components/PostCard';

export default function Posts() {
  const [posts, setPosts] = React.useState([]);
  const [by, setBy] = React.useState('name');
  const [text, setText] = React.useState('');

  useFocusEffect(
    React.useCallback(() => {
      let current = true;
      const timer = setTimeout(async () => {
        let query = supabase.from('posts').select('*, profiles!inner(name, hobby, avatar_url)')
          .order('created_at', { ascending: false }).limit(50);
        if (text.trim()) query = query.ilike(`profiles.${by}`, `%${text.trim()}%`);
        const { data } = await query;
        if (current) setPosts(data ?? []);
      }, 300);
      return () => { current = false; clearTimeout(timer); };
    }, [by, text])
  );

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <TextInput
        style={{ backgroundColor: 'white', borderRadius: 10, padding: 12 }}
        placeholder={`Search by ${by}`} value={text} onChangeText={setText} />
      <Button color="darkorange"
        title={by === 'name' ? 'Search by hobby instead' : 'Search by name instead'}
        onPress={() => setBy(by === 'name' ? 'hobby' : 'name')} />
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        ListEmptyComponent={<Text>No posts found.</Text>}
        renderItem={({ item }) => <PostCard post={item} />}
      />
    </View>
  );
}
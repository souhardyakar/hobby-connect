import * as React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import PostVideo from './PostVideo';
import Avatar from './Avatar';

export default function PostCard({ post }) {
  return (
    <View style={s.card}>
      <Avatar uri={post.profiles.avatar_url} name={post.profiles.name} />
      <Text style={s.name}>{post.profiles.name}</Text>
      <Text style={s.meta}>
        {post.profiles.hobby} · {new Date(post.created_at).toLocaleDateString()}
      </Text>
      {!!post.body && <Text style={s.body}>{post.body}</Text>}
      {post.media_type === 'image' && <Image source={{ uri: post.media_url }} style={s.image} />}
      {post.media_type === 'video' && <PostVideo uri={post.media_url} />}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: 'white', borderRadius: 14, padding: 14, marginBottom: 12 },
  name: { fontWeight: 'bold', fontSize: 16 },
  meta: { color: '#777', fontSize: 12, marginBottom: 8 },
  body: { marginBottom: 8 },
  image: { width: '100%', aspectRatio: 4 / 3, borderRadius: 10 },
});
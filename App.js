import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { supabase } from './supabase';
import { Ionicons } from '@expo/vector-icons';

import EditProfile from './screens/editProfile';
import Login from './screens/login';
import CreateProfile from './screens/createProfile';
import Home from './screens/homeScreen';
import Posts from './screens/postsScreen';

const Stack = createNativeStackNavigator();

const Tab = createBottomTabNavigator();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: 'darkorange',
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={route.name === 'Home' ? 'home' : 'search'}
            color={color}
            size={size}
          />
        ),
      })}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Posts" component={Posts} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [session, setSession] = React.useState(undefined);

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {session ? (
          <>
            <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="EditProfile" component={EditProfile} 
              options={{ title: 'Edit profile',  headerBackTitle: 'Back' }} 
            />
            
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="CreateProfile" component={CreateProfile} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AskScreen from './src/screens/AskScreen';
import FiltersScreen from './src/screens/FiltersScreen';
import PlaceScreen from './src/screens/PlaceScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import SavedScreen from './src/screens/SavedScreen';
import SearchScreen from './src/screens/SearchScreen';
import WriteReviewScreen from './src/screens/WriteReviewScreen';
import { StayData } from './src/data/source';
import { AppProvider } from './src/state/AppState';
import { colors } from './src/ui/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const icon = (name: keyof typeof Ionicons.glyphMap) =>
  ({ color, size }: { color: any; size: number }) => <Ionicons name={name} color={color} size={size} />;

const Tabs = () => (
  <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.accent }}>
    <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarIcon: icon('search') }} />
    <Tab.Screen name="Ask AI" component={AskScreen} options={{ tabBarIcon: icon('sparkles-outline') }} />
    <Tab.Screen name="Saved" component={SavedScreen} options={{ tabBarIcon: icon('heart-outline') }} />
  </Tab.Navigator>
);

export default function App({ data }: { data?: StayData }) {
  return (
    <SafeAreaProvider>
      <AppProvider data={data}>
        <NavigationContainer documentTitle={{ formatter: () => 'StayLens' }}>
          <Stack.Navigator screenOptions={{ headerTintColor: colors.accent }}>
            <Stack.Screen name="Home" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Results' }} />
            <Stack.Screen name="Filters" component={FiltersScreen} options={{ title: 'Filters', presentation: 'modal' }} />
            <Stack.Screen name="Place" component={PlaceScreen} options={{ title: '' }} />
            <Stack.Screen name="WriteReview" component={WriteReviewScreen} options={{ title: 'Write a review' }} />
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="dark" />
      </AppProvider>
    </SafeAreaProvider>
  );
}

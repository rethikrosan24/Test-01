import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList, RootStackParamList } from './types';
import { BottomTabBar } from '../components';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { CheckInHubScreen } from '../screens/assessment/CheckInHubScreen';
import { WeeklyAssessmentScreen } from '../screens/assessment/WeeklyAssessmentScreen';
import { AssessmentResultScreen } from '../screens/assessment/AssessmentResultScreen';
import { RecommendationsScreen } from '../screens/assessment/RecommendationsScreen';
import { AnalyticsScreen } from '../screens/analytics/AnalyticsScreen';
import { AssessmentHistoryScreen } from '../screens/history/AssessmentHistoryScreen';
import { MonthlyReportScreen } from '../screens/reports/MonthlyReportScreen';
import { WellnessScreen } from '../screens/wellness/WellnessScreen';
import { MoodCheckInScreen } from '../screens/wellness/MoodCheckInScreen';
import { EnergyTrackerScreen } from '../screens/wellness/EnergyTrackerScreen';
import { BreathingExerciseScreen } from '../screens/wellness/BreathingExerciseScreen';
import { JournalScreen } from '../screens/wellness/JournalScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { ProfileSetupScreen } from '../screens/auth/ProfileSetupScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { EditProfileScreen } from '../screens/settings/EditProfileScreen';
import { ChangePasswordScreen } from '../screens/settings/ChangePasswordScreen';
import { NotificationSettingsScreen } from '../screens/settings/NotificationSettingsScreen';
import { useAuth } from '../context/AuthContext';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="HomeTab" component={DashboardScreen} />
      <Tab.Screen name="CheckInTab" component={CheckInHubScreen} />
      <Tab.Screen name="AnalyticsTab" component={AnalyticsScreen} />
      <Tab.Screen name="WellnessTab" component={WellnessScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function MainNavigator() {
  const { user } = useAuth();

  if (user && !user.profileCompleted) {
    return <ProfileSetupScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="WeeklyAssessment" component={WeeklyAssessmentScreen} />
      <Stack.Screen name="AssessmentResult" component={AssessmentResultScreen} />
      <Stack.Screen name="Recommendations" component={RecommendationsScreen} />
      <Stack.Screen name="AssessmentHistory" component={AssessmentHistoryScreen} />
      <Stack.Screen name="MonthlyReport" component={MonthlyReportScreen} />
      <Stack.Screen name="MoodCheckIn" component={MoodCheckInScreen} />
      <Stack.Screen name="EnergyTracker" component={EnergyTrackerScreen} />
      <Stack.Screen name="BreathingExercise" component={BreathingExerciseScreen} />
      <Stack.Screen name="Journal" component={JournalScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
    </Stack.Navigator>
  );
}

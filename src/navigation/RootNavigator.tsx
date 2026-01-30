import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { CalculatorScreen } from '../screens/CalculatorScreen';
import { RemindersScreen } from '../screens/RemindersScreen';
import { theme } from '../theme';
import { StatusBar } from 'react-native';

const Stack = createStackNavigator();

const AuthStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: theme.colors.background },
            cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS
        }}
    >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
);

const AppStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: theme.colors.background },
            cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS
        }}
    >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Calculator" component={CalculatorScreen} />
        <Stack.Screen name="Reminders" component={RemindersScreen} />
    </Stack.Navigator>
);

export const RootNavigator = () => {
    const { user } = useAuth();

    return (
        <NavigationContainer>
            <StatusBar barStyle="light-content" />
            {user ? <AppStack /> : <AuthStack />}
        </NavigationContainer>
    );
};

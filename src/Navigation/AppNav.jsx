import React, { useContext } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { AuthContext } from "../context/AuthContext";

import Login from "../screens/Login";
import Signup from "../screens/Signup";
import BottomTabs from "./BottomTabs";
import AddRoute from "../screens/AddRoute";
import RouteDetails from "../screens/RouteDetails";

const Stack = createNativeStackNavigator();

const AppNav = () => {
  const { isAuthenticated, loading } = useContext(AuthContext);

  // Show nothing until Firebase loads auth state
  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>

        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Signup" component={Signup} />
          </>
        ) : (
          <>
            {/* Bottom Tabs (Home, Profile, etc.) */}
            <Stack.Screen name="MainTabs" component={BottomTabs} />

            {/* AddRoute Screen */}
            <Stack.Screen 
              name="AddRoute" 
              component={AddRoute} 
              options={{ 
                headerShown: true,
                title: "Add Route"
              }} 
            />

            {/* Route Details */}
            <Stack.Screen 
              name="RouteDetails" 
              component={RouteDetails}
              options={{
                headerShown: true,
                title: "Route Details"
              }}
            />
          </>
        )}

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNav;
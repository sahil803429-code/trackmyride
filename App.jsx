import React, { useEffect } from "react";
import AppNav from "./src/Navigation/AppNav";
import { AuthProvider } from "./src/context/AuthContext";   // ✅ Correct path
import { getRoutes } from "./src/Services/firestore";        // ✅ Correct import

export default function App() {

  useEffect(() => {
    async function load() {
      const routes = await getRoutes();
      console.log("Fetched Routes:", routes);
      // In your Stack Navigator
<Stack.Screen 
  name="AddSchedule" 
  component={AddSchedule}
  options={{ headerShown: false }}
/>
    }
    load();
  }, []);

  return (
    <AuthProvider>
      <AppNav />
    </AuthProvider>
  );
}
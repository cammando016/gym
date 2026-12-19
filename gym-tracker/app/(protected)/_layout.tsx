import { Redirect, Stack } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";

export default function ProtectedLayout() {
    const { user, isLoading } = useAuth();
  
    if (isLoading) return null;
    if (!user) {
      return <Redirect href="/(auth)/login" />;
    }
  
    return (
      <Stack>
        <Stack.Screen name="(tabs)" options={{headerShown: false}} />
      </Stack>
    );
}
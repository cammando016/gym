import MyAccount from "@/components/MyAccount/MyAccount";
import { useAuth } from "@/contexts/AuthContext";
import AccountSettings from "@/forms/account/edit/AccountSettings";
import { useMyShowcase } from "@/hooks/account/useAccountData";
import { View, Text } from "react-native";

export default function Settings() {
    const { user } = useAuth();
    const { data: showcaseData, isLoading: showcaseLoading, error: showcaseError } = useMyShowcase();
    if (!user || !showcaseData) return <View><Text>You must be logged in to view this page</Text></View>
    if (showcaseLoading || showcaseError) return <View><Text>Loading User</Text></View>
    return <MyAccount user={user} showcase={showcaseData} />
}
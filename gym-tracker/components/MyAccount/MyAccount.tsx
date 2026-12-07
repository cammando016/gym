import { User } from "@/types/user";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

interface Props {
    user: User
}

export default function MyAccount (props : Props) {
    const router = useRouter();
    const user = props.user;
    console.log(user);
    return (
        <View>
            <Text>My Account</Text>
            <Pressable
                onPress={() => router.push('/(protected)/(tabs)/account/settings')}
            >
                <Text>Settings</Text>
            </Pressable>
            {/* Account overview */}
            <View>
                <Text>{`Name: ${user.name}`}</Text>
                <Text>{`Total Workouts: `}</Text>
                <Text>{`Time Trained: `}</Text>
                <Text>{`Current Streak: ${user.streak}`}</Text>
                <Text>{`Best Streak: ${user.bestStreak}`}</Text>
            </View>
            {/* Friends list */}
            <View>
                <Text>Friends</Text>
                <Pressable>
                    <Text>View All</Text>
                </Pressable>
                <Pressable>
                    <Text>Requests</Text>
                </Pressable>
            </View>
            {/* showcase of PRs, goals or badges */}
            <View>
                <Text>Showcase</Text>
                <Text>PR shelf</Text>
                <Text>badge shelf</Text>
            </View>
        </View>
    )
}
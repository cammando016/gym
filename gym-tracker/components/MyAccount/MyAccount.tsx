import { User, UserShowcase } from "@/types/user";
import { removeShowcaseEntry } from "@/utils/account";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import PrShowcase from '../UserHomepages/PrShowcase';
import Toast from 'react-native-toast-message';
import { QueryClient } from "@tanstack/react-query";

interface Props {
    user: User,
    showcase: UserShowcase,
}

const PR_SHELF : number[] = [0, 1, 2];
const removeShowcaseItem = async (showcaseType: string, slot: number, queryClient: QueryClient) => {
    try {
        await removeShowcaseEntry(showcaseType, slot);
        await queryClient.invalidateQueries({queryKey: ['prs']});
        await queryClient.invalidateQueries({queryKey: ['showcase']})
    } catch (error) {
        Toast.show({
            type: 'error',
            text1: 'There was an error',
            text2: 'Please try again',
            topOffset: 80
        });
    }
}

export default function MyAccount (props : Props) {
    const [editingShowcase, setEditingShowcase] = useState<boolean>(false);
    const toggleEditingShowcase = () => setEditingShowcase(!editingShowcase);
    const router = useRouter();
    const { user, showcase } = props;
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
                <View style={{display: 'flex', flexDirection: 'row'}}>
                    <Text>Showcase</Text>
                    { editingShowcase ? 
                        <Pressable onPress={toggleEditingShowcase}>
                            <Text>Cancel</Text>
                        </Pressable>
                        :
                        <Pressable onPress={toggleEditingShowcase}>
                            <Text>Edit</Text>
                        </Pressable>
                    }
                </View>
                <Text>PR shelf</Text>
                <View style={{display: 'flex', flexDirection: 'row'}}>
                {
                    PR_SHELF.map(i => <PrShowcase key={i} pr={showcase.prList[i]} editing={editingShowcase} clearShowcaseItem={removeShowcaseItem} prSlot={i} />)
                }
                </View>
                <Text>badge shelf</Text>
            </View>
        </View>
    )
}
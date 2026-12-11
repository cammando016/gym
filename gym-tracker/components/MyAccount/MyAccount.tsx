import { ShowcasePr, User, UserShowcase } from "@/types/user";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import PrShowcase from '../UserHomepages/PrShowcase';

interface Props {
    user: User,
    showcase: UserShowcase,
}

const PR_SHELF : number[] = [0, 1, 2];

export default function MyAccount (props : Props) {
    const [editingShowcase, setEditingShowcase] = useState<boolean>(false);
    const toggleEditingShowcase = () => setEditingShowcase(!editingShowcase);
    const [myShowcase, setMyShowcase] = useState<(ShowcasePr | undefined)[]>(props.showcase.prList);

    console.log(myShowcase);

    const clearShowcaseItem = (id : string) => {
        const newData = myShowcase.map(s => {
            if (!s) return;
            if (s.id !== id) return s;
            return undefined;
        });
        setMyShowcase(newData)
    }

    const router = useRouter();
    const user = props.user;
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
                        <View style={{display: 'flex', flexDirection: 'row'}}>
                            <Pressable onPress={toggleEditingShowcase}>
                                <Text>Cancel</Text>
                            </Pressable>
                            <Pressable>
                                <Text>Save</Text>
                            </Pressable>
                        </View>
                        :
                        <Pressable onPress={toggleEditingShowcase}>
                            <Text>Edit</Text>
                        </Pressable>
                    }
                </View>
                <Text>PR shelf</Text>
                <View style={{display: 'flex', flexDirection: 'row'}}>
                {
                    // myShowcase.filter(s => s.showcaseType === 'pr').map(s => <PrShowcase key={s.id} pr={s} editing={editingShowcase} clearShowcaseItem={clearShowcaseItem} />)
                    PR_SHELF.map(i => <PrShowcase key={i} pr={myShowcase[i]} editing={editingShowcase} clearShowcaseItem={clearShowcaseItem} prSlot={i} />)
                }
                </View>
                <Text>badge shelf</Text>
            </View>
        </View>
    )
}
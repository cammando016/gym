import { ShowcasePr, User, UserShowcase } from "@/types/user";
import { removeShowcaseEntry } from "@/utils/account";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import PrShowcase from '../UserHomepages/PrShowcase';
import Toast from 'react-native-toast-message';
import { QueryClient, useQueryClient } from "@tanstack/react-query";
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { useReorderShowcasePrs } from "@/hooks/account/useAccountData";

interface Props {
    user: User,
    showcase: UserShowcase,
}

const PR_SHELF : number[] = [0, 1, 2];
const MAX_PR_SLOTS : number = 3;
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

    const reorderPrs = useReorderShowcasePrs(user.username);

    const filledPrs = showcase.prList.filter((pr) : pr is ShowcasePr => !!pr);

    //reordable list
    const canDrag = editingShowcase && !reorderPrs.isPending;

    const handleDragEnd = async({ data } : { data: ShowcasePr[] }) => {
        const unchanged = data.every((pr, i) => pr.id === filledPrs[i]?.id);
        if (unchanged) return;
        reorderPrs.mutate(data.map(pr => pr.id));
    }

    const renderPr = ({ item, getIndex, drag, isActive } : RenderItemParams<ShowcasePr>) => {
        const index = getIndex() ?? 0;
        return (
            <ScaleDecorator>
                <Pressable
                    onLongPress={canDrag ? drag : undefined}
                    disabled={isActive}
                >
                    <PrShowcase 
                        pr={item}
                        editing={editingShowcase}
                        clearShowcaseItem={removeShowcaseItem}
                        prSlot={index}
                    />
                </Pressable>
            </ScaleDecorator>
        )
    }

    const addSlot = filledPrs.length < MAX_PR_SLOTS ? (
        <PrShowcase 
            pr={undefined}
            editing={editingShowcase}
            clearShowcaseItem={removeShowcaseEntry}
            prSlot={filledPrs.length}
        />
    ) : null;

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
                <DraggableFlatList 
                    horizontal
                    data={filledPrs}
                    keyExtractor={(pr) => pr.id}
                    renderItem={renderPr}
                    onDragEnd={handleDragEnd}
                    ListFooterComponent={addSlot}
                />
                <Text>badge shelf</Text>
            </View>
        </View>
    )
}
import { usePrList } from "@/hooks/account/useAccountData";
import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, View, Text, FlatList } from "react-native";
import { replaceShowcaseItem } from "@/utils/account";
import Toast from 'react-native-toast-message';
import { useQueryClient } from "@tanstack/react-query";
import { useRequiredUser } from "@/contexts/AuthContext";
import PageNavigators from "@/components/PageNavigators";

const handleReplaceItem = async (showcaseType: string, id: string, slot: number) => {
    const newShowcase = {
        id,
        slot,
    }
    const res = await replaceShowcaseItem(showcaseType, newShowcase);
    console.log(res);
    if (!res.ok) {
        Toast.show({
            type: 'error',
            text1: res.error,
            text2: 'Please try again',
            topOffset: 80
        });
        return;
    } else {
        Toast.show({
            type: 'success',
            text1: 'Showcase Updated',
            topOffset: 80
        });
    }
}

export default function SelectPr() {
    const router = useRouter();
    const { prSlot } = useLocalSearchParams<{ prSlot: string }>();
    const slot = Number(prSlot);

    const queryClient = useQueryClient();
    const user = useRequiredUser();

    const [page, setPage] = useState<number>(1);
    const [newId, setNewId] = useState<string | undefined>(undefined);
    const { data, isPending, isError, isPlaceholderData } = usePrList(page);

    const handleClickPage = (n : number) => setPage(n);

    if (isPending) return <View><Text>Loading...</Text></View>
    if (isError) return <View><Text>Unable to load PRs.</Text></View>
    if (data.prList.length === 0 && page === 1) return <View><Text>No PRs Found.</Text></View>
    return (
        <View>
            <FlatList
                data={data.prList}
                keyExtractor={(pr) => pr.id}
                renderItem={({ item }) => (
                    <Pressable
                        style={{
                            backgroundColor: item.id === newId ? 'green' : undefined
                        }}
                        onPress={() => setNewId(item.id)}
                    >
                        <Text>{item.exerciseName}</Text>
                        <Text>{item.weight}</Text>
                        <Text>{item.dateSet}</Text>
                    </Pressable>
                )}
            >
            </FlatList>
            <Pressable
                disabled={newId === undefined}
                onPress={() => {
                    handleReplaceItem('pr', newId!!, slot);
                    queryClient.invalidateQueries({ queryKey: ['showcase', user?.username] });
                    queryClient.invalidateQueries({ queryKey: ['prs', user?.username]})
                    router.back();
                }}
            >
                <Text>{`Update Showcase PR ${slot + 1}`}</Text>
            </Pressable>
            <PageNavigators totalPages={data.totalPages} currentPage={page} handleClick={handleClickPage} />
        </View>
    )
}
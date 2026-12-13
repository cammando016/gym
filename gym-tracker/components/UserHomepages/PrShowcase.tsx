import { ShowcasePr } from "@/types/user";
import { QueryClient, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { View, Text, Pressable } from "react-native";

interface Props {
    pr: ShowcasePr | undefined,
    editing: boolean,
    clearShowcaseItem: (showcaseType: string, slot: number, queryClient: QueryClient) => void,
    prSlot: number,
}

export default function PrShowcase (props : Props) {
    const { pr, editing, prSlot } = props;
    const router = useRouter();
    const queryClient = useQueryClient();
    return (
        <View>
            <View style={{display: 'flex', flexDirection: 'row'}}>
                <Text>?</Text>
                {(editing && pr) && <Pressable onPress={() => props.clearShowcaseItem('pr', prSlot, queryClient)}><Text>X</Text></Pressable>}
            </View>
            {pr ? 
                <View>
                    <Text>{pr.exerciseName}</Text>
                    <Text>{pr.weight}</Text>
                    <Text>{pr.dateSet.toString().slice(0, 10)}</Text>
                </View>
                :
                <View>
                    <Pressable
                        onPress={() => {
                            router.push({ pathname: '/(protected)/(tabs)/account/select-pr', params: { prSlot }})
                        }}
                    >
                        <Text>+</Text>
                    </Pressable>
                </View>
            }
        </View>
    )
}
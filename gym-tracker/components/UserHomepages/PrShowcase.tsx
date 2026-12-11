import { ShowcasePr } from "@/types/user";
import { useRouter } from "expo-router";
import { View, Text, Pressable } from "react-native";

interface Props {
    pr: ShowcasePr | undefined,
    editing: boolean,
    clearShowcaseItem: (id : string) => void,
    prSlot: number,
}

export default function PrShowcase (props : Props) {
    const { pr, editing, prSlot } = props;
    const router = useRouter();
    return (
        <View>
            <View style={{display: 'flex', flexDirection: 'row'}}>
                <Text>?</Text>
                {(editing && pr) && <Pressable onPress={() => props.clearShowcaseItem(pr.id)}><Text>X</Text></Pressable>}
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
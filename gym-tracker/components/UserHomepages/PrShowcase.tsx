import { PrList } from "@/types/user";
import { View, Text, Pressable } from "react-native";

interface Props {
    pr: PrList | undefined,
    editing: boolean,
    clearShowcaseItem: (id : string) => void,
}


export default function PrShowcase (props : Props) {
    const { pr, editing } = props;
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
                    <Pressable>
                        <Text>+</Text>
                    </Pressable>
                </View>
            }
        </View>
    )
}
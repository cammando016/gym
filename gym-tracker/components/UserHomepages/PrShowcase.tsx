import { PrList } from "@/types/user";
import { View, Text } from "react-native";

interface Props {
    pr: PrList,
    editing: boolean,
}

export default function PrShowcase (props : Props) {
    return (
        <View>
            <Text>{props.pr.exerciseName}</Text>
            <Text>{props.pr.weight}</Text>
            <Text>{props.pr.dateSet.toString().slice(0, 10)}</Text>
        </View>
    )
}
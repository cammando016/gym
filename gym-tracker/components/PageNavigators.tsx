import { Pressable, Text, View } from "react-native";

interface Props {
    totalPages: number,
    currentPage: number,
    handleClick: (n : number) => void,
}

export default function PageNavigators (props: Props) {
    const { totalPages, currentPage, handleClick } = props;
    let pages : number[];
    if (totalPages < 6) {
        pages = Array.from({ length : totalPages }, (_, i) => i + 1)
    } else {
        if (currentPage < 4) {
            pages = [1,2,3,4,totalPages]
        } else if (currentPage > totalPages - 3) {
            pages = [1, totalPages-3, totalPages-2, totalPages-1, totalPages]
        } else {
            pages = [1, currentPage - 1, currentPage, currentPage + 1, totalPages]
        }
    }
    return (
        <View style={{display: 'flex', flexDirection: 'row', justifyContent: 'space-around'}}>
            {
                pages.map(p => (
                    <Pressable
                        onPress={() => handleClick(p)}
                        key={p}
                    >
                        <Text style={{color: currentPage === p ? 'green' : undefined}}>{p}</Text>
                    </Pressable>
                ))
            }
        </View>
    )
}
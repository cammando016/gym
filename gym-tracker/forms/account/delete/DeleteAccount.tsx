import { useAuth } from "@/contexts/AuthContext";
import { deleteAccount } from "@/utils/account";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Checkbox, Modal, PaperProvider, Portal } from "react-native-paper";
import Toast from 'react-native-toast-message';

interface Props {
    visible: boolean,
    toggleVisible: () => void,
}

export default function DeleteAccount (props : Props) {
    const { logout } = useAuth();
    const [deleteDisabled, setDeleteDisabled] = useState<boolean>(true);

    const handleDelete = async () => {
        const res = await deleteAccount();

        if (res.error) {
            Toast.show({
                type: 'error',
                text1: res.error,
                text2: 'Please try again',
                topOffset: 80,
            });
            return;
        }

        Toast.show({
            type: 'success',
            text1: 'Account Deleted',
            topOffset: 80
        });
        logout();
    }

    return (
        <PaperProvider>
            <Portal>
                <Modal visible={props.visible} onDismiss={props.toggleVisible}>
                    <Text>Confirm Account Deletion</Text>
                    <Text>Are you sure you want to delete your account? This action is irreversible and will erase all account history.</Text>
                    
                    <Checkbox 
                        status={deleteDisabled ? 'unchecked' : 'checked'}
                        onPress={() => setDeleteDisabled(!deleteDisabled)}
                    />
                    <Text>I understand deleting my account is irreversible and wish to proceed.</Text>

                    <View>
                        <Pressable onPress={props.toggleVisible}>
                            <Text>Cancel</Text>
                        </Pressable>
                        <Pressable disabled={deleteDisabled} onPress={handleDelete}>
                            <Text style={{color: deleteDisabled ? 'red' : 'green'}}>Delete Account</Text>
                        </Pressable>
                    </View>

                </Modal>
            </Portal>
        </PaperProvider>
    )
}
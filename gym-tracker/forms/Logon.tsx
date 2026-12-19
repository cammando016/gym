import { LogonFormValues } from "@/types/user";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from 'react-native';
import { logon } from "@/utils/account";
import { useAuth } from "@/contexts/AuthContext";

export default function LogonForm() {
    const [form, setForm] = useState<LogonFormValues>({
        username: '',
        password: ''
    });
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const { login } = useAuth();

    const handleSubmit = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {    
            const res = await logon(form);
            if (res.status === 200) await login(res.token, res.user);
            else alert (`Logon Error: ${res.message}`);
        } catch (error) {
            alert('Could not reach the server. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <View>
            <Text>Username</Text>
            <TextInput
                placeholder='Enter your username'
                autoCapitalize='none'
                autoCorrect={false}
                value={form.username}
                onChangeText={(s: string) => setForm({...form, username: s})}
            />
            <Text>Password:</Text>
            <TextInput 
                placeholder='Enter your password'
                autoCapitalize='none'
                autoCorrect={false}
                value={form.password}
                onChangeText={(s: string) => setForm({...form, password: s})}
            />
            <View>
                <Pressable>
                    <Text>Cancel</Text>
                </Pressable>
                <Pressable onPress={handleSubmit} disabled={isSubmitting}>
                    <Text>{isSubmitting ? 'Logging in...' : 'Logon'}</Text>
                </Pressable>
            </View>
        </View>
    )
}
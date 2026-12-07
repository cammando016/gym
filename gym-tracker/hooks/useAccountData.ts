import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { fetchMyShowcase } from "@/utils/account";

export function useMyShowcase() {
    const { user } = useAuth();

    return useQuery({
        queryKey: ['showcase', user?.username],
        queryFn: () => fetchMyShowcase(),
        enabled: !!user,
        staleTime: Infinity
    })
}
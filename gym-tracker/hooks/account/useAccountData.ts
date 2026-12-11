import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { fetchMyShowcase, fetchPrList } from "@/utils/account";
import { ShowcasePr } from "@/types/user";

export interface PaginatedPrs {
    prList: ShowcasePr[],
    total: number,
    totalPages: number,
}

export function useMyShowcase() {
    const { user } = useAuth();

    return useQuery({
        queryKey: ['showcase', user?.username],
        queryFn: () => fetchMyShowcase(),
        enabled: !!user,
        staleTime: Infinity
    })
}

const PAGE_SIZE = 10;
export function usePrList(page: number, pageSize: number = PAGE_SIZE) {
    const { user } = useAuth();
    return useQuery({
        queryKey: ['prs', user?.username, { page, pageSize }],
        queryFn: () => fetchPrList(page, pageSize),
        placeholderData: keepPreviousData,
        enabled: !!user,
    })
}
import { useQuery, keepPreviousData, useQueryClient, useMutation } from "@tanstack/react-query";
import { useAuth, useRequiredUser } from "@/contexts/AuthContext";
import { fetchMyShowcase, fetchPrList, reorderShowcaseItems } from "@/utils/account";
import { ShowcasePr, UserShowcase } from "@/types/user";
import Toast from 'react-native-toast-message';

export interface PaginatedPrs {
    prList: ShowcasePr[],
    total: number,
    totalPages: number,
}

export function useMyShowcase() {
    const user = useRequiredUser();

    return useQuery({
        queryKey: ['showcase', user?.username],
        queryFn: () => fetchMyShowcase(),
        enabled: !!user,
        staleTime: Infinity
    })
}
export const showcaseKey = (username: string) => ['showcase', username] as const;

const PAGE_SIZE = 10;
export function usePrList(page: number, pageSize: number = PAGE_SIZE) {
    const user = useRequiredUser();
    return useQuery({
        queryKey: ['prs', user?.username, { page, pageSize }],
        queryFn: () => fetchPrList(page, pageSize),
        placeholderData: keepPreviousData,
        enabled: !!user,
    })
}

export function useReorderShowcasePrs(username: string) {
    const queryClient = useQueryClient();
    const key = showcaseKey(username);

    return useMutation({
        mutationFn: (ids: string[]) => reorderShowcaseItems('pr', ids),

        onMutate: async (ids) => {
            await queryClient.cancelQueries({ queryKey: key });
            const previous = queryClient.getQueryData<UserShowcase>(key);
            if (previous) {
                const byId = new Map(
                    previous.prList.filter((pr): pr is ShowcasePr => !!pr).map(pr => [pr.id, pr])
                );
                const reordered = ids.map(id => byId.get(id)).filter((pr) : pr is ShowcasePr => !!pr);

                queryClient.setQueryData<UserShowcase>(key, {
                    ...previous,
                    prList: reordered
                });
            }
            return { previous }
        },

        onError: (error, _ids, context) => {
            if (context?.previous) queryClient.setQueryData(key, context.previous);
            Toast.show({
                type: 'error',
                text1: error.message,
                text2: 'Please try again',
                topOffset: 80
            })
        },

        onSettled: () => queryClient.invalidateQueries({ queryKey: key })
    })
}
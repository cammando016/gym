import { PaginatedPrs } from "@/hooks/account/useAccountData";
import { SignupPayload, LogonFormValues, EditAccountPayload, User, ResetPasswordPayload, UserShowcase } from "@/types/user"
import AsyncStorage from "@react-native-async-storage/async-storage";

export class ApiError extends Error {
    status?: number;
    constructor(message: string, status?: number) {
        super(message);
        Object.setPrototypeOf(this, ApiError.prototype);
        this.name = 'ApiError';
        this.status = status;
    }
}

// <----- ACCOUNT STATE CHANGES ------->

export const signup = async (details: SignupPayload) => {
    const res = await fetch(`http://localhost:3000/api/signup`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(details),
    });
    return await res.json();
};

export const updateAccountSettings = async (details : EditAccountPayload) => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/users/edit`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(details)
    });

    if (res.ok) return {ok: true as const}

    const body = await res.json().catch(() => null);
    return {
        ok: false as const,
        status: res.status,
        error: body?.error ?? 'Failed to update account'
    }
}

export const deleteAccount = async () => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/users/delete`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}` 
        }
    });

    return await res.json();
}

// <------- ACCOUNT AUTH FUNCTIONS --------->

export const logon = async (details: LogonFormValues) => {
    const res = await fetch(`http://localhost:3000/api/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(details),
    })
    const response = await res.json();

    if (res.ok && response.token) await AsyncStorage.setItem('token', response.token);

    return {
        status: res.status,
        ...response
    }
};

export const changePassword = async (oldPassword: string, newPassword: string) => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/auth/change-password`, {
        method: 'POST',
        headers: {
            'Content-Type' : 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({oldPassword, newPassword}),
    });

    if (res.ok) return { ok: true as const };

    const body = await res.json().catch(() => null);
    return {
        ok: false as const,
        status: res.status,
        error: body?.error ?? 'Failed to change password'
    }
}

export const changeRecovery = async (password: string, recQuestion: string, recAnswer: string) => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/auth/change-recovery`, {
        method: 'POST',
        headers: {
            'Content-Type' : 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({password, recQuestion, recAnswer})
    });

    if (res.ok) return { ok: true as const }

    const body = await res.json().catch(() => null);
    return {
        ok: false as const,
        status: res.status,
        error: body?.error ?? 'Failed to update recovery question'
    }
}

export const fetchUsernameRecoveryQuestion = async (username: string) => {
    const res = await fetch(`http://localhost:3000/api/auth/${username}/recovery-question`);
    if (!res.ok) throw new Error('Failed to load recovery question');
    return res.json();
}

export const resetPassword = async (payload : ResetPasswordPayload) => {
    const res = await fetch(`http://localhost:3000/api/auth/reset-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    const response = await res.json();

    console.log(response);

    if (!res.ok) return response.error;
    return response;
}

// <------ FETCH ACCOUNT DATA -------->

export const fetchCurrentUser = async () : Promise<User> => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/users/me`, {
        headers: {Authorization: `Bearer ${token}`},
    });
    if (!res.ok) throw new Error('Failed to load user');
    return res.json();
}

export const fetchMyShowcase = async () : Promise<UserShowcase> => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/users/me/showcase`, {
        headers: {
            Authorization: `Bearer ${token}`
        },
    });
    if (!res.ok) throw new Error('Failed to load showcase');
    return res.json();
}

export const fetchPrList = async (page: number, pageSize: number) : Promise<PaginatedPrs> => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/users/me/prs?page=${page}&pageSize=${pageSize}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) throw new Error('Failed to fetch PRs');
    return await res.json();
}

export const getSplits = async (username : string) => {
    if (!username) throw new Error('Username not found');
    const res = await fetch(`http://localhost:3000/api/users/${encodeURIComponent(username)}/splits`);
    return res.json();
}

// <----- UPDATE ACCOUNT DATA ----->
export const replaceShowcaseItem = async (showcaseType: string, payload: any) => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/users/me/update-showcase/${showcaseType}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        method: 'PATCH',
        body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to update showcase');
    return await res.json();
}

export const reorderShowcaseItems = async (showcaseType: string, ids: string[]): Promise<void> => {
    const token = await AsyncStorage.getItem('token');
    let res: Response;
    try {
        res = await fetch(`http://localhost:3000/api/users/me/update-showcase/reorder/${showcaseType}`,{
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            method: 'PATCH',
            body: JSON.stringify({ ids })
        });
    } catch {
        throw new ApiError('Network error. Check your connection.');
    }

    if (!res.ok) {
        let message = 'There was an error';
        try {
            const body = await res.json();
            if (typeof body?.error === 'string') message = body.error;
        } catch { }

        throw new ApiError(message, res.status);
    }
}

export const removeShowcaseEntry = async (showcaseType: string, slot: number) => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`http://localhost:3000/api/users/me/clear-showcase-entry/${showcaseType}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        method: 'PATCH',
        body: JSON.stringify({slot: slot})
    });
    if (!res.ok) throw new Error('Failed to clear showcase entry');
    return await res.json();
}
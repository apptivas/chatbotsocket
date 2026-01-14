interface User {
    id: string;
    username: string;
    avatar?: string;
    isOnline: boolean;
    lastSeen: Date;
    joinedAt: Date;
}

export type { User };

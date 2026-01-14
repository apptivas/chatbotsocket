import { Message } from "./message.types";
import { User } from "./user.types";

interface ChatRoom {
	id: string;
	name: string;
	description?: string;
	participants: User[];
	messages: Message[];
	createdAt: Date;
	isPrivate: boolean;
	maxParticipants: number;
}

export type { ChatRoom };

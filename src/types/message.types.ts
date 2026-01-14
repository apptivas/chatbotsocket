interface Message {
	id: string;
	content: string;
	authorId: string;
	roomId: string;
	timestamp: Date;
	messageType: MessageType;
	metadata?: MessageMetadata;
}

enum MessageType {
	TEXT = "text",
	IMAGE = "image",
	FILE = "file",
	SYSTEM = "system",
	EMOJI_REACTION = "emoji_reaction",
}

interface MessageMetadata {
	fileName?: string;
	fileSize?: number;
	imageUrl?: string;
	replyToMessageId?: string;
	mentions?: string[];
}

export type { Message };

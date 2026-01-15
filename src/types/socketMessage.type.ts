interface WebSocketMessage {
	type: WebSocketMessageType;
	payload: unknown;
	messageId: string;
	timestamp: Date;
}

enum WebSocketMessageType {
	USER_JOIN = "user_join",
	USER_LEAVE = "user_leave",
	MESSAGE_SEND = "message_send",
	MESSAGE_RECEIVE = "message_receive",
	ROOM_JOIN = "room_join",
	ROOM_LEAVE = "room_leave",
	USER_TYPING = "user_typing",
	USER_STOP_TYPING = "user_stop_typing",
	CONECTION_ACK = "conection_ack",
	ERROR = "error",
}

export { WebSocketMessage, WebSocketMessageType };

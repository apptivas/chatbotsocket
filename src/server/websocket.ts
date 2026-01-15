import WebSocket from "ws";
import { v4 as uuidv4 } from "uuid";
import { IncomingMessage } from "node:http";
import { ChatRoom } from "../types/chatroom.types";
import { User } from "../types/user.types";
import {
	WebSocketMessage,
	WebSocketMessageType,
} from "../types/socketMessage.type";
import { timeStamp } from "node:console";

interface ExtendedWebSocket extends WebSocket {
	userId?: string;
	username?: string;
	currentRoom?: string;
	isAlive?: boolean;
}

class ChatServer {
	private wss: WebSocket.Server;
	private clients: Map<string, ExtendedWebSocket>;
	private rooms: Map<string, ChatRoom>;
	private users: Map<string, User>;

	constructor(port: number) {
		this.wss = new WebSocket.Server({ port });
		this.clients = new Map();
		this.rooms = new Map();
		this.users = new Map();

		this.initializeServer();
		//this.setupHeartbeat();
	}

	private initializeServer(): void {
		console.log("Initializing WebSocket TypeScript server...");
		this.wss.on(
			"connection",
			(ws: ExtendedWebSocket, request: IncomingMessage) => {
				this.handleNewConnection(ws, request);
			},
		);
		this.wss.on("error", (error: Error) => {
			console.error("WebSocket error:", error);
		});
		console.log(
			`WebSocket server initialized successfully ${this.wss.options.port}`,
		);
	}
	private handleNewConnection(
		ws: ExtendedWebSocket,
		request: IncomingMessage,
	): void {
		const userId = uuidv4();
		ws.userId = userId;
		ws.isAlive = true;

		this.clients.set(userId, ws);

		this.sendToClient(ws, {
			type: WebSocketMessageType.CONECTION_ACK,
			payload: {
				userId,
				message: "Connected successfully",
			},
			messageId: uuidv4(),
			timeStamp: new Date(),
		});

		ws.on("message", (data: WebSocket.Data) => {
			this.handleMessage(ws, data);
		});

		ws.on("close", () => {
			this.handleDisconnection(ws);
		});

		ws.on("pong", () => {
			ws.isAlive = true;
		});

		console.log(`New client connected: ${userId}`);
	}

	private handleMessage(ws: ExtendedWebSocket, data: WebSocket.Data): void {
		try {
			const rawMessage = data.toString();
			const parsedMessage = this.parseMessage(rawMessage);
			if (!this.validateMessage(parsedMessage)) {
				this.sendError(ws, "Invalid message format");
				return;
			}

			switch (parsedMessage.type) {
				case WebSocketMessageType.USER_JOIN:
					this.handleUserJoin(ws, parsedMessage.payload);
					break;
				case WebSocketMessageType.MESSAGE_SEND:
					this.handleMessageSend(ws, parsedMessage.payload);
					break;
				case WebSocketMessageType.ROOM_JOIN:
					this.handleMessageRoomJoin(ws, parsedMessage.payload);
					break;
				case WebSocketMessageType.USER_TYPING:
					this.handleUserTyping(ws, parsedMessage.payload);
					break;
				default:
					this.sendError(ws, `Unknown message type :${parsedMessage.type}`);
			}
		} catch (error) {
			console.error("Message handling error:", error);
			this.sendError(ws, "Failed to process message");
		}
	}

	private parseMessage(rawMessage: string): WebSocketMessage {
		const parsed = JSON.parse(rawMessage);
		// Type assertion with runtime validation
		const message: WebSocketMessage = {
			type: parsed.type,
			payload: parsed.payload,
			messageId: parsed.messageId || uuidv4(),
			timestamp: parsed.timestamp ? new Date(parsed.timestamp) : new Date(),
		};
		return message;
	}

	private validateMessage(message: any): message is WebSocketMessage {
		return (
			message &&
			typeof message.type === "string" &&
			Object.values(WebSocketMessageType).includes(
				message.type as WebSocketMessageType,
			) &&
			message.payload !== undefined &&
			typeof message.messageId === "string"
		);
	}

	private handleUserJoin(ws: ExtendedWebSocket, payload: any): void {
		const { username, avatar } = payload;
		if (!username || typeof username !== "string") {
			this.sendError(ws, "Valid username required");
			return;
		}
		const user: User = {
			id: ws.userId!,
			username: username.trim(),
			avatar: avatar || undefined,
			isOnline: true,
			lastSeen: new Date(),
			joinedAt: new Date(),
		};
		// Store user data
		this.users.set(user.id, user);
		ws.username = user.username;
		// Broadcast user join to all clients
		this.broadcastToAll(
			{
				type: WebSocketMessageType.USER_JOIN,
				payload: { user },
				messageId: uuidv4(),
				timestamp: new Date(),
			},
			ws.userId,
		);
		console.log(` User joined: ${user.username} (${user.id})`);
	}
}

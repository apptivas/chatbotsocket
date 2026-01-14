import { createServer } from "node:http";
import express from "express";
import { Server } from "ws";
import config from "./config/env";

const app = express();
const server = createServer(app);
const wss = new Server({ server });

const PORT = config.PORT;

// biome-ignore lint/correctness/noUnusedFunctionParameters: <test>
app.get("/", (req, res) => {
	res.send("WebSocket server is running");
});

wss.on("connection", (ws) => {
	console.log("New WebSocket connection established");

	ws.on("message", (message) => {
		console.log("Received:", message.toString());
		ws.send(`Echo: ${message}`);
	});

	ws.on("close", () => {
		console.log("WebSocket connection closed");
	});
});

server.listen(PORT, () => {
	console.log(`Server is listening on port ${PORT}`);
});

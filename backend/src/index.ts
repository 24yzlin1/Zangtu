import express from "express";
import cors from "cors";
import { guideRouter, libraryRouter } from "./scopes/library.js";
import { agentRouter } from "./scopes/agent.js";
import { authorizeRouter } from "./scopes/authorize.js";

export const app = express();
app.use(express.json({ limit: "8mb" }));
app.use(cors());

app.use("/", agentRouter);
app.use("/library", libraryRouter);
app.use("/guide", guideRouter);
app.use("/authorize", authorizeRouter);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});

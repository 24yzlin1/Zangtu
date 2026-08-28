import { Router, type Handler } from "express";
import { buildResponseJson } from "./utility.js";
import {
  createUser,
  findUserById,
  findUserByUsername,
  signToken,
  updateLastLogin,
  updateProfile,
  verifyToken,
  verifyUser,
} from "@/lib/authorize.js";

declare global {
  namespace Express {
    interface Request {
      userByToken?: { id: string; username: string; token: string };
    }
  }
}

export const authenticate: Handler = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.json(
      buildResponseJson(
        {},
        { code: 401, message: "Authentication Token Missing" },
      ),
    );
  }

  const token = header.split(" ")[1] || "";
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.json(
      buildResponseJson({}, { code: 401, message: "Invalid Or Expired Token" }),
    );
  }

  req.userByToken = decoded;
  req.userByToken!.token = token;
  next();
};

export const authorizeRouter = Router();

authorizeRouter.post("/register", async (req, res) => {
  const { username, password, profile } = req.body;
  if (!username || !password) {
    return res.json(
      buildResponseJson(
        {},
        { code: 400, message: "Username And Password Are Required" },
      ),
    );
  }

  const user = await createUser(username, password);
  if (!user) {
    return res.json(
      buildResponseJson({}, { code: 400, message: "Username Already Exists" }),
    );
  }

  await updateProfile(user, profile);
  const token = signToken({ id: user.id, username: user.username });
  res.json(buildResponseJson({ token, user }));
});

authorizeRouter.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.json(
      buildResponseJson(
        {},
        { code: 400, message: "Username And Password Are Required" },
      ),
    );
  }

  const user = findUserByUsername(username);
  if (!user || !verifyUser(user, password)) {
    return res.json(
      buildResponseJson(
        {},
        { code: 400, message: "Invalid Username or Password" },
      ),
    );
  }

  await updateLastLogin(user.id);
  const token = signToken({ id: user.id, username: user.username });
  res.json(buildResponseJson({ token, user }));
});

authorizeRouter.get("/profile", authenticate, (req, res) => {
  const { id, token } = req.userByToken!;
  const user = findUserById(id);
  if (!user) {
    return res.json(
      buildResponseJson({}, { code: 404, message: "User Not Found" }),
    );
  }

  res.json(buildResponseJson({ token, user }));
});

authorizeRouter.put("/profile", authenticate, async (req, res) => {
  const { id, token } = req.userByToken!;
  const user = findUserById(id);
  if (!user) {
    return res.json(
      buildResponseJson({}, { code: 404, message: "User Not Found" }),
    );
  }

  await updateProfile(user, req.body);
  res.json(buildResponseJson({ token, user }));
});

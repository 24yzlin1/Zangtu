import { createHash, randomUUID } from "crypto";
import { Router, type Handler } from "express";
import jwt from "jsonwebtoken";
import { buildResponseJson } from "./utility.js";
import { type User, PROFILE_KEYS, userDb } from "../database.js";
import sharp from "sharp";

const JWT_SECRET = "your-secret-key" as const;
const JWT_EXPIRES_IN = "7d" as const;

declare global {
  namespace Express {
    interface Request {
      userByToken?: { id: string; username: string; token: string };
    }
  }
}

async function normalizeImage(base64: string): Promise<string> {
  const matches = base64.match(/^data:image\/([a-zA-Z]+);base64,(.+)$/);
  if (!matches) {
    return "";
  }

  const imageBuffer = Buffer.from(matches[2]!, "base64");

  const processedBuffer = await sharp(imageBuffer)
    .resize(2048, 2048, {
      fit: "cover",
      position: "centre",
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .webp({ quality: 100 })
    .toBuffer();

  return "data:image/webp;base64," + processedBuffer.toString("base64");
}

async function createUser(
  username: string,
  password: string,
): Promise<User | null> {
  if (userDb.findOne((x) => x.username === username)) {
    return null;
  }

  const newUser = {
    id: randomUUID(),
    username,
    password: createHash("sha256").update(password, "utf-8").digest("hex"),
    metadata: {
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    },
    profile: {},
  };
  userDb.insert(newUser);

  return newUser;
}

function findUserById(id: string): User | undefined {
  return userDb.findById(id);
}

function findUserByUsername(username: string): User | undefined {
  return userDb.findOne((x) => x.username === username);
}

function verifyUser(user: User, password: string): boolean {
  return (
    user.password ===
    createHash("sha256").update(password, "utf-8").digest("hex")
  );
}

async function updateProfile(
  user: User,
  profile: Partial<Pick<User["profile"], (typeof PROFILE_KEYS)[number]>>,
): Promise<void> {
  if (profile.avatar) {
    profile.avatar = await normalizeImage(profile.avatar);
  }

  userDb.update(user.id, {
    profile: {
      ...user.profile,
      ...Object.fromEntries(
        Object.entries(profile).filter(([k]) =>
          PROFILE_KEYS.includes(k as (typeof PROFILE_KEYS)[number]),
        ),
      ),
    },
  });
}

async function updateLastLogin(userId: string): Promise<void> {
  const user = findUserById(userId);
  if (user) {
    userDb.update(userId, {
      metadata: {
        ...user.metadata,
        lastLoginAt: new Date().toISOString(),
      },
    });
  }
}

function signToken(payload: any): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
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

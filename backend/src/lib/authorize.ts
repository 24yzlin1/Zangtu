import { createHash, randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import { type User, PROFILE_KEYS, userDb } from "@/database.js";
import sharp from "sharp";

const JWT_SECRET = "your-secret-key" as const;
const JWT_EXPIRES_IN = "7d" as const;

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

export async function createUser(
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

export function findUserById(id: string): User | undefined {
  return userDb.findById(id);
}

export function findUserByUsername(username: string): User | undefined {
  return userDb.findOne((x) => x.username === username);
}

export function verifyUser(user: User, password: string): boolean {
  return (
    user.password ===
    createHash("sha256").update(password, "utf-8").digest("hex")
  );
}

export async function updateProfile(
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

export async function updateLastLogin(userId: string): Promise<void> {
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

export function signToken(payload: any): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

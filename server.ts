import express, { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createServer as createViteServer } from "vite";
import {
  saveDocument,
  deleteDocument,
  fetchCollection,
  fetchDocument,
} from "../src/lib/firestoreServer";
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: "ADMIN" | "USER";
        name: string;
      };
    }
  }
}

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "ink-and-pages-secret-key-2026";
const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "ink-pages-data")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Database Schema Types
interface DBData {
  users: any[];
  authors: any[];
  poems: any[];
  stories: any[];
  books: any[];
  products: any[];
  orders: any[];
  comments: any[];
  likes: { userId: string; poemId: string; createdAt: string }[];
  saves: { userId: string; poemId: string; createdAt: string }[];
  categories: any[];
  tags: any[];
  settings: any;
}

// Initial Default Seed Data (used only if Firestore is completely empty on first run)
const defaultSeedData: DBData = {
  users: [
    {
      id: "usr_admin_anethologist",
      name: "Ink & Pages Admin",
      email: "anethologist@gmail.com",
      passwordHash: bcrypt.hashSync("Akshita@83189", 10),
      role: "ADMIN",
      createdAt: new Date().toISOString(),
    },
  ],
  authors: [
    {
      id: "auth_rajneesh_1",
      fullName: "Rajneesh Chaturvedi",
      penName: "Rajneesh_Unwritten",
      username: "rajneesh_unwritten",
      profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
      tagline: "Poet | Writer | Dreamer",
      shortBio: "Rajneesh Chaturvedi, writing as Rajneesh_Unwritten, is a poet and writer who turns quiet thoughts, emotions and everyday moments into words and stories.",
      fullBio: `Rajneesh Chaturvedi is a poet and writer behind Rajneesh_Unwritten, a creative space built around poetry, stories and the emotions hidden between words.

His writing is inspired by thoughts, memories, relationships, silence and the small moments that often remain unspoken. Through poetry and storytelling, he tries to transform those feelings into words that readers can connect with in their own way.

Rajneesh believes that writing is more than putting words on a page—it is a way of giving emotions a voice and creating a space where readers can pause, reflect and feel understood.

Poet. Writer. Dreamer.
Turning thoughts into words and stories.`,
      location: "India",
      website: "https://inkandpages.com/authors/rajneesh_unwritten",
      instagram: "",
      facebook: "",
      twitter: "",
      email: "anethologist@gmail.com",
      isFeatured: true,
      status: "active",
      displayOrder: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  poems: [],
  stories: [],
  books: [],
  products: [],
  orders: [],
  comments: [],
  likes: [],
  saves: [],
  categories: [
    { id: "cat_1", name: "Poetry", slug: "poetry", description: "Poetry and verses" },
    { id: "cat_2", name: "Short Stories", slug: "short-stories", description: "Literary fiction and tales" },
    { id: "cat_3", name: "Books", slug: "books", description: "Published anthologies and novels" },
    { id: "cat_4", name: "Merchandise", slug: "merchandise", description: "Ink & Pages products and gifts" },
  ],
  tags: [
    { id: "tag_1", name: "poetry", slug: "poetry" },
    { id: "tag_2", name: "unwritten", slug: "unwritten" },
    { id: "tag_3", name: "fiction", slug: "fiction" },
  ],
  settings: {
    siteName: "INK & PAGES",
    tagline: "Where words find a page.",
    upiId: "thepanditsamir45@oksbi",
    logoUrl: "",
    faviconUrl: "",
    instagram: "",
    youtube: "",
    facebook: "",
    twitter: "",
    linkedin: "",
    otherLink: "",
    contactEmail: "anethologist@gmail.com",
    footerText: "© INK & PAGES. All rights reserved.",
    aboutTitle: "About Ink & Pages",
    aboutContent: "Ink & Pages is a home for poetry, stories, books and literary art.",
  },
};

// Initial local DB loading
function loadLocalDB(): DBData {
  let loaded: DBData = defaultSeedData;
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      loaded = JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error reading local database file:", err);
  }

  if (!loaded.products) loaded.products = [];
  if (!loaded.orders) loaded.orders = [];
  if (!loaded.poems) loaded.poems = [];
  if (!loaded.stories) loaded.stories = [];
  if (!loaded.books) loaded.books = [];
  if (!loaded.comments) loaded.comments = [];
  if (!loaded.likes) loaded.likes = [];
  if (!loaded.saves) loaded.saves = [];
  if (!loaded.categories) loaded.categories = defaultSeedData.categories;
  if (!loaded.tags) loaded.tags = defaultSeedData.tags;
  if (!loaded.settings) {
    loaded.settings = { ...defaultSeedData.settings };
  } else {
    const existingLogo = loaded.settings.logoUrl || "";
    const existingFavicon = loaded.settings.faviconUrl || "";
    loaded.settings = { ...defaultSeedData.settings, ...loaded.settings };
    if (existingLogo) loaded.settings.logoUrl = existingLogo;
    if (existingFavicon) loaded.settings.faviconUrl = existingFavicon;
  }
  if (!loaded.settings.upiId) loaded.settings.upiId = "thepanditsamir45@oksbi";

  // Guarantee real admin account
  const adminEmail = "anethologist@gmail.com";
  const adminPassHash = bcrypt.hashSync("Akshita@83189", 10);
  let adminUser = loaded.users.find((u: any) => u.email.toLowerCase() === adminEmail);
  if (!adminUser) {
    adminUser = {
      id: "usr_admin_anethologist",
      name: "Ink & Pages Admin",
      email: adminEmail,
      passwordHash: adminPassHash,
      role: "ADMIN",
      createdAt: new Date().toISOString(),
    };
    loaded.users.push(adminUser);
  } else {
    adminUser.role = "ADMIN";
    adminUser.passwordHash = adminPassHash;
  }

  return loaded;
}

function saveDB(data: DBData) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving local cache database file:", err);
  }
}

// In-Memory state
let db: DBData = loadLocalDB();

// Uploads in-memory / persistent buffer cache
const imageCache = new Map<string, { buffer: Buffer; mime: string }>();

// Sync with Cloud Firestore Database (Single Source of Truth)
async function syncFirestoreData() {
  console.log("Connecting to Cloud Firestore database for permanent synchronization...");
  try {
    const [
      fbStories,
      fbBooks,
      fbProducts,
      fbAuthors,
      fbPoems,
      fbOrders,
      fbUsers,
      fbSettings,
      fbCategories,
      fbTags,
      fbUploads,
    ] = await Promise.all([
      fetchCollection("stories"),
      fetchCollection("books"),
      fetchCollection("products"),
      fetchCollection("authors"),
      fetchCollection("poems"),
      fetchCollection("orders"),
      fetchCollection("users"),
      fetchDocument("settings", "main"),
      fetchDocument("metadata", "categories"),
      fetchDocument("metadata", "tags"),
      fetchCollection("uploads"),
    ]);

    // Restore uploaded image files
    if (fbUploads && fbUploads.length > 0) {
      for (const item of fbUploads) {
        let base64 = item.base64;
        if (!base64 && item.chunks && Array.isArray(item.chunks)) {
          base64 = item.chunks.join("");
        }
        if (item.filename && base64) {
          const buf = Buffer.from(base64, "base64");
          imageCache.set(item.filename, { buffer: buf, mime: item.mime || "image/png" });
          const filePath = path.join(UPLOADS_DIR, item.filename);
          if (!fs.existsSync(filePath)) {
            try {
              fs.writeFileSync(filePath, buf);
            } catch (_) {}
          }
        }
      }
    }

    // STORIES
    if (fbStories && fbStories.length > 0) {
      db.stories = fbStories;
    } else if (db.stories.length > 0) {
      for (const s of db.stories) await saveDocument("stories", s.id, s);
    }

    // BOOKS
    if (fbBooks && fbBooks.length > 0) {
      db.books = fbBooks;
    } else if (db.books.length > 0) {
      for (const b of db.books) await saveDocument("books", b.id, b);
    }

    // PRODUCTS
    if (fbProducts && fbProducts.length > 0) {
      db.products = fbProducts;
    } else if (db.products.length > 0) {
      for (const p of db.products) await saveDocument("products", p.id, p);
    }

    // AUTHORS (Persistent author profile pictures)
    if (fbAuthors && fbAuthors.length > 0) {
      const mergedAuthors = [...fbAuthors];
      for (let i = 0; i < mergedAuthors.length; i++) {
        const fbAuthor = mergedAuthors[i];
        const localAuthor = db.authors.find((a) => a.id === fbAuthor.id || a.username === fbAuthor.username);
        if ((!fbAuthor.profileImage || fbAuthor.profileImage.trim() === "") && localAuthor && localAuthor.profileImage && localAuthor.profileImage.trim() !== "") {
          fbAuthor.profileImage = localAuthor.profileImage;
          await saveDocument("authors", fbAuthor.id, fbAuthor);
        }
      }
      for (const la of db.authors) {
        if (!mergedAuthors.some((a) => a.id === la.id || a.username === la.username)) {
          mergedAuthors.push(la);
          await saveDocument("authors", la.id, la);
        }
      }
      db.authors = mergedAuthors;
    } else if (db.authors.length > 0) {
      for (const a of db.authors) await saveDocument("authors", a.id, a);
    }

    // POEMS (Permanent Storage & Cover Image Retention)
    if (fbPoems && fbPoems.length > 0) {
      const mergedPoems = [...fbPoems];
      for (let i = 0; i < mergedPoems.length; i++) {
        const fbPoem = mergedPoems[i];
        const localPoem = db.poems.find((p) => p.id === fbPoem.id || p.slug === fbPoem.slug);
        if ((!fbPoem.coverImage || fbPoem.coverImage.trim() === "") && localPoem && localPoem.coverImage && localPoem.coverImage.trim() !== "") {
          fbPoem.coverImage = localPoem.coverImage;
          await saveDocument("poems", fbPoem.id, fbPoem);
        }
      }
      for (const lp of db.poems) {
        if (!mergedPoems.some((p) => p.id === lp.id || p.slug === lp.slug)) {
          mergedPoems.push(lp);
          await saveDocument("poems", lp.id, lp);
        }
      }
      db.poems = mergedPoems;
    } else if (db.poems.length > 0) {
      for (const p of db.poems) await saveDocument("poems", p.id, p);
    }

    // ORDERS
    if (fbOrders && fbOrders.length > 0) {
      db.orders = fbOrders;
    }

    // USERS
    if (fbUsers && fbUsers.length > 0) {
      const userMap = new Map();
      for (const u of db.users) userMap.set(u.id || u.email, u);
      for (const u of fbUsers) userMap.set(u.id || u.email, u);
      db.users = Array.from(userMap.values());
    } else if (db.users.length > 0) {
      for (const u of db.users) await saveDocument("users", u.id, u);
    }

    // SETTINGS (Single Source of Truth & Permanent Logo Retention)
    if (fbSettings && typeof fbSettings === "object" && Object.keys(fbSettings).length > 0) {
      let effectiveLogo = "";
      if (fbSettings.logoUrl && typeof fbSettings.logoUrl === "string" && fbSettings.logoUrl.trim() !== "") {
        effectiveLogo = fbSettings.logoUrl.trim();
      } else if (db.settings.logoUrl && typeof db.settings.logoUrl === "string" && db.settings.logoUrl.trim() !== "") {
        effectiveLogo = db.settings.logoUrl.trim();
      }

      let effectiveFavicon = "";
      if (fbSettings.faviconUrl && typeof fbSettings.faviconUrl === "string" && fbSettings.faviconUrl.trim() !== "") {
        effectiveFavicon = fbSettings.faviconUrl.trim();
      } else if (db.settings.faviconUrl && typeof db.settings.faviconUrl === "string" && db.settings.faviconUrl.trim() !== "") {
        effectiveFavicon = db.settings.faviconUrl.trim();
      }

      db.settings = {
        ...defaultSeedData.settings,
        ...db.settings,
        ...fbSettings,
        logoUrl: effectiveLogo,
        faviconUrl: effectiveFavicon,
      };
      await saveDocument("settings", "main", db.settings);
    } else {
      // Only seed initial default document if nothing exists in Firestore
      await saveDocument("settings", "main", db.settings);
    }

    // CATEGORIES & TAGS
    if (fbCategories && Array.isArray(fbCategories.items) && fbCategories.items.length > 0) {
      db.categories = fbCategories.items;
    } else {
      await saveDocument("metadata", "categories", { items: db.categories });
    }

    if (fbTags && Array.isArray(fbTags.items) && fbTags.items.length > 0) {
      db.tags = fbTags.items;
    } else {
      await saveDocument("metadata", "tags", { items: db.tags });
    }

    saveDB(db);
    console.log("Firestore cloud database synchronization complete! Single source of truth active.");
  } catch (err) {
    console.error("Firestore sync error on startup:", err);
  }
}

// Express Application Setup
async function startServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  // Synchronize Firestore on boot before accepting traffic
  try {
    await syncFirestoreData();
  } catch (e) {
    console.error("Initial Firestore sync error:", e);
  }

  // JWT Helper Middleware
  const authenticateToken = (req: any, res: Response, next: NextFunction) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
      req.user = null;
      return next();
    }
    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) {
        req.user = null;
      } else {
        req.user = user;
      }
      next();
    });
  };

  const requireAuth = (req: any, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    next();
  };

  const requireAdmin = (req: any, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied. Admin privileges required." });
    }
    next();
  };

  // DURABLE UPLOADS SERVING (Survives disk wipes and container reboots)
  app.get("/uploads/:filename", async (req, res, next) => {
    const filename = req.params.filename;
    const filePath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filePath)) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      return res.sendFile(filePath);
    }
    if (imageCache.has(filename)) {
      const item = imageCache.get(filename)!;
      res.setHeader("Content-Type", item.mime);
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      return res.send(item.buffer);
    }
    try {
      const doc = await fetchDocument("uploads", filename);
      let b64 = doc?.base64;
      if (!b64 && doc?.chunks && Array.isArray(doc.chunks)) {
        b64 = doc.chunks.join("");
      }
      if (b64) {
        const buf = Buffer.from(b64, "base64");
        imageCache.set(filename, { buffer: buf, mime: doc.mime || "image/png" });
        try {
          fs.writeFileSync(filePath, buf);
        } catch (_) {}
        res.setHeader("Content-Type", doc.mime || "image/png");
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        return res.send(buf);
      }
    } catch (e) {
      console.warn("Error fetching upload doc from Firestore:", e);
    }
    next();
  });

  app.use("/uploads", express.static(UPLOADS_DIR));
  app.use(authenticateToken);

  // IMAGE UPLOAD ENDPOINT (Permanent storage)
  app.post("/api/upload", async (req, res) => {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Image data is required" });
    }
    if (typeof image === "string" && (image.startsWith("http://") || image.startsWith("https://"))) {
      return res.json({ url: image });
    }
    try {
      const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.json({ url: image });
      }
      const mime = matches[1];
      let rawExt = mime.split("/")[1] || "png";
      if (rawExt.includes("svg")) rawExt = "svg";
      else if (rawExt.includes("jpeg")) rawExt = "jpg";
      else if (rawExt.includes("png")) rawExt = "png";
      else if (rawExt.includes("webp")) rawExt = "webp";
      else if (rawExt.includes("gif")) rawExt = "gif";
      else if (rawExt.includes("icon") || rawExt.includes("ico")) rawExt = "ico";
      else rawExt = "png";

      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, "base64");
      const filename = `img_${Date.now()}_${crypto.randomBytes(4).toString("hex")}.${rawExt}`;
      const filePath = path.join(UPLOADS_DIR, filename);
      
      fs.writeFileSync(filePath, buffer);
      imageCache.set(filename, { buffer, mime });

      // Split large base64 payload into chunks if needed to avoid Firestore doc size cap
      let chunks: string[] | undefined = undefined;
      let singleBase64: string | undefined = base64Data;
      if (base64Data.length > 500000) {
        chunks = [];
        const chunkSize = 350000;
        for (let i = 0; i < base64Data.length; i += chunkSize) {
          chunks.push(base64Data.slice(i, i + chunkSize));
        }
        singleBase64 = undefined;
      }

      // Persist uploaded image record to Firestore reliably
      try {
        await saveDocument("uploads", filename, {
          filename,
          mime,
          base64: singleBase64,
          chunks,
          createdAt: new Date().toISOString(),
        });
      } catch (e) {
        console.error("Failed to save upload to Firestore:", e);
      }

      res.json({ url: `/uploads/${filename}` });
    } catch (err) {
      console.error("Upload error:", err);
      res.status(500).json({ error: "Could not save uploaded image. Please try again." });
    }
  });

  // In-memory reset codes map (email -> { code, expiresAt })
  const resetCodes = new Map<string, { code: string; expiresAt: number }>();

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email, and password are required." });
      }

      const cleanEmail = email.trim().toLowerCase();
      
      // Check local DB
      let existingUser = db.users.find((u) => u.email && u.email.toLowerCase() === cleanEmail);
      
      // If not found in local memory, check Firestore to prevent duplicates
      if (!existingUser) {
        try {
          const fbUsers = await fetchCollection("users");
          existingUser = fbUsers.find((u) => u.email && u.email.toLowerCase() === cleanEmail);
          if (existingUser) {
            // Restore to memory
            db.users.push(existingUser);
            saveDB(db);
          }
        } catch (_) {}
      }

      if (existingUser) {
        return res.status(400).json({ error: "An account with this email already exists. Please sign in instead." });
      }

      const newUser = {
        id: "usr_" + crypto.randomBytes(6).toString("hex"),
        name: name.trim(),
        email: cleanEmail,
        passwordHash: bcrypt.hashSync(password, 10),
        role: "USER" as const,
        authProvider: "email",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      db.users.push(newUser);
      saveDB(db);
      await saveDocument("users", newUser.id, newUser);

      const token = jwt.sign(
        { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
        JWT_SECRET,
        { expiresIn: "30d" }
      );

      const { passwordHash, ...userWithoutPass } = newUser;
      res.json({ token, user: userWithoutPass });
    } catch (err: any) {
      console.error("Registration error:", err);
      res.status(500).json({ error: err.message || "Registration failed. Please try again." });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const cleanEmail = email.trim().toLowerCase();

      // Check local DB first
      let user = db.users.find((u) => u.email && u.email.toLowerCase() === cleanEmail);

      // If not in local memory, check Firestore
      if (!user) {
        try {
          const fbUsers = await fetchCollection("users");
          user = fbUsers.find((u) => u.email && u.email.toLowerCase() === cleanEmail);
          if (user) {
            db.users.push(user);
            saveDB(db);
          }
        } catch (_) {}
      }

      if (!user) {
        return res.status(401).json({ error: "No account found with this email. Please check your email or register." });
      }

      if (!user.passwordHash) {
        return res.status(401).json({ error: "This account was created with Google Login. Please sign in with Google or reset your password." });
      }

      const passwordMatch = bcrypt.compareSync(password, user.passwordHash);
      if (!passwordMatch) {
        return res.status(401).json({ error: "Invalid password. Please verify and try again." });
      }

      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "30d" }
      );

      const { passwordHash, ...userWithoutPass } = user;
      res.json({ token, user: userWithoutPass });
    } catch (err: any) {
      console.error("Login error:", err);
      res.status(500).json({ error: err.message || "Login failed. Please try again." });
    }
  });

  // ==========================================
  // AUTHENTICATION ENDPOINTS & SOCIAL HANDLER
  // ==========================================

  async function findOrCreateSocialUser({
    email,
    name,
    photoUrl,
    firebaseUid,
    googleUid,
    facebookUid,
    provider,
  }: {
    email?: string;
    name?: string;
    photoUrl?: string;
    firebaseUid?: string;
    googleUid?: string;
    facebookUid?: string;
    provider: string;
  }) {
    const cleanEmail = (email || "").trim().toLowerCase();
    const now = new Date().toISOString();

    // 1. Check in memory first
    let user: any = null;

    if (firebaseUid) {
      user = db.users.find(
        (u: any) =>
          u.firebaseUid === firebaseUid ||
          u.id === `usr_${firebaseUid}` ||
          u.id === firebaseUid
      );
    }
    if (!user && googleUid) {
      user = db.users.find(
        (u: any) =>
          u.googleUid === googleUid ||
          u.id === `usr_g_${googleUid.slice(0, 16)}` ||
          u.id === `usr_${googleUid}`
      );
    }
    if (!user && facebookUid) {
      user = db.users.find(
        (u: any) =>
          u.facebookUid === facebookUid ||
          u.id === `usr_fb_${facebookUid}` ||
          u.id === `usr_${facebookUid}`
      );
    }
    if (!user && cleanEmail) {
      user = db.users.find((u: any) => u.email && u.email.trim().toLowerCase() === cleanEmail);
    }

    // 2. If not in memory, query Firestore
    if (!user) {
      try {
        if (firebaseUid) {
          user = await fetchDocument("users", `usr_${firebaseUid}`);
          if (!user) user = await fetchDocument("users", firebaseUid);
        }
        if (!user && googleUid) {
          user = await fetchDocument("users", `usr_g_${googleUid.slice(0, 16)}`);
          if (!user) user = await fetchDocument("users", `usr_${googleUid}`);
        }
        if (!user && facebookUid) {
          user = await fetchDocument("users", `usr_fb_${facebookUid}`);
          if (!user) user = await fetchDocument("users", `usr_${facebookUid}`);
        }
        if (!user) {
          const fbUsers = await fetchCollection("users");
          user = fbUsers.find((u: any) => {
            if (firebaseUid && (u.firebaseUid === firebaseUid || u.id === firebaseUid || u.id === `usr_${firebaseUid}`)) return true;
            if (googleUid && (u.googleUid === googleUid || u.id === `usr_g_${googleUid.slice(0, 16)}` || u.id === `usr_${googleUid}`)) return true;
            if (facebookUid && (u.facebookUid === facebookUid || u.id === `usr_fb_${facebookUid}` || u.id === `usr_${facebookUid}`)) return true;
            if (cleanEmail && u.email && u.email.trim().toLowerCase() === cleanEmail) return true;
            return false;
          });
        }
        if (user) {
          const existingIdx = db.users.findIndex((u: any) => u.id === user.id);
          if (existingIdx === -1) {
            db.users.push(user);
          } else {
            db.users[existingIdx] = user;
          }
        }
      } catch (e) {
        console.error("Firestore social user lookup error:", e);
      }
    }

    const isAdminEmail =
      cleanEmail === "thepanditsamir45@gmail.com" ||
      cleanEmail === "anethologist@gmail.com";

    if (user) {
      // Safely link identities to the ONE permanent customer account
      if (firebaseUid && !user.firebaseUid) user.firebaseUid = firebaseUid;
      if (googleUid && !user.googleUid) user.googleUid = googleUid;
      if (facebookUid && !user.facebookUid) user.facebookUid = facebookUid;
      if (cleanEmail && (!user.email || user.email.trim() === "")) user.email = cleanEmail;
      if (name && (!user.name || user.name === "Google Reader" || user.name === "Facebook Reader")) {
        user.name = name.trim();
      }
      if (
        photoUrl &&
        (!user.avatar ||
          user.avatar.includes("googleusercontent") ||
          user.avatar.includes("facebook") ||
          user.avatar.includes("fbcdn"))
      ) {
        user.avatar = photoUrl;
      }
      if (isAdminEmail) {
        user.role = "ADMIN";
      }
      user.updatedAt = now;

      saveDB(db);
      await saveDocument("users", user.id, user);
      return user;
    } else {
      // Create new permanent customer record
      const rawUid = firebaseUid || googleUid || facebookUid || crypto.randomBytes(6).toString("hex");
      const userId = `usr_${rawUid.replace(/[^a-zA-Z0-9_]/g, "_")}`;

      const newUser = {
        id: userId,
        name: name ? name.trim() : (provider === "facebook" ? "Facebook Reader" : "Google Reader"),
        email: cleanEmail,
        avatar: photoUrl || "",
        firebaseUid: firebaseUid || "",
        googleUid: googleUid || "",
        facebookUid: facebookUid || "",
        role: isAdminEmail ? ("ADMIN" as const) : ("USER" as const),
        authProvider: provider,
        createdAt: now,
        updatedAt: now,
      };

      db.users.push(newUser);
      saveDB(db);
      await saveDocument("users", newUser.id, newUser);
      return newUser;
    }
  }

  // GOOGLE SIGN-IN
  app.post("/api/auth/google", async (req, res) => {
    try {
      const { email, name, photoUrl, googleUid, firebaseUid } = req.body;
      if (!email && !googleUid && !firebaseUid) {
        return res.status(400).json({ error: "Google authentication credentials missing." });
      }

      const user = await findOrCreateSocialUser({
        email,
        name,
        photoUrl,
        googleUid: googleUid || firebaseUid,
        firebaseUid: firebaseUid || googleUid,
        provider: "google",
      });

      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "30d" }
      );

      const { passwordHash, ...userWithoutPass } = user;
      res.json({ token, user: userWithoutPass });
    } catch (err: any) {
      console.error("Google authentication error:", err);
      res.status(500).json({ error: err.message || "Google authentication failed" });
    }
  });

  // FACEBOOK SIGN-IN
  app.post("/api/auth/facebook", async (req, res) => {
    try {
      const { email, name, photoUrl, facebookUid, firebaseUid } = req.body;
      if (!email && !facebookUid && !firebaseUid) {
        return res.status(400).json({ error: "Facebook authentication credentials missing." });
      }

      const user = await findOrCreateSocialUser({
        email,
        name,
        photoUrl,
        facebookUid: facebookUid || firebaseUid,
        firebaseUid: firebaseUid || facebookUid,
        provider: "facebook",
      });

      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "30d" }
      );

      const { passwordHash, ...userWithoutPass } = user;
      res.json({ token, user: userWithoutPass });
    } catch (err: any) {
      console.error("Facebook authentication error:", err);
      res.status(500).json({ error: err.message || "Facebook authentication failed" });
    }
  });

  // UNIFIED SOCIAL SIGN-IN
  app.post("/api/auth/social", async (req, res) => {
    try {
      const { email, name, photoUrl, googleUid, facebookUid, firebaseUid, provider } = req.body;
      const effectiveProvider = provider || (facebookUid ? "facebook" : "google");

      const user = await findOrCreateSocialUser({
        email,
        name,
        photoUrl,
        googleUid,
        facebookUid,
        firebaseUid,
        provider: effectiveProvider,
      });

      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "30d" }
      );

      const { passwordHash, ...userWithoutPass } = user;
      res.json({ token, user: userWithoutPass });
    } catch (err: any) {
      console.error("Social authentication error:", err);
      res.status(500).json({ error: err.message || "Social authentication failed" });
    }
  });

  app.get("/api/auth/me", requireAuth, async (req: any, res) => {
    let user = db.users.find((u) => u.id === req.user.id);
    if (!user && req.user.email) {
      user = db.users.find((u) => u.email && u.email.toLowerCase() === req.user.email.toLowerCase());
    }

    if (!user) {
      try {
        user = await fetchDocument("users", req.user.id);
        if (!user && req.user.email) {
          const fbUsers = await fetchCollection("users");
          user = fbUsers.find((u: any) => u.id === req.user.id || (u.email && u.email.toLowerCase() === req.user.email.toLowerCase()));
        }
        if (user) {
          db.users.push(user);
          saveDB(db);
        }
      } catch (e) {
        console.error("Firestore user fetch error in /api/auth/me:", e);
      }
    }

    if (!user) {
      return res.status(404).json({ error: "User account not found" });
    }

    if (user.email && (user.email.toLowerCase() === "thepanditsamir45@gmail.com" || user.email.toLowerCase() === "anethologist@gmail.com")) {
      user.role = "ADMIN";
    }

    const { passwordHash, ...userWithoutPass } = user;
    res.json({ user: userWithoutPass });
  });

  app.put("/api/auth/profile", requireAuth, async (req: any, res) => {
    try {
      const userIndex = db.users.findIndex((u) => u.id === req.user.id);
      if (userIndex === -1) {
        return res.status(404).json({ error: "User account not found" });
      }

      const { name, currentPassword, newPassword, avatar } = req.body;
      const user = db.users[userIndex];

      if (name && name.trim()) {
        user.name = name.trim();
      }

      if (avatar !== undefined) {
        user.avatar = avatar;
      }

      if (newPassword) {
        if (newPassword.length < 6) {
          return res.status(400).json({ error: "New password must be at least 6 characters long." });
        }
        // If user already has a password, verify current password
        if (user.passwordHash) {
          if (!currentPassword) {
            return res.status(400).json({ error: "Current password is required to set a new password." });
          }
          const isMatch = bcrypt.compareSync(currentPassword, user.passwordHash);
          if (!isMatch) {
            return res.status(400).json({ error: "Current password is incorrect." });
          }
        }
        user.passwordHash = bcrypt.hashSync(newPassword, 10);
      }

      user.updatedAt = new Date().toISOString();
      db.users[userIndex] = user;
      saveDB(db);
      await saveDocument("users", user.id, user);

      const { passwordHash, ...userWithoutPass } = user;
      res.json({ user: userWithoutPass, message: "Profile updated successfully." });
    } catch (err: any) {
      console.error("Profile update error:", err);
      res.status(500).json({ error: err.message || "Failed to update profile." });
    }
  });

  // FORGOT PASSWORD - REQUEST RESET CODE
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email is required." });
      }

      const cleanEmail = email.trim().toLowerCase();
      let user = db.users.find((u) => u.email && u.email.toLowerCase() === cleanEmail);

      if (!user) {
        try {
          const fbUsers = await fetchCollection("users");
          user = fbUsers.find((u) => u.email && u.email.toLowerCase() === cleanEmail);
        } catch (_) {}
      }

      if (!user) {
        return res.status(404).json({ error: "No registered account found with this email." });
      }

      // Generate a 6-digit verification code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes validity
      resetCodes.set(cleanEmail, { code, expiresAt });

      console.log(`[PASSWORD RESET] Code for ${cleanEmail} is ${code}`);

      res.json({
        success: true,
        message: `Password reset verification code generated for ${cleanEmail}. Enter the code below to reset your password.`,
        resetCode: code, // Provided directly for immediate in-app verification
      });
    } catch (err: any) {
      console.error("Forgot password error:", err);
      res.status(500).json({ error: err.message || "Failed to initiate password reset." });
    }
  });

  // RESET PASSWORD - VERIFY & SET NEW PASSWORD
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { email, code, newPassword } = req.body;
      if (!email || !code || !newPassword) {
        return res.status(400).json({ error: "Email, verification code, and new password are required." });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: "New password must be at least 6 characters long." });
      }

      const cleanEmail = email.trim().toLowerCase();
      const stored = resetCodes.get(cleanEmail);

      if (!stored || stored.code !== code.trim() || Date.now() > stored.expiresAt) {
        return res.status(400).json({ error: "Invalid or expired verification code. Please request a new one." });
      }

      // Find user
      let userIndex = db.users.findIndex((u) => u.email && u.email.toLowerCase() === cleanEmail);
      if (userIndex === -1) {
        try {
          const fbUsers = await fetchCollection("users");
          const fbUser = fbUsers.find((u) => u.email && u.email.toLowerCase() === cleanEmail);
          if (fbUser) {
            db.users.push(fbUser);
            userIndex = db.users.length - 1;
          }
        } catch (_) {}
      }

      if (userIndex === -1) {
        return res.status(404).json({ error: "User account not found." });
      }

      db.users[userIndex].passwordHash = bcrypt.hashSync(newPassword, 10);
      db.users[userIndex].updatedAt = new Date().toISOString();
      saveDB(db);
      await saveDocument("users", db.users[userIndex].id, db.users[userIndex]);

      // Invalidate code
      resetCodes.delete(cleanEmail);

      res.json({
        success: true,
        message: "Your password has been reset successfully. You can now sign in with your new password.",
      });
    } catch (err: any) {
      console.error("Reset password error:", err);
      res.status(500).json({ error: err.message || "Failed to reset password." });
    }
  });

  // ==========================================
  // PUBLIC SITE & CONTENT ENDPOINTS
  // ==========================================

  app.get("/api/site/settings", async (req, res) => {
    if (!db.settings.logoUrl) {
      try {
        const fbSettings = await fetchDocument("settings", "main");
        if (fbSettings && fbSettings.logoUrl) {
          db.settings.logoUrl = fbSettings.logoUrl;
          if (fbSettings.siteName) db.settings.siteName = fbSettings.siteName;
          saveDB(db);
        }
      } catch (_) {}
    }
    res.json(db.settings);
  });

  // AUTHORS
  app.get("/api/authors", (req, res) => {
    const activeAuthors = db.authors
      .filter((a) => req.user?.role === "ADMIN" || a.status === "active")
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    res.json(activeAuthors);
  });

  app.get("/api/authors/by-username/:username", (req, res) => {
    const username = req.params.username.toLowerCase();
    const author = db.authors.find((a) => (a.username || "").toLowerCase() === username);

    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }

    const poems = db.poems.filter((p) => p.authorId === author.id && (req.user?.role === "ADMIN" || p.status === "published"));
    const stories = db.stories.filter((s) => s.authorId === author.id && (req.user?.role === "ADMIN" || s.status === "published"));
    const books = db.books.filter((b) => b.authorId === author.id);

    res.json({ author, poems, stories, books });
  });

  // POEMS
  app.get("/api/poems", (req, res) => {
    const { category, tag, authorId, featured } = req.query;
    let list = db.poems.filter((p) => req.user?.role === "ADMIN" || p.status === "published");

    if (category) {
      list = list.filter((p) => (p.category || "").toLowerCase() === (category as string).toLowerCase());
    }
    if (tag) {
      list = list.filter((p) => Array.isArray(p.tags) && p.tags.some((t: string) => t.toLowerCase() === (tag as string).toLowerCase()));
    }
    if (authorId) {
      list = list.filter((p) => p.authorId === authorId);
    }
    if (featured === "true") {
      list = list.filter((p) => p.isFeatured);
    }

    const enriched = list.map((p) => {
      const author = db.authors.find((a) => a.id === p.authorId);
      return { ...p, author };
    });

    res.json(enriched);
  });

  app.get("/api/poems/:slug", (req, res) => {
    const slug = req.params.slug;
    const poem = db.poems.find((p) => p.slug === slug || p.id === slug);

    if (!poem || (poem.status !== "published" && req.user?.role !== "ADMIN")) {
      return res.status(404).json({ error: "Poem not found" });
    }

    const author = db.authors.find((a) => a.id === poem.authorId);
    const related = db.poems
      .filter((p) => p.id !== poem.id && p.status === "published" && (p.category === poem.category || p.authorId === poem.authorId))
      .slice(0, 3)
      .map((p) => ({ ...p, author: db.authors.find((a) => a.id === p.authorId) }));

    const isLiked = req.user ? db.likes.some((l) => l.userId === req.user.id && l.poemId === poem.id) : false;
    const isSaved = req.user ? db.saves.some((s) => s.userId === req.user.id && s.poemId === poem.id) : false;

    res.json({ poem: { ...poem, author }, related, isLiked, isSaved });
  });

  // STORIES
  app.get("/api/stories", (req, res) => {
    const { category, authorId, featured } = req.query;
    let list = db.stories.filter((s) => req.user?.role === "ADMIN" || s.status === "published");

    if (category) {
      list = list.filter((s) => (s.category || "").toLowerCase() === (category as string).toLowerCase());
    }
    if (authorId) {
      list = list.filter((s) => s.authorId === authorId);
    }
    if (featured === "true") {
      list = list.filter((s) => s.isFeatured);
    }

    const enriched = list.map((s) => ({
      ...s,
      author: db.authors.find((a) => a.id === s.authorId),
    }));

    res.json(enriched);
  });

  app.get("/api/stories/:slug", (req, res) => {
    const slug = req.params.slug;
    const story = db.stories.find((s) => s.slug === slug || s.id === slug);

    if (!story || (story.status !== "published" && req.user?.role !== "ADMIN")) {
      return res.status(404).json({ error: "Story not found" });
    }

    const author = db.authors.find((a) => a.id === story.authorId);
    res.json({ story: { ...story, author } });
  });

  // BOOKS
  app.get("/api/books", (req, res) => {
    const { authorId, featured } = req.query;
    let list = [...db.books];

    if (authorId) {
      list = list.filter((b) => b.authorId === authorId);
    }
    if (featured === "true") {
      list = list.filter((b) => b.isFeatured);
    }

    const enriched = list.map((b) => ({
      ...b,
      author: db.authors.find((a) => a.id === b.authorId),
    }));

    res.json(enriched);
  });

  app.get("/api/books/:slug", (req, res) => {
    const slug = req.params.slug;
    const book = db.books.find((b) => b.slug === slug || b.id === slug);

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const author = db.authors.find((a) => a.id === book.authorId);
    res.json({ book: { ...book, author } });
  });

  // PRODUCTS / SHOP (Public)
  app.get("/api/products", (req, res) => {
    res.json(db.products);
  });

  app.get("/api/products/:idOrSlug", (req, res) => {
    const p = db.products.find((prod) => prod.id === req.params.idOrSlug || prod.slug === req.params.idOrSlug);
    if (!p) return res.status(404).json({ error: "Product not found" });
    const author = db.authors.find((a) => a.id === p.authorId);
    res.json({ ...p, author });
  });

  // CATEGORIES & TAGS
  app.get("/api/categories", (req, res) => res.json(db.categories));
  app.get("/api/tags", (req, res) => res.json(db.tags));

  // GLOBAL SEARCH
  app.get("/api/search", (req, res) => {
    const q = (req.query.q as string || "").toLowerCase().trim();
    if (!q) {
      return res.json({ poems: [], stories: [], books: [], authors: [] });
    }

    const poems = db.poems
      .filter((p) => p.status === "published" && ((p.title || "").toLowerCase().includes(q) || (p.content || "").toLowerCase().includes(q) || (p.excerpt || "").toLowerCase().includes(q)))
      .map((p) => ({ ...p, author: db.authors.find((a) => a.id === p.authorId) }));

    const stories = db.stories
      .filter((s) => s.status === "published" && ((s.title || "").toLowerCase().includes(q) || (s.content || "").toLowerCase().includes(q) || (s.excerpt || "").toLowerCase().includes(q)))
      .map((s) => ({ ...s, author: db.authors.find((a) => a.id === s.authorId) }));

    const books = db.books
      .filter((b) => (b.title || "").toLowerCase().includes(q) || (b.description || "").toLowerCase().includes(q))
      .map((b) => ({ ...b, author: db.authors.find((a) => a.id === b.authorId) }));

    const authors = db.authors.filter(
      (a) => a.status === "active" && ((a.fullName || "").toLowerCase().includes(q) || (a.penName || "").toLowerCase().includes(q) || (a.shortBio || "").toLowerCase().includes(q))
    );

    res.json({ poems, stories, books, authors });
  });

  // COMMENTS
  app.get("/api/comments/:targetType/:targetId", (req, res) => {
    const { targetType, targetId } = req.params;
    const comments = db.comments.filter(
      (c) => c.targetType === targetType && c.targetId === targetId && (c.status === "approved" || req.user?.role === "ADMIN")
    );
    res.json(comments);
  });

  app.post("/api/comments", requireAuth, async (req: any, res) => {
    const { targetType, targetId, content } = req.body;
    if (!targetType || !targetId || !content) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newComment = {
      id: "cmnt_" + crypto.randomBytes(6).toString("hex"),
      targetType,
      targetId,
      userId: req.user.id,
      userName: req.user.name,
      content,
      createdAt: new Date().toISOString(),
      status: "approved",
    };

    db.comments.push(newComment);
    saveDB(db);
    await saveDocument("comments", newComment.id, newComment);
    res.json(newComment);
  });

  // LIKES & SAVES
  app.post("/api/poems/:id/like", requireAuth, (req: any, res) => {
    const poemId = req.params.id;
    const poemIndex = db.poems.findIndex((p) => p.id === poemId);
    if (poemIndex === -1) {
      return res.status(404).json({ error: "Poem not found" });
    }

    const existingIndex = db.likes.findIndex((l) => l.userId === req.user.id && l.poemId === poemId);
    let isLiked = false;

    if (existingIndex > -1) {
      db.likes.splice(existingIndex, 1);
      db.poems[poemIndex].likesCount = Math.max(0, (db.poems[poemIndex].likesCount || 0) - 1);
      isLiked = false;
    } else {
      db.likes.push({ userId: req.user.id, poemId, createdAt: new Date().toISOString() });
      db.poems[poemIndex].likesCount = (db.poems[poemIndex].likesCount || 0) + 1;
      isLiked = true;
    }

    saveDB(db);
    saveDocument("poems", db.poems[poemIndex].id, db.poems[poemIndex]).catch((e) => console.error(e));
    res.json({ isLiked, likesCount: db.poems[poemIndex].likesCount });
  });

  app.post("/api/poems/:id/save", requireAuth, (req: any, res) => {
    const poemId = req.params.id;
    const poemIndex = db.poems.findIndex((p) => p.id === poemId);
    if (poemIndex === -1) {
      return res.status(404).json({ error: "Poem not found" });
    }

    const existingIndex = db.saves.findIndex((s) => s.userId === req.user.id && s.poemId === poemId);
    let isSaved = false;

    if (existingIndex > -1) {
      db.saves.splice(existingIndex, 1);
      db.poems[poemIndex].savesCount = Math.max(0, (db.poems[poemIndex].savesCount || 0) - 1);
      isSaved = false;
    } else {
      db.saves.push({ userId: req.user.id, poemId, createdAt: new Date().toISOString() });
      db.poems[poemIndex].savesCount = (db.poems[poemIndex].savesCount || 0) + 1;
      isSaved = true;
    }

    saveDB(db);
    saveDocument("poems", db.poems[poemIndex].id, db.poems[poemIndex]).catch((e) => console.error(e));
    res.json({ isSaved, savesCount: db.poems[poemIndex].savesCount });
  });

  app.get("/api/user/saved", requireAuth, (req: any, res) => {
    const userSaves = db.saves.filter((s) => s.userId === req.user.id).map((s) => s.poemId);
    const savedPoems = db.poems
      .filter((p) => userSaves.includes(p.id))
      .map((p) => ({ ...p, author: db.authors.find((a) => a.id === p.authorId) }));
    res.json(savedPoems);
  });

  // ORDERS & CHECKOUT
  app.post("/api/orders", async (req: any, res) => {
    const { customerInfo, items, paymentMethod, discount } = req.body;
    if (!customerInfo || !customerInfo.fullName || !customerInfo.mobileNumber || !customerInfo.email || !customerInfo.houseFlatNo || !customerInfo.streetArea || !customerInfo.city || !customerInfo.state || !customerInfo.pinCode) {
      return res.status(400).json({ error: "All required customer address fields must be filled." });
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order must contain at least one item." });
    }
    if (!paymentMethod || (paymentMethod !== "COD" && paymentMethod !== "UPI")) {
      return res.status(400).json({ error: "Valid payment method (COD or UPI) is required." });
    }

    const subtotal = items.reduce((sum: number, item: any) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
    const deliveryCharge = subtotal > 500 ? 0 : 50;
    const discountAmt = Number(discount) || 0;
    const totalAmount = Math.max(0, subtotal + deliveryCharge - discountAmt);

    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
    const now = new Date().toISOString();

    const newOrder = {
      id: orderId,
      userId: req.user ? req.user.id : undefined,
      customerInfo,
      items,
      subtotal,
      deliveryCharge,
      discount: discountAmt,
      totalAmount,
      paymentMethod,
      paymentStatus: "UNPAID",
      orderStatus: "Pending",
      refundStatus: "None",
      statusHistory: [
        {
          status: "Pending",
          timestamp: now,
          note: "Order placed by customer",
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    db.orders.push(newOrder);
    saveDB(db);
    await saveDocument("orders", newOrder.id, newOrder);

    res.json({ success: true, order: newOrder });
  });

  app.post("/api/orders/:id/payment-proof", async (req, res) => {
    const { screenshotUrl, transactionRef } = req.body;
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    if (!screenshotUrl) {
      return res.status(400).json({ error: "Payment screenshot is required." });
    }

    const now = new Date().toISOString();
    order.paymentStatus = "PENDING_VERIFICATION";
    order.paymentProof = {
      screenshotUrl,
      transactionRef: transactionRef || "",
      submittedAt: now,
    };
    order.updatedAt = now;
    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: order.orderStatus,
      timestamp: now,
      note: `UPI payment proof uploaded with UTR: ${transactionRef || "N/A"}`,
    });

    saveDB(db);
    await saveDocument("orders", order.id, order);
    res.json({ success: true, order });
  });

  app.get("/api/orders/:id", (req, res) => {
    const order = db.orders.find((o) => o.id.toLowerCase() === req.params.id.toLowerCase());
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  });

  app.get("/api/orders/track/:query", (req, res) => {
    const query = (req.params.query || "").trim().toLowerCase();
    const contact = (req.query.contact as string || "").trim().toLowerCase();

    const order = db.orders.find((o) => {
      const matchId = o.id.toLowerCase() === query;
      if (!matchId) return false;
      if (!contact) return true;
      const matchEmail = o.customerInfo?.email?.toLowerCase().includes(contact);
      const matchPhone = o.customerInfo?.mobileNumber?.includes(contact);
      return matchEmail || matchPhone;
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found. Please verify your Order ID and contact details." });
    }
    res.json(order);
  });

  app.get("/api/user/orders", (req: any, res) => {
    if (req.user) {
      const userOrders = db.orders.filter(
        (o) => o.userId === req.user.id || (o.customerInfo && o.customerInfo.email.toLowerCase() === req.user.email.toLowerCase())
      ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return res.json(userOrders);
    }
    
    const email = (req.query.email as string || "").trim().toLowerCase();
    const phone = (req.query.phone as string || "").trim();
    if (email || phone) {
      const matched = db.orders.filter(
        (o) => (email && o.customerInfo?.email?.toLowerCase() === email) || (phone && o.customerInfo?.mobileNumber?.includes(phone))
      ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return res.json(matched);
    }

    res.json([]);
  });

  // CUSTOMER ORDER CANCELLATION
  app.post("/api/user/orders/:id/cancel", requireAuth, async (req: any, res) => {
    try {
      const orderId = req.params.id;
      const { reason } = req.body || {};
      
      const order = db.orders.find((o) => o.id.toLowerCase() === orderId.toLowerCase());
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      // Security Check: Customer can only cancel their own orders (or Admin)
      const isOwner = order.userId === req.user.id || (order.customerInfo && order.customerInfo.email.toLowerCase() === req.user.email.toLowerCase());
      const isAdmin = req.user.role === "ADMIN";
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ error: "Access denied. You can only cancel your own orders." });
      }

      // Stage Validation: Cannot cancel after dispatch/delivered/cancelled/rejected
      const cancellableStatuses = ["Pending", "Accepted", "Processing", "Payment Verification"];
      if (!cancellableStatuses.includes(order.orderStatus)) {
        return res.status(400).json({ 
          error: `Order cannot be cancelled at stage '${order.orderStatus}'. Orders can only be cancelled before shipment dispatch.` 
        });
      }

      const now = new Date().toISOString();
      const cancelReason = (reason || "").trim() || "Cancelled by customer";
      
      order.orderStatus = "Cancelled";
      order.cancelledAt = now;
      order.cancellationReason = cancelReason;
      order.updatedAt = now;

      // Handle automatic refund initiation if payment was completed
      if (order.paymentStatus === "PAID") {
        order.refundStatus = "Requested";
        order.refundAmount = order.totalAmount;
        order.refundNotes = `Auto refund requested upon customer cancellation: ${cancelReason}`;
      }

      if (!order.statusHistory) order.statusHistory = [];
      order.statusHistory.push({
        status: "Cancelled",
        timestamp: now,
        note: `Cancelled by customer. Reason: ${cancelReason}${order.paymentStatus === "PAID" ? " (Refund Requested)" : ""}`,
      });

      saveDB(db);
      await saveDocument("orders", order.id, order);

      res.json({ success: true, order, message: "Your order has been cancelled successfully." });
    } catch (err: any) {
      console.error("Cancel order error:", err);
      res.status(500).json({ error: err.message || "Failed to cancel order" });
    }
  });

  // CUSTOMER REFUND REQUEST
  app.post("/api/user/orders/:id/request-refund", requireAuth, async (req: any, res) => {
    try {
      const orderId = req.params.id;
      const { reason } = req.body || {};
      if (!reason || !reason.trim()) {
        return res.status(400).json({ error: "Please provide a reason for the refund request." });
      }

      const order = db.orders.find((o) => o.id.toLowerCase() === orderId.toLowerCase());
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      const isOwner = order.userId === req.user.id || (order.customerInfo && order.customerInfo.email.toLowerCase() === req.user.email.toLowerCase());
      const isAdmin = req.user.role === "ADMIN";
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ error: "Access denied. You can only request refunds for your own orders." });
      }

      if (order.refundStatus === "Refunded" || order.refundStatus === "Processing") {
        return res.status(400).json({ error: `Refund is already in status '${order.refundStatus}'.` });
      }

      const now = new Date().toISOString();
      const refundReason = reason.trim();
      
      order.refundStatus = "Requested";
      order.orderStatus = "Refund Requested";
      order.refundNotes = refundReason;
      order.refundAmount = order.totalAmount;
      order.updatedAt = now;

      if (!order.statusHistory) order.statusHistory = [];
      order.statusHistory.push({
        status: "Refund Requested",
        timestamp: now,
        note: `Customer requested refund: ${refundReason}`,
      });

      saveDB(db);
      await saveDocument("orders", order.id, order);

      res.json({ success: true, order, message: "Refund request submitted to store admin." });
    } catch (err: any) {
      console.error("Request refund error:", err);
      res.status(500).json({ error: err.message || "Failed to submit refund request" });
    }
  });

  // ==========================================
  // ADMIN DASHBOARD ENDPOINTS
  // ==========================================

  app.get("/api/admin/analytics", requireAdmin, (req, res) => {
    const totalOrders = db.orders.length;
    const pendingOrders = db.orders.filter((o) => o.orderStatus === "Pending").length;
    const confirmedOrders = db.orders.filter((o) => o.orderStatus === "Accepted" || o.orderStatus === "Confirmed").length;
    const pendingPayments = db.orders.filter((o) => o.paymentStatus === "PENDING_VERIFICATION").length;
    const totalProducts = db.products.length;
    const totalBooks = db.books.length;
    const totalPoems = db.poems.length;
    const publishedPoems = db.poems.filter((p) => p.status === "published").length;
    const draftPoems = db.poems.filter((p) => p.status === "draft").length;
    const totalStories = db.stories.length;
    const totalAuthors = db.authors.length;
    const registeredUsers = db.users.length;
    const totalLikes = db.likes.length;
    const totalSavedPoems = db.saves.length;
    const totalComments = db.comments.length;

    res.json({
      totalOrders,
      pendingOrders,
      confirmedOrders,
      pendingPayments,
      totalProducts,
      totalBooks,
      totalPoems,
      publishedPoems,
      draftPoems,
      totalStories,
      totalAuthors,
      registeredUsers,
      totalLikes,
      totalSavedPoems,
      totalComments,
    });
  });

  // SITE SETTINGS UPDATE (Consolidated & Saved to Firestore)
  app.put("/api/admin/settings", requireAdmin, async (req, res) => {
    try {
      const b = req.body || {};
      let targetLogo = db.settings.logoUrl || "";
      if (b.logoUrl !== undefined) {
        targetLogo = b.logoUrl;
      } else if (b.logo_image_url !== undefined) {
        targetLogo = b.logo_image_url;
      }

      let targetFavicon = db.settings.faviconUrl || "";
      if (b.faviconUrl !== undefined) {
        targetFavicon = b.faviconUrl;
      } else if (b.favicon_url !== undefined) {
        targetFavicon = b.favicon_url;
      }

      db.settings = {
        ...db.settings,
        ...b,
        siteName: (b.siteName ?? b.website_name ?? (db.settings.siteName || "INK & PAGES")).trim(),
        tagline: b.tagline ?? b.tagline ?? (db.settings.tagline || "Where words find a page."),
        logoUrl: targetLogo,
        faviconUrl: targetFavicon,
        contactEmail: b.contactEmail ?? b.contact_email ?? db.settings.contactEmail,
        upiId: b.upiId ?? b.upi_id ?? db.settings.upiId,
        instagram: b.instagram ?? b.instagram_url ?? db.settings.instagram,
        youtube: b.youtube ?? b.youtube_url ?? db.settings.youtube,
        facebook: b.facebook ?? b.facebook_url ?? db.settings.facebook,
        twitter: b.twitter ?? b.x_url ?? db.settings.twitter,
        linkedin: b.linkedin ?? b.linkedin_url ?? db.settings.linkedin,
        otherLink: b.otherLink ?? b.other_link ?? db.settings.otherLink,
        footerText: b.footerText ?? b.footer_text ?? db.settings.footerText,
        aboutTitle: b.aboutTitle ?? b.about_title ?? db.settings.aboutTitle,
        aboutContent: b.aboutContent ?? b.about_content ?? db.settings.aboutContent,
      };
      saveDB(db);
      await saveDocument("settings", "main", db.settings);
      res.json(db.settings);
    } catch (err: any) {
      console.error("Failed to save website settings:", err);
      res.status(500).json({ error: "Could not save website settings. Please try again." });
    }
  });

  // AUTHOR MANAGEMENT
  app.post("/api/admin/authors", requireAdmin, async (req, res) => {
    const authorData = req.body;
    const newAuthor = {
      id: "auth_" + crypto.randomBytes(6).toString("hex"),
      fullName: authorData.fullName || "Untitled Author",
      penName: authorData.penName || authorData.fullName || "Author",
      username: (authorData.username || authorData.penName || "author").toLowerCase().replace(/\s+/g, "_"),
      profileImage: authorData.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
      tagline: authorData.tagline || "",
      shortBio: authorData.shortBio || "",
      fullBio: authorData.fullBio || "",
      location: authorData.location || "",
      website: authorData.website || "",
      instagram: authorData.instagram || "",
      facebook: authorData.facebook || "",
      twitter: authorData.twitter || "",
      email: authorData.email || "",
      isFeatured: Boolean(authorData.isFeatured),
      status: authorData.status || "active",
      displayOrder: Number(authorData.displayOrder) || db.authors.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.authors.push(newAuthor);
    saveDB(db);
    await saveDocument("authors", newAuthor.id, newAuthor);
    res.json(newAuthor);
  });

  app.put("/api/admin/authors/:id", requireAdmin, async (req, res) => {
    const index = db.authors.findIndex((a) => a.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Author not found" });

    const existingAuthor = db.authors[index];
    const incoming = req.body || {};
    let profileImage = existingAuthor.profileImage;
    if (incoming.profileImage !== undefined && incoming.profileImage !== null && incoming.profileImage.trim() !== "") {
      profileImage = incoming.profileImage.trim();
    }

    db.authors[index] = {
      ...existingAuthor,
      ...incoming,
      profileImage,
      updatedAt: new Date().toISOString(),
    };
    saveDB(db);
    await saveDocument("authors", db.authors[index].id, db.authors[index]);
    res.json(db.authors[index]);
  });

  app.delete("/api/admin/authors/:id", requireAdmin, async (req, res) => {
    db.authors = db.authors.filter((a) => a.id !== req.params.id);
    saveDB(db);
    await deleteDocument("authors", req.params.id);
    res.json({ message: "Author deleted" });
  });

  // POEMS MANAGEMENT
  app.post("/api/admin/poems", requireAdmin, async (req, res) => {
    const poemData = req.body;
    const slug = (poemData.slug || poemData.title || "poem").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    let coverImage = "";
    if (poemData.coverImage && typeof poemData.coverImage === "string" && poemData.coverImage.trim() !== "") {
      coverImage = poemData.coverImage.trim();
    } else {
      coverImage = "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80";
    }

    const newPoem = {
      id: "poem_" + crypto.randomBytes(6).toString("hex"),
      title: poemData.title || "Untitled Poem",
      slug: slug || "untitled-poem-" + Date.now(),
      content: poemData.content || "",
      excerpt: poemData.excerpt || (poemData.content ? poemData.content.slice(0, 100) + "..." : ""),
      coverImage,
      authorId: poemData.authorId || db.authors[0]?.id || "",
      category: poemData.category || "Quiet Reflections",
      tags: Array.isArray(poemData.tags) ? poemData.tags : (poemData.tags || "").split(",").map((t: string) => t.trim()).filter(Boolean),
      status: poemData.status || "published",
      isFeatured: Boolean(poemData.isFeatured),
      likesCount: 0,
      savesCount: 0,
      publicationDate: poemData.publicationDate || new Date().toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.poems.push(newPoem);
    saveDB(db);
    await saveDocument("poems", newPoem.id, newPoem);
    res.json(newPoem);
  });

  app.put("/api/admin/poems/:id", requireAdmin, async (req, res) => {
    const index = db.poems.findIndex((p) => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Poem not found" });

    const existingPoem = db.poems[index];
    const incoming = req.body || {};

    let coverImage = existingPoem.coverImage;
    if (incoming.coverImage !== undefined && incoming.coverImage !== null && typeof incoming.coverImage === "string" && incoming.coverImage.trim() !== "") {
      coverImage = incoming.coverImage.trim();
    }

    db.poems[index] = {
      ...existingPoem,
      ...incoming,
      coverImage,
      updatedAt: new Date().toISOString(),
    };
    saveDB(db);
    await saveDocument("poems", db.poems[index].id, db.poems[index]);
    res.json(db.poems[index]);
  });

  app.delete("/api/admin/poems/:id", requireAdmin, async (req, res) => {
    db.poems = db.poems.filter((p) => p.id !== req.params.id);
    saveDB(db);
    await deleteDocument("poems", req.params.id);
    res.json({ message: "Poem deleted" });
  });

  // STORIES MANAGEMENT (Permanent Firestore Sync)
  app.post("/api/admin/stories", requireAdmin, async (req, res) => {
    const storyData = req.body;
    const slug = (storyData.slug || storyData.title || "story").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    const newStory = {
      id: "story_" + crypto.randomBytes(6).toString("hex"),
      title: storyData.title || "Untitled Story",
      slug: slug || "untitled-story-" + Date.now(),
      content: storyData.content || "",
      excerpt: storyData.excerpt || (storyData.content ? storyData.content.slice(0, 120) + "..." : ""),
      coverImage: storyData.coverImage || "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80",
      authorId: storyData.authorId || db.authors[0]?.id || "",
      category: storyData.category || "Short Prose",
      tags: Array.isArray(storyData.tags) ? storyData.tags : (storyData.tags || "").split(",").map((t: string) => t.trim()).filter(Boolean),
      status: storyData.status || "published",
      isFeatured: Boolean(storyData.isFeatured),
      publicationDate: storyData.publicationDate || new Date().toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.stories.push(newStory);
    saveDB(db);
    await saveDocument("stories", newStory.id, newStory);
    res.json(newStory);
  });

  app.put("/api/admin/stories/:id", requireAdmin, async (req, res) => {
    const index = db.stories.findIndex((s) => s.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Story not found" });

    db.stories[index] = {
      ...db.stories[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    saveDB(db);
    await saveDocument("stories", db.stories[index].id, db.stories[index]);
    res.json(db.stories[index]);
  });

  app.delete("/api/admin/stories/:id", requireAdmin, async (req, res) => {
    db.stories = db.stories.filter((s) => s.id !== req.params.id);
    saveDB(db);
    await deleteDocument("stories", req.params.id);
    res.json({ message: "Story deleted" });
  });

  // BOOKS MANAGEMENT (Permanent Firestore Sync)
  app.post("/api/admin/books", requireAdmin, async (req, res) => {
    const bookData = req.body;
    const slug = (bookData.slug || bookData.title || "book").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    const newBook = {
      id: "book_" + crypto.randomBytes(6).toString("hex"),
      title: bookData.title || "Untitled Book",
      slug: slug || "untitled-book-" + Date.now(),
      coverImage: bookData.coverImage || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
      authorId: bookData.authorId || db.authors[0]?.id || "",
      description: bookData.description || "",
      price: bookData.price || "$14.99",
      isbn: bookData.isbn || "",
      publicationDate: bookData.publicationDate || new Date().toISOString().split("T")[0],
      availability: bookData.availability || "available",
      isFeatured: Boolean(bookData.isFeatured),
      purchaseUrl: bookData.purchaseUrl || "#",
      buttonText: bookData.buttonText || "BUY BOOK",
      enablePurchase: bookData.enablePurchase !== undefined ? Boolean(bookData.enablePurchase) : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.books.push(newBook);
    saveDB(db);
    await saveDocument("books", newBook.id, newBook);
    res.json(newBook);
  });

  app.put("/api/admin/books/:id", requireAdmin, async (req, res) => {
    const index = db.books.findIndex((b) => b.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Book not found" });

    db.books[index] = {
      ...db.books[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    saveDB(db);
    await saveDocument("books", db.books[index].id, db.books[index]);
    res.json(db.books[index]);
  });

  app.delete("/api/admin/books/:id", requireAdmin, async (req, res) => {
    db.books = db.books.filter((b) => b.id !== req.params.id);
    saveDB(db);
    await deleteDocument("books", req.params.id);
    res.json({ message: "Book deleted" });
  });

  // PRODUCTS MANAGEMENT (Permanent Firestore Sync)
  app.post("/api/admin/products", requireAdmin, async (req, res) => {
    const productData = req.body;
    const slug = (productData.slug || productData.name || "product").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    const newProduct = {
      id: "prod_" + crypto.randomBytes(6).toString("hex"),
      name: productData.name || "Untitled Product",
      slug: slug || "product-" + Date.now(),
      image: productData.image || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
      description: productData.description || "",
      price: Number(productData.price) || 0,
      discountPrice: productData.discountPrice ? Number(productData.discountPrice) : undefined,
      stock: Number(productData.stock) || 10,
      sku: productData.sku || "SKU-" + Date.now(),
      category: productData.category || "General",
      authorId: productData.authorId || "",
      availability: productData.availability || "in_stock",
      isFeatured: Boolean(productData.isFeatured),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.products.push(newProduct);
    saveDB(db);
    await saveDocument("products", newProduct.id, newProduct);
    res.json(newProduct);
  });

  app.put("/api/admin/products/:id", requireAdmin, async (req, res) => {
    const index = db.products.findIndex((p) => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Product not found" });

    db.products[index] = {
      ...db.products[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    saveDB(db);
    await saveDocument("products", db.products[index].id, db.products[index]);
    res.json(db.products[index]);
  });

  app.delete("/api/admin/products/:id", requireAdmin, async (req, res) => {
    db.products = db.products.filter((p) => p.id !== req.params.id);
    saveDB(db);
    await deleteDocument("products", req.params.id);
    res.json({ message: "Product deleted" });
  });

  // ORDERS MANAGEMENT (Admin)
  app.get("/api/admin/orders", requireAdmin, (req, res) => {
    const sorted = [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(sorted);
  });

  // ACCEPT ORDER
  app.post("/api/admin/orders/:id/accept", requireAdmin, async (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const now = new Date().toISOString();
    order.orderStatus = "Accepted";
    order.acceptedAt = now;
    order.updatedAt = now;

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: "Accepted",
      timestamp: now,
      note: "Order accepted by store admin",
    });

    saveDB(db);
    await saveDocument("orders", order.id, order);
    res.json({ success: true, order, message: "Order accepted successfully" });
  });

  // REJECT ORDER
  app.post("/api/admin/orders/:id/reject", requireAdmin, async (req, res) => {
    const { rejectionReason } = req.body;
    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({ error: "Please provide a reason for rejecting this order." });
    }

    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const now = new Date().toISOString();
    order.orderStatus = "Rejected";
    order.rejectionReason = rejectionReason.trim();
    order.rejectedAt = now;
    order.updatedAt = now;

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: "Rejected",
      timestamp: now,
      note: `Order rejected: ${rejectionReason.trim()}`,
    });

    saveDB(db);
    await saveDocument("orders", order.id, order);
    res.json({ success: true, order, message: "Order rejected" });
  });

  // ADD / EDIT TRACKING
  app.post("/api/admin/orders/:id/tracking", requireAdmin, async (req, res) => {
    const { trackingId, courier, trackingUrl, shippingDate, estimatedDelivery, updateStatusToShipped } = req.body;
    if (!trackingId || !trackingId.trim()) {
      return res.status(400).json({ error: "Tracking ID is required." });
    }
    if (!courier || !courier.trim()) {
      return res.status(400).json({ error: "Courier/Shipping partner is required." });
    }

    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const now = new Date().toISOString();
    order.trackingInfo = {
      trackingId: trackingId.trim(),
      courier: courier.trim(),
      trackingUrl: trackingUrl ? trackingUrl.trim() : undefined,
      shippingDate: shippingDate || now.split("T")[0],
      estimatedDelivery: estimatedDelivery || undefined,
    };

    if (updateStatusToShipped || order.orderStatus === "Pending" || order.orderStatus === "Accepted" || order.orderStatus === "Processing") {
      order.orderStatus = "Shipped";
      order.shippedAt = now;
    }

    order.updatedAt = now;
    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: order.orderStatus,
      timestamp: now,
      note: `Tracking added via ${courier.trim()} (ID: ${trackingId.trim()})`,
    });

    saveDB(db);
    await saveDocument("orders", order.id, order);
    res.json({ success: true, order, message: "Tracking details updated" });
  });

  // REFUND ACTION
  app.post("/api/admin/orders/:id/refund", requireAdmin, async (req, res) => {
    const { refundAmount, refundNotes, refundStatus, isCompleted } = req.body;
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const now = new Date().toISOString();
    const finalRefundStatus = isCompleted ? "Refunded" : (refundStatus || "Refund Processing");
    order.refundStatus = isCompleted ? "Refunded" : "Processing";
    order.orderStatus = finalRefundStatus;
    order.refundAmount = Number(refundAmount) || order.totalAmount;
    order.refundNotes = refundNotes ? refundNotes.trim() : undefined;
    order.refundedAt = now;
    order.updatedAt = now;

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: finalRefundStatus as any,
      timestamp: now,
      note: `Refund marked as ${finalRefundStatus}: ₹${order.refundAmount}${refundNotes ? ` - ${refundNotes}` : ""}`,
    });

    saveDB(db);
    await saveDocument("orders", order.id, order);
    res.json({ success: true, order, message: `Refund updated to ${finalRefundStatus}` });
  });

  // GENERAL STATUS UPDATE
  app.put("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
    const { orderStatus, paymentStatus, refundStatus, rejectionReason, trackingInfo, notes } = req.body;
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const now = new Date().toISOString();

    if (orderStatus) {
      order.orderStatus = orderStatus;
      if (orderStatus === "Accepted" && !order.acceptedAt) order.acceptedAt = now;
      if (orderStatus === "Rejected" && !order.rejectedAt) order.rejectedAt = now;
      if (orderStatus === "Shipped" && !order.shippedAt) order.shippedAt = now;
      if (orderStatus === "Delivered" && !order.deliveredAt) order.deliveredAt = now;
      if (orderStatus === "Cancelled" && !order.cancelledAt) order.cancelledAt = now;
      if (orderStatus === "Refunded" && !order.refundedAt) order.refundedAt = now;
    }

    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (refundStatus) order.refundStatus = refundStatus;
    if (rejectionReason !== undefined) order.rejectionReason = rejectionReason;
    if (trackingInfo) order.trackingInfo = trackingInfo;

    order.updatedAt = now;

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: order.orderStatus,
      timestamp: now,
      note: notes || `Status updated to ${order.orderStatus}`,
    });

    saveDB(db);
    await saveDocument("orders", order.id, order);
    res.json({ success: true, order });
  });

  // DELETE ORDER
  app.delete("/api/admin/orders/:id", requireAdmin, async (req, res) => {
    const initialLen = db.orders.length;
    db.orders = db.orders.filter((o) => o.id !== req.params.id);
    if (db.orders.length === initialLen) {
      return res.status(404).json({ error: "Order not found" });
    }
    saveDB(db);
    await deleteDocument("orders", req.params.id);
    res.json({ message: "Order removed" });
  });

  // PAYMENTS VERIFICATION
  app.get("/api/admin/payments", requireAdmin, (req, res) => {
    const pendingPayments = db.orders.filter((o) => o.paymentMethod === "UPI" || o.paymentProof || o.paymentStatus === "PENDING_VERIFICATION");
    res.json(pendingPayments);
  });

  app.post("/api/admin/payments/:id/approve", requireAdmin, async (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const now = new Date().toISOString();
    order.paymentStatus = "PAID";
    if (order.orderStatus === "Pending" || order.orderStatus === "Payment Verification") {
      order.orderStatus = "Accepted";
      order.acceptedAt = now;
    }
    order.updatedAt = now;

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: order.orderStatus,
      timestamp: now,
      note: "UPI payment approved and verified by admin",
    });

    saveDB(db);
    await saveDocument("orders", order.id, order);
    res.json({ success: true, order });
  });

  app.post("/api/admin/payments/:id/reject", requireAdmin, async (req, res) => {
    const { adminNotes } = req.body;
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const now = new Date().toISOString();
    order.paymentStatus = "REJECTED";
    if (order.paymentProof) {
      order.paymentProof.adminNotes = adminNotes || "Payment screenshot rejected. Please upload valid proof.";
    }
    order.updatedAt = now;

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: order.orderStatus,
      timestamp: now,
      note: `Payment rejected: ${adminNotes || "Invalid receipt proof"}`,
    });

    saveDB(db);
    await saveDocument("orders", order.id, order);
    res.json({ success: true, order });
  });

  // USERS MANAGEMENT
  app.get("/api/admin/users", requireAdmin, (req, res) => {
    const usersWithoutPass = db.users.map(({ passwordHash, ...u }) => u);
    res.json(usersWithoutPass);
  });

  app.put("/api/admin/users/:id/role", requireAdmin, async (req, res) => {
    const index = db.users.findIndex((u) => u.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "User not found" });

    db.users[index].role = req.body.role === "ADMIN" ? "ADMIN" : "USER";
    saveDB(db);
    await saveDocument("users", db.users[index].id, db.users[index]);

    const { passwordHash, ...userWithoutPass } = db.users[index];
    res.json(userWithoutPass);
  });

  // CATEGORIES & TAGS
  app.post("/api/admin/categories", requireAdmin, async (req, res) => {
    const { name, description } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newCat = { id: "cat_" + Date.now(), name, slug, description: description || "" };
    db.categories.push(newCat);
    saveDB(db);
    await saveDocument("metadata", "categories", { items: db.categories });
    res.json(newCat);
  });

  app.delete("/api/admin/categories/:id", requireAdmin, async (req, res) => {
    db.categories = db.categories.filter((c) => c.id !== req.params.id);
    saveDB(db);
    await saveDocument("metadata", "categories", { items: db.categories });
    res.json({ message: "Category deleted" });
  });

  app.post("/api/admin/tags", requireAdmin, async (req, res) => {
    const { name } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newTag = { id: "tag_" + Date.now(), name, slug };
    db.tags.push(newTag);
    saveDB(db);
    await saveDocument("metadata", "tags", { items: db.tags });
    res.json(newTag);
  });

  app.delete("/api/admin/tags/:id", requireAdmin, async (req, res) => {
    db.tags = db.tags.filter((t) => t.id !== req.params.id);
    saveDB(db);
    await saveDocument("metadata", "tags", { items: db.tags });
    res.json({ message: "Tag deleted" });
  });

  // COMMENTS MODERATION
  app.get("/api/admin/comments", requireAdmin, (req, res) => {
    res.json(db.comments);
  });

  app.put("/api/admin/comments/:id", requireAdmin, async (req, res) => {
    const index = db.comments.findIndex((c) => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Comment not found" });

    db.comments[index].status = req.body.status;
    saveDB(db);
    await saveDocument("comments", db.comments[index].id, db.comments[index]);
    res.json(db.comments[index]);
  });

  app.delete("/api/admin/comments/:id", requireAdmin, async (req, res) => {
    db.comments = db.comments.filter((c) => c.id !== req.params.id);
    saveDB(db);
    await deleteDocument("comments", req.params.id);
    res.json({ message: "Comment deleted" });
  });

  // ==========================================
  // VITE DEV MIDDLEWARE & PRODUCTION SERVING
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

    return app;
}

export { startServer };

if (!process.env.VERCEL) {
  startServer()
    .then((app) => {
      app.listen(PORT, "0.0.0.0", () => {
        console.log(`Ink & Pages Server running at http://localhost:${PORT}`);
      });
    })
    .catch(console.error);
}

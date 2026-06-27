import fs from "fs/promises";
import path from "path";

export async function deleteFile(fileOrPath?: string | null) {
  if (!fileOrPath) return;

  try {
    const uploadsDir = path.resolve(process.cwd(), "uploads"); // match multer destination
    let filePath: string;

    // If just filename, prepend uploads directory
    if (!fileOrPath.includes("/") && !fileOrPath.includes("\\")) {
      filePath = path.join(uploadsDir, fileOrPath);
    } else {
      filePath = path.resolve(process.cwd(), fileOrPath);
    }

    // Safety check
    if (filePath === uploadsDir) return;

    // Check if file exists and delete
    await fs.access(filePath);
    await fs.unlink(filePath);

    console.log("✅ File deleted:", filePath);
  } catch (err) {
    console.error("❌ File delete error:", err);
  }
}
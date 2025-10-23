#!/usr/bin/env node
import { readdir, stat, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(fullPath);
    } else if (entry.isFile()) {
      yield fullPath;
    }
  }
}

function guessContentType(filename) {
  if (filename.endsWith(".pdf")) return "application/pdf";
  if (filename.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

async function main() {
  const bucket = process.env.TEMPLATES_BUCKET;
  if (!bucket) {
    throw new Error("Set TEMPLATES_BUCKET with the name of the templates bucket.");
  }
  const region = process.env.AWS_REGION || "us-east-1";
  const sourceDir = process.env.TEMPLATES_SOURCE_DIR
    ? path.resolve(process.env.TEMPLATES_SOURCE_DIR)
    : path.resolve(__dirname, "..", "templates-source");

  const exists = await stat(sourceDir).then(() => true).catch(() => false);
  if (!exists) {
    throw new Error(`Source directory not found: ${sourceDir}`);
  }

  const client = new S3Client({ region });
  const uploaded = [];

  for await (const filePath of walk(sourceDir)) {
    const relativeKey = path.relative(sourceDir, filePath).replace(/\\/g, "/");
    const key = `templates/${relativeKey}`;
    const body = await readFile(filePath);
    const contentType = guessContentType(filePath);
    await client.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }));
    uploaded.push(key);
    console.log("uploaded", key);
  }

  console.log(`Done. Uploaded ${uploaded.length} object(s) to s3://${bucket}/templates/`);
}

main().catch((error) => {
  console.error("Failed to sync templates:", error);
  process.exitCode = 1;
});

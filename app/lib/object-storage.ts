import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_CREATION_TYPES = new Set(["image/jpeg", "video/mp4", "video/webm"]);

export class StorageNotConfiguredError extends Error {}

function storageConfig() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    throw new StorageNotConfiguredError(
      "Cloud storage is not configured. Set the R2 account, bucket, and access keys.",
    );
  }
  return {
    bucket,
    client: new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    }),
  };
}

export function isAllowedCreationType(contentType: string) {
  return ALLOWED_CREATION_TYPES.has(contentType);
}

export function maxMediaBytes() {
  return MAX_FILE_SIZE;
}

export async function createUploadUrl(
  key: string,
  contentType: string,
  metadata: Record<string, string>,
  contentLength?: number,
) {
  const { bucket, client } = storageConfig();
  const headers = {
    "Content-Type": contentType,
    ...Object.fromEntries(
      Object.entries(metadata).map(([name, value]) => [`x-amz-meta-${name}`, value]),
    ),
  };
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    Metadata: metadata,
    ...(contentLength ? { ContentLength: contentLength } : {}),
  });
  return {
    uploadUrl: await getSignedUrl(client, command, { expiresIn: 300 }),
    headers,
  };
}

export async function inspectObject(key: string) {
  const { bucket, client } = storageConfig();
  const result = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  return {
    size: result.ContentLength ?? 0,
    contentType: result.ContentType ?? "",
    metadata: result.Metadata ?? {},
  };
}

export async function hasPngSignature(key: string) {
  const { bucket, client } = storageConfig();
  const result = await client.send(new GetObjectCommand({
    Bucket: bucket,
    Key: key,
    Range: "bytes=0-7",
  }));
  const bytes = await result.Body?.transformToByteArray();
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  return Boolean(bytes && signature.every((value, index) => bytes[index] === value));
}

export async function createDownloadUrl(
  key: string,
  disposition: "inline" | "attachment" = "inline",
  filename?: string,
) {
  const { bucket, client } = storageConfig();
  const contentDisposition = filename
    ? `${disposition}; filename="${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}"`
    : disposition;
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
      ResponseContentDisposition: contentDisposition,
    }),
    { expiresIn: 300 },
  );
}

export async function deleteStoredObject(key: string) {
  const { bucket, client } = storageConfig();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

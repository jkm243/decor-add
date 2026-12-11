import { v2 as cloudinary } from "cloudinary";

export type CloudinaryResourceType = "image" | "video";

export class CloudinaryNotConfiguredError extends Error {}

export function getCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new CloudinaryNotConfiguredError(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
  return { client: cloudinary, cloudName, apiKey, apiSecret };
}

export function getOptimizedMediaUrl(
  publicId: string,
  resourceType: CloudinaryResourceType,
) {
  const { client } = getCloudinary();
  return client.url(publicId, {
    secure: true,
    resource_type: resourceType,
    transformation: [
      { fetch_format: "auto", quality: "auto", width: 800, crop: "limit" },
    ],
  });
}

export function getVideoPosterUrl(publicId: string) {
  const { client } = getCloudinary();
  return client.url(publicId, {
    secure: true,
    resource_type: "video",
    format: "jpg",
    transformation: [
      { fetch_format: "auto", quality: "auto", width: 800, crop: "limit", start_offset: 0 },
    ],
  });
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: CloudinaryResourceType,
) {
  const { client } = getCloudinary();
  const result = await client.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: "upload",
    invalidate: true,
  });
  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error(`Cloudinary deletion failed: ${result.result}`);
  }
}

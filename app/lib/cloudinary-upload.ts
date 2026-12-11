"use client";

import { readJsonResponse } from "@/app/lib/read-json-response";

type CloudinaryUploadSignature = {
  api_key: string;
  cloud_name: string;
  folder: string;
  overwrite: boolean;
  public_id: string;
  signature: string;
  timestamp: number;
};

export async function uploadToCloudinary(
  file: Blob,
  signature: CloudinaryUploadSignature,
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signature.api_key);
  formData.append("timestamp", String(signature.timestamp));
  formData.append("folder", signature.folder);
  formData.append("public_id", signature.public_id);
  formData.append("overwrite", String(signature.overwrite));
  formData.append("signature", signature.signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloud_name)}/auto/upload`,
    { method: "POST", body: formData },
  );
  const result = await readJsonResponse<{
    public_id?: unknown;
    error?: { message?: string };
  }>(response);
  if (!response.ok || typeof result.public_id !== "string") {
    throw new Error(result.error?.message ?? "Le téléversement Cloudinary a échoué.");
  }
  return { publicId: result.public_id };
}

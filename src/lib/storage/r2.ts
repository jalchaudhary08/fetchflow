import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function getR2Client(): { client: S3Client; bucket: string } | null {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    return null;
  }

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  return { client, bucket };
}

export async function createPresignedUploadUrl(params: {
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
}): Promise<{ url: string } | null> {
  const r2 = getR2Client();
  if (!r2) return null;

  const command = new PutObjectCommand({
    Bucket: r2.bucket,
    Key: params.storageKey,
    ContentType: params.mimeType,
    ContentLength: params.sizeBytes,
  });

  const url = await getSignedUrl(r2.client, command, { expiresIn: 180 });
  return { url };
}

export async function createPresignedDownloadUrl(params: {
  storageKey: string;
  downloadFilename?: string;
}): Promise<{ url: string } | null> {
  const r2 = getR2Client();
  if (!r2) return null;

  const command = new GetObjectCommand({
    Bucket: r2.bucket,
    Key: params.storageKey,
    ResponseContentDisposition: params.downloadFilename
      ? `attachment; filename="${params.downloadFilename.replace(/"/g, "")}"`
      : undefined,
  });

  const url = await getSignedUrl(r2.client, command, { expiresIn: 120 });
  return { url };
}

export async function fetchObjectBuffer(storageKey: string): Promise<Buffer | null> {
  const r2 = getR2Client();
  if (!r2) return null;

  const res = await r2.client.send(
    new GetObjectCommand({ Bucket: r2.bucket, Key: storageKey })
  );
  if (!res.Body) return null;
  const bytes = await res.Body.transformToByteArray();
  return Buffer.from(bytes);
}

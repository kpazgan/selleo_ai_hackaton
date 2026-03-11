import { mkdirSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import crypto from 'node:crypto'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import sharp from 'sharp'

type UploadResult = {
  photoUrl: string
}

const endpoint = process.env.RUSTFS_ENDPOINT
const region = process.env.RUSTFS_REGION ?? 'auto'
const bucket = process.env.RUSTFS_BUCKET
const accessKeyId = process.env.RUSTFS_ACCESS_KEY
const secretAccessKey = process.env.RUSTFS_SECRET_KEY
const publicBaseUrl = process.env.RUSTFS_PUBLIC_URL

const hasRustFsConfig =
  Boolean(endpoint) &&
  Boolean(bucket) &&
  Boolean(accessKeyId) &&
  Boolean(secretAccessKey)

const s3Client = hasRustFsConfig
  ? new S3Client({
      endpoint,
      region,
      forcePathStyle: true,
      credentials: {
        accessKeyId: accessKeyId!,
        secretAccessKey: secretAccessKey!,
      },
    })
  : null

function getContentType(file: File) {
  if (file.type) {
    return file.type
  }
  return 'application/octet-stream'
}

export async function uploadMenuPhoto(params: {
  menuId: string
  file: File
}): Promise<UploadResult> {
  const { menuId, file } = params
  const fileBuffer = Buffer.from(await file.arrayBuffer())
  const convertedBuffer = await sharp(fileBuffer)
    .resize({
      width: 1600,
      height: 1600,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer()

  const key = `uploads/menus/${menuId}/${crypto.randomUUID()}.webp`

  if (s3Client && bucket) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: convertedBuffer,
        ContentType: 'image/webp',
        Metadata: {
          sourceContentType: getContentType(file),
        },
      }),
    )

    if (publicBaseUrl) {
      return {
        photoUrl: `${publicBaseUrl.replace(/\/$/, '')}/${key}`,
      }
    }

    const sanitizedEndpoint = endpoint!.replace(/\/$/, '')
    return {
      photoUrl: `${sanitizedEndpoint}/${bucket}/${key}`,
    }
  }

  const targetPath = resolve(process.cwd(), 'public', key)
  mkdirSync(dirname(targetPath), { recursive: true })
  await writeFile(targetPath, convertedBuffer)

  return {
    photoUrl: join('/', key).replace(/\\/g, '/'),
  }
}

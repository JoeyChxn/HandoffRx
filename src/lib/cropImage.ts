export interface PixelArea {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Crops `file` to `area` (in source-image pixels) and scales it to a
 * `size`×`size` square. Keeps PNG/WebP (transparency); everything else becomes JPEG.
 * Photos from phones are rotated by their EXIF orientation first, matching what
 * the cropper showed.
 */
export async function cropToSquare(file: File, area: PixelArea, size = 512): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not process this image.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, area.x, area.y, area.width, area.height, 0, 0, size, size)
  bitmap.close()

  const type = file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg'
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9))
  if (!blob) throw new Error('Your browser could not process this image.')

  const extension = type.split('/')[1].replace('jpeg', 'jpg')
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image'
  return new File([blob], `${baseName}-${size}.${extension}`, { type })
}

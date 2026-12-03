export interface PixelArea {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Crops `file` to `area` (in source-image pixels) and scales it to a
 * `size`×`size` square. `area` may extend past the image (zoomed out): that part
 * becomes padding, white for JPEG and transparent for PNG/WebP.
 * Keeps PNG/WebP; everything else becomes JPEG.
 * Photos from phones are rotated by their EXIF orientation first, matching what
 * the cropper showed.
 */
export async function cropToSquare(file: File, area: PixelArea, size = 512): Promise<File> {
  const type = outputType(file)
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not process this image.')

  if (type === 'image/jpeg') {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, size, size)
  }
  // Place the whole image relative to the crop square instead of using a source
  // rectangle, so areas outside the image are handled the same in every browser.
  const scale = size / area.width
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, -area.x * scale, -area.y * scale, bitmap.width * scale, bitmap.height * scale)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9))
  if (!blob) throw new Error('Your browser could not process this image.')

  const extension = type.split('/')[1].replace('jpeg', 'jpg')
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image'
  return new File([blob], `${baseName}-${size}.${extension}`, { type })
}

/** PNG and WebP keep transparency; everything else is saved as JPEG. */
export function outputType(file: File) {
  return file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg'
}

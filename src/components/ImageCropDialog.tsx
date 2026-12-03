import { useEffect, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { Alert, Button, cx, Dialog, Icon, ROUNDED_AVATAR_RADIUS, Slider, Typography } from '../design-system'
import { cropToSquare, outputType } from '../lib/cropImage'
import styles from './ImageCropDialog.module.css'

/** Zoom 1 = the photo just fills the guide. Above that zooms in. */
const FILL_ZOOM = 1
const MAX_ZOOM = 4
/**
 * How far out you can zoom: to half the size at which the whole photo fits in
 * the guide. Leaves room around any photo, however tall or wide.
 */
const ZOOM_OUT_FACTOR = 0.5

export interface ImageCropDialogProps {
  /** The picked image. The dialog is open while this is set. */
  file: File | null
  title?: string
  /** `round` for profile pictures, `square` for logos. The output is always square. */
  shape?: 'round' | 'square'
  /** Output width and height in px. */
  size?: number
  /** True while the cropped file is uploading; locks the dialog. */
  saving?: boolean
  /** Upload or validation error to show in the dialog. */
  error?: string
  onCancel(): void
  onConfirm(cropped: File): void
}

/** Drag to position, zoom to fit, save: always produces a square image. */
export function ImageCropDialog({
  file,
  title = 'Adjust picture',
  shape = 'round',
  size = 512,
  saving,
  error,
  onCancel,
  onConfirm,
}: ImageCropDialogProps) {
  return (
    <Dialog
      open={!!file}
      onClose={onCancel}
      title={title}
      disableClose={saving}
    >
      {/* Keyed by file so each new pick starts centred at zoom 1. */}
      {file && (
        <CropEditor
          key={`${file.name}-${file.size}-${file.lastModified}`}
          file={file}
          shape={shape}
          size={size}
          saving={saving}
          error={error}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      )}
    </Dialog>
  )
}

function CropEditor({
  file,
  shape,
  size,
  saving,
  error,
  onCancel,
  onConfirm,
}: Required<Pick<ImageCropDialogProps, 'shape' | 'size'>> &
  Pick<ImageCropDialogProps, 'saving' | 'error' | 'onCancel' | 'onConfirm'> & { file: File }) {
  const [imageUrl, setImageUrl] = useState<string>()
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(FILL_ZOOM)
  // Set once the photo loads: short side / long side (1 for a square photo).
  const [fitZoom, setFitZoom] = useState(1)
  const minZoom = fitZoom * ZOOM_OUT_FACTOR
  const transparent = outputType(file) !== 'image/jpeg'
  const [area, setArea] = useState<Area>()
  const [processing, setProcessing] = useState(false)
  const [processError, setProcessError] = useState<string>()

  // Object URL for the preview; released when the file changes or the dialog closes.
  useEffect(() => {
    const url = URL.createObjectURL(file)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImageUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  async function save() {
    if (!area) return
    setProcessError(undefined)
    setProcessing(true)
    try {
      onConfirm(await cropToSquare(file, area, size))
    } catch (e) {
      setProcessError((e as Error).message)
    } finally {
      setProcessing(false)
    }
  }

  const busy = processing || saving
  const message = processError ?? error

  return (
    <>
      {/* Background shows what fills any space around the photo when zoomed out. */}
      <div className={cx(styles.stage, transparent ? styles.transparentBg : styles.whiteBg)}>
        {imageUrl && (
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            minZoom={minZoom}
            maxZoom={MAX_ZOOM}
            // Below "fill", the photo must be free to sit inside the guide with space
            // around it; above it, keep the guide covered so there are no gaps.
            restrictPosition={zoom >= FILL_ZOOM}
            onMediaLoaded={(m) =>
              setFitZoom(Math.min(m.naturalWidth, m.naturalHeight) / Math.max(m.naturalWidth, m.naturalHeight))
            }
            aspect={1}
            cropShape={shape === 'round' ? 'round' : 'rect'}
            showGrid={false}
            objectFit="cover"
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
            classes={{ cropAreaClassName: styles.cropArea }}
            style={
              shape === 'square'
                ? { cropAreaStyle: { borderRadius: `${ROUNDED_AVATAR_RADIUS * 100}%` } }
                : undefined
            }
          />
        )}
      </div>

      <div className={styles.zoom}>
        <Icon name="zoomOut" />
        <Slider
          aria-label="Zoom"
          min={minZoom}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          disabled={busy}
          onChange={setZoom}
        />
        <Icon name="zoomIn" />
      </div>
      <Typography variant="caption" color="muted" component="p" className={styles.hint}>
        Drag to reposition. Scroll, pinch or use the slider to zoom; zoom out to fit the whole picture.
      </Typography>

      {message && (
        <Alert severity="error" className={styles.error}>
          {message}
        </Alert>
      )}

      {/* Footer lives here (not Dialog `actions`) so it can reach the crop state. */}
      <div className={styles.footer}>
        <Button variant="text" disabled={saving} onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="contained" color="primary" size="medium" loading={busy} disabled={!area} onClick={save}>
          Save
        </Button>
      </div>
    </>
  )
}

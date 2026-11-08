import { useRef, useState } from 'react'
import { useMySettings, useRemoveAvatar, useUpdateMySettings, useUploadAvatar } from '../../api/queries'
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from '../../api/endpoints'
import { ImageCropDialog } from '../../components/ImageCropDialog'
import { SettingsShell } from '../../components/settings/SettingsShell'
import {
  AutosaveTextField,
  SettingsPage,
  SettingsRow,
  SettingsSection,
} from '../../components/settings/SettingsLayout'
import styles from '../../components/settings/Settings.module.css'
import { Alert, Avatar, Button, CircularProgress, EmptyState, Select, Typography } from '../../design-system'
import { useWorkspace } from '../../workspace/useWorkspace'

/** Larger picks are fine: the cropper scales them down to 512×512 before upload. */
const PICK_MAX_BYTES = 20 * 1024 * 1024

export default function AccountSettings() {
  const ws = useWorkspace()
  const settingsQuery = useMySettings()
  const update = useUpdateMySettings()
  const upload = useUploadAvatar()
  const removeAvatar = useRemoveAvatar()
  const fileInput = useRef<HTMLInputElement>(null)
  const [pictureError, setPictureError] = useState<string>()
  // The picked file waiting to be cropped; the crop dialog is open while it's set.
  const [cropFile, setCropFile] = useState<File | null>(null)
  const s = settingsQuery.data
  const displayName = [s?.givenName, s?.familyName].filter(Boolean).join(' ') || s?.email || ''
  const locations = ws.organization?.locations ?? []

  function onPickFile(file: File | undefined) {
    if (!file) return
    setPictureError(undefined)
    if (!AVATAR_TYPES.includes(file.type)) {
      setPictureError('Choose a JPEG, PNG or WebP image.')
    } else if (file.size > PICK_MAX_BYTES) {
      setPictureError('That image is larger than 20 MB.')
    } else {
      upload.reset()
      setCropFile(file)
    }
    // Let the same file be picked again after a failure.
    if (fileInput.current) fileInput.current.value = ''
  }

  // The crop always outputs 512×512, so this is a backstop, not the usual limit.
  function onCropped(cropped: File) {
    if (cropped.size > AVATAR_MAX_BYTES) {
      setPictureError('That image is still larger than 5 MB after cropping.')
      setCropFile(null)
      return
    }
    upload.mutate(cropped, { onSuccess: () => setCropFile(null) })
  }

  const pictureBusy = upload.isPending || removeAvatar.isPending
  // Upload errors show inside the crop dialog; these are the rest.
  const pictureMessage = pictureError ?? removeAvatar.error?.message

  return (
    <SettingsShell>
      <ImageCropDialog
        file={cropFile}
        title="Adjust profile picture"
        shape="round"
        saving={upload.isPending}
        error={upload.error?.message}
        onCancel={() => setCropFile(null)}
        onConfirm={onCropped}
      />
      <SettingsPage title="Account" error={update.error}>
        {settingsQuery.isPending && (
          <EmptyState>
            <CircularProgress />
          </EmptyState>
        )}
        {settingsQuery.isError && <Alert severity="error">{settingsQuery.error.message}</Alert>}

        {s && (
          <>
            <SettingsSection>
              <SettingsRow
                label="Profile picture"
                description="JPEG, PNG or WebP. You can crop it after choosing."
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <Avatar name={displayName} src={ws.profile?.avatarUrl} size={40} />
                  <input
                    ref={fileInput}
                    type="file"
                    accept={AVATAR_TYPES.join(',')}
                    hidden
                    onChange={(e) => onPickFile(e.target.files?.[0])}
                  />
                  <Button variant="outlined" loading={upload.isPending} disabled={pictureBusy} onClick={() => fileInput.current?.click()}>
                    {ws.profile?.avatarUrl ? 'Change' : 'Upload'}
                  </Button>
                  {ws.profile?.avatarUrl && (
                    <Button variant="text" loading={removeAvatar.isPending} disabled={pictureBusy} onClick={() => removeAvatar.mutate()}>
                      Remove
                    </Button>
                  )}
                </div>
              </SettingsRow>
              {pictureMessage && <Alert severity="error">{pictureMessage}</Alert>}
              <SettingsRow
                label="Email"
                description="Used to sign in. Ask your organization admin to change it."
              >
                <Typography className={styles.readOnly}>{s.email || '—'}</Typography>
              </SettingsRow>
              <SettingsRow label="First name">
                {(labelId) => (
                  <AutosaveTextField
                    aria-labelledby={labelId}
                    autoComplete="given-name"
                    value={s.givenName}
                    onSave={(givenName) => update.mutate({ givenName })}
                  />
                )}
              </SettingsRow>
              <SettingsRow label="Last name">
                {(labelId) => (
                  <AutosaveTextField
                    aria-labelledby={labelId}
                    autoComplete="family-name"
                    value={s.familyName}
                    onSave={(familyName) => update.mutate({ familyName })}
                  />
                )}
              </SettingsRow>
            </SettingsSection>

            <SettingsSection title="Preferences">
              <SettingsRow
                label="Default location"
                description="The location selected when you sign in."
              >
                {(labelId) => (
                  <Select
                    aria-labelledby={labelId}
                    fullWidth={false}
                    className={styles.controlWide}
                    value={s.defaultLocationId ?? ''}
                    onChange={(e) => update.mutate({ defaultLocationId: e.target.value || undefined })}
                    options={[
                      { value: '', label: 'Last used' },
                      ...locations.map((l) => ({ value: l.locationId, label: l.name ?? l.locationId })),
                    ]}
                  />
                )}
              </SettingsRow>
              <SettingsRow label="Time format">
                {(labelId) => (
                  <Select
                    aria-labelledby={labelId}
                    fullWidth={false}
                    className={styles.controlNarrow}
                    value={s.timeFormat}
                    onChange={(e) => update.mutate({ timeFormat: e.target.value as '12h' | '24h' })}
                    options={[
                      { value: '12h', label: '12-hour (2:30 pm)' },
                      { value: '24h', label: '24-hour (14:30)' },
                    ]}
                  />
                )}
              </SettingsRow>
            </SettingsSection>
          </>
        )}
      </SettingsPage>
    </SettingsShell>
  )
}

import { useRef, useState } from 'react'
import { useOrganizationSettings, useUpdateOrganizationSettings } from '../../api/queries'
import { ImageCropDialog } from '../../components/ImageCropDialog'
import { SettingsShell } from '../../components/settings/SettingsShell'
import {
  AutosaveTextField,
  SettingsPage,
  SettingsRow,
  SettingsSection,
} from '../../components/settings/SettingsLayout'
import styles from '../../components/settings/Settings.module.css'
import {
  Alert,
  Avatar,
  Button,
  CircularProgress,
  EmptyState,
  Icon,
  Select,
  Switch,
  Typography,
} from '../../design-system'
import { useWorkspace } from '../../workspace/useWorkspace'

const MAX_LOGO_BYTES = 1024 * 1024
/** Larger picks are fine: the cropper scales them down to 512×512 first. */
const PICK_MAX_BYTES = 20 * 1024 * 1024
const LOGO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const timeZones = [
  { value: 'America/St_Johns', label: 'Newfoundland (St. John’s)' },
  { value: 'America/Halifax', label: 'Atlantic (Halifax)' },
  { value: 'America/Toronto', label: 'Eastern (Toronto)' },
  { value: 'America/Winnipeg', label: 'Central (Winnipeg)' },
  { value: 'America/Regina', label: 'Saskatchewan (Regina)' },
  { value: 'America/Edmonton', label: 'Mountain (Edmonton)' },
  { value: 'America/Vancouver', label: 'Pacific (Vancouver)' },
]

export default function OrganizationSettings() {
  const ws = useWorkspace()
  const organizationId = ws.organization?.organizationId ?? ''
  const settingsQuery = useOrganizationSettings(organizationId, ws.organization?.name)
  const update = useUpdateOrganizationSettings(organizationId)
  const fileInput = useRef<HTMLInputElement>(null)
  const [logoError, setLogoError] = useState<string>()
  // The picked file waiting to be cropped; the crop dialog is open while it's set.
  const [cropFile, setCropFile] = useState<File | null>(null)
  const s = settingsQuery.data

  function onLogoPicked(file?: File) {
    setLogoError(undefined)
    if (!file) return
    if (!LOGO_TYPES.includes(file.type)) {
      setLogoError('Choose a JPEG, PNG or WebP image.')
    } else if (file.size > PICK_MAX_BYTES) {
      setLogoError('That image is larger than 20 MB.')
    } else {
      setCropFile(file)
    }
  }

  function onCropped(cropped: File) {
    if (cropped.size > MAX_LOGO_BYTES) {
      setLogoError('Logo must be 1 MB or smaller after cropping.')
      setCropFile(null)
      return
    }
    // Mock: store as a data URL. The real API will take an upload instead.
    const reader = new FileReader()
    reader.onload = () => {
      update.mutate({ logoUrl: reader.result as string })
      setCropFile(null)
    }
    reader.readAsDataURL(cropped)
  }

  return (
    <SettingsShell>
      <ImageCropDialog
        file={cropFile}
        title="Adjust logo"
        shape="square"
        onCancel={() => setCropFile(null)}
        onConfirm={onCropped}
      />
      <SettingsPage title="General" error={update.error}>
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
                label="Logo"
                description={
                  logoError ? (
                    <Typography variant="caption" color="danger" role="alert">
                      {logoError}
                    </Typography>
                  ) : (
                    'JPEG, PNG or WebP. You can crop it after choosing.'
                  )
                }
              >
                {s.logoUrl ? (
                  <img src={s.logoUrl} alt="" width={36} height={36} style={{ flex: 'none', borderRadius: 8, objectFit: 'cover' }} />
                ) : (
                  <Avatar name={s.name} size={36} />
                )}
                <Button startIcon={<Icon name="upload" size={14} />} onClick={() => fileInput.current?.click()}>
                  Upload
                </Button>
                {s.logoUrl && (
                  <Button variant="text" color="danger" onClick={() => update.mutate({ logoUrl: undefined })}>
                    Remove
                  </Button>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept={LOGO_TYPES.join(',')}
                  className={styles.hiddenInput}
                  onChange={(e) => {
                    onLogoPicked(e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
              </SettingsRow>
              <SettingsRow label="Name">
                {(labelId) => (
                  <AutosaveTextField
                    aria-labelledby={labelId}
                    required
                    value={s.name}
                    onSave={(name) => update.mutate({ name })}
                  />
                )}
              </SettingsRow>
              <SettingsRow label="Contact email" description="Shown to staff who need help with their account.">
                {(labelId) => (
                  <AutosaveTextField
                    aria-labelledby={labelId}
                    type="email"
                    placeholder="admin@pharmacy.ca"
                    value={s.contactEmail}
                    onSave={(contactEmail) => update.mutate({ contactEmail })}
                  />
                )}
              </SettingsRow>
              <SettingsRow label="Phone">
                {(labelId) => (
                  <AutosaveTextField
                    aria-labelledby={labelId}
                    type="tel"
                    placeholder="(416) 555-0123"
                    value={s.phone}
                    onSave={(phone) => update.mutate({ phone })}
                  />
                )}
              </SettingsRow>
            </SettingsSection>

            <SettingsSection title="Time & region">
              <SettingsRow
                label="Time zone"
                description="Used for shift times, reminders and alert timestamps."
              >
                {(labelId) => (
                  <Select
                    aria-labelledby={labelId}
                    fullWidth={false}
                    className={styles.controlWide}
                    value={s.timeZone}
                    onChange={(e) => update.mutate({ timeZone: e.target.value })}
                    options={timeZones}
                  />
                )}
              </SettingsRow>
              <SettingsRow
                label="Data region"
                description="Where your organization's data is stored. Set at creation and can't be changed."
              >
                <Typography className={styles.readOnly}>{s.dataRegion}</Typography>
              </SettingsRow>
            </SettingsSection>
          </>
        )}
      </SettingsPage>
    </SettingsShell>
  )
}

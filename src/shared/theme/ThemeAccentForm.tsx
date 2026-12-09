import { useState } from 'react'
import { useCopy } from '../i18n/i18n'
import { Button, Feedback, Field } from '../ui/Primitives'
import { isThemeColor } from './theme'

export function ThemeAccentForm({ value, onChange }: { value: string; onChange: (accent: string) => void }) {
  const [draft, setDraft] = useState(value)
  const [invalid, setInvalid] = useState(false)
  const { t } = useCopy()

  return <>
    <form className="hc-theme-actions" onSubmit={(event) => {
      event.preventDefault()
      const hex = draft.trim()
      const valid = isThemeColor(hex)
      setInvalid(!valid)
      if (valid) onChange(hex)
    }}>
      <Field label={t('schoolAccent')} value={draft} placeholder="#d7f678" maxLength={7}
        hint={t('sixDigitHexColor')}
        error={invalid ? t('enterAColorSuchAsD7f678') : undefined}
        onChange={(event) => { setDraft(event.target.value); setInvalid(false) }} />
      <Button variant="primary" type="submit">{t('applyColor')}</Button>
      <Button onClick={() => { setDraft(''); setInvalid(false); onChange('') }}>{t('reset')}</Button>
    </form>
    {value && <Feedback status="success" title={t('previewColorApplied')} detail={value} />}
  </>
}

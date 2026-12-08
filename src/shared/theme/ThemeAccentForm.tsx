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
      <Field label={t('School accent', 'বিদ্যালয়ের অ্যাকসেন্ট রং')} value={draft} placeholder="#d7f678" maxLength={7}
        hint={t('Six-digit hex color', 'ছয় অক্ষরের হেক্স রং')}
        error={invalid ? t('Enter a color such as #d7f678.', '#d7f678-এর মতো একটি রং লিখুন।') : undefined}
        onChange={(event) => { setDraft(event.target.value); setInvalid(false) }} />
      <Button variant="primary" type="submit">{t('Apply color', 'রং প্রয়োগ করুন')}</Button>
      <Button onClick={() => { setDraft(''); setInvalid(false); onChange('') }}>{t('Reset', 'পুনরায় সেট করুন')}</Button>
    </form>
    {value && <Feedback status="success" title={t('Preview color applied', 'নমুনার রং প্রয়োগ হয়েছে')} detail={value} />}
  </>
}

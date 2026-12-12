import { useState } from 'react'
import { Icon } from '../../shared/ui/Icon'

export function RosterPhoto({ src, teacher = false }: { src?: string; teacher?: boolean }) {
  const [failed, setFailed] = useState(false)
  return <span className="roster-photo" aria-hidden="true">
    {src && !failed
      ? <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
      : <Icon name={teacher ? 'users' : 'student'} size={22} />}
  </span>
}

import { useQuery } from '@tanstack/react-query'
import logo from '../../assets/HelloCampus.svg?no-inline'
import { demoContextAdapter, demoTenantId } from '../adapters/demo-context'
import { platformBrand } from '../platform/brand'
import type { ScaffoldMessages } from '../shared/messages'

export default function ScaffoldScreen({ copy }: { copy: ScaffoldMessages }) {
  const context = useQuery({
    queryKey: ['demo-context', demoTenantId],
    queryFn: demoContextAdapter.load,
  })

  return (
    <div className="scaffold-content">
      <img className="brand-logo" src={logo} width={1191} height={249} alt={platformBrand.name} />
      <h1>{copy.heading}</h1>
      {context.isPending && <p role="status">{copy.loading}</p>}
      {context.isError && <p role="alert">{copy.loadError}</p>}
      {context.data?.mode === 'demo' && <p>{copy.description}</p>}
    </div>
  )
}

import { PRODUCT_NAME, REFERENCE_TYPES } from '@socialkit/shared'
import { Placeholder } from '@socialkit/ui'

// Temporary popup. The real capture popup comes after wireframes are approved.
export default function App() {
  return (
    <Placeholder
      title={`${PRODUCT_NAME}: extension`}
      subtitle={`Setup works. ${REFERENCE_TYPES.length} reference types loaded from the shared package.`}
    />
  )
}

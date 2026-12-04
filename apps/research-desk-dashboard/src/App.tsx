import { PRODUCT_NAME, REFERENCE_TYPES } from '@socialkit/shared'
import { Placeholder } from '@socialkit/ui'

// Temporary screen. Real dashboard screens come after wireframes are approved.
export default function App() {
  return (
    <Placeholder
      title={`${PRODUCT_NAME}: dashboard`}
      subtitle={`Setup works. ${REFERENCE_TYPES.length} reference types loaded from the shared package.`}
    />
  )
}

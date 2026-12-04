import { REFERENCE_TYPE_GROUPS } from '@socialkit/shared'

// <option>s for a reference-type dropdown, under group headings
// (Social media, Creative, ...). Put inside a <select>.
export function TypeOptions() {
  return (
    <>
      {REFERENCE_TYPE_GROUPS.map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.types.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  )
}

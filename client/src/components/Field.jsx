import { useId } from 'react'

// Label + control with proper htmlFor/id association (accessibility).
export default function Field({ label, children }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  )
}

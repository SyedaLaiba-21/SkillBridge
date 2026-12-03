import { capitalize } from '../utils/format'

export default function StatusPill({ status }) {
  return <span className={`pill pill-${status}`}>{capitalize(status)}</span>
}

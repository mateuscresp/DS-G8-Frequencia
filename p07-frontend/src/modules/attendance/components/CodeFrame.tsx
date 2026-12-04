import type { Call } from '../../../attendance'
import { timeLeft } from '../../../attendance'

export default function CodeFrame({ call, now }: { call: Call; now: number }) {
  const total = call.code.length
  const duration = call.expiresAt - call.openedAt
  const valid = !call.closedAt && now < call.expiresAt && duration > 0 && total > 0
  if (!valid) return <strong>—</strong>

  const index = Math.min(total - 1, Math.max(0, Math.floor((now - call.openedAt) * total / duration)))
  const nextAt = call.openedAt + (index + 1) * duration / total
  return <div className="code-frame">
    <strong aria-label={`Caractere ${index + 1} de ${total}: ${call.code[index]}`}>{call.code[index]}</strong>
    <span>Caractere {index + 1} de {total} · próximo em {timeLeft(nextAt, now)}</span>
  </div>
}
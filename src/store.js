export const N = 24
const KEY = 'cajitas-sorpresa-v1'

export const hoy = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const fechaCorta = iso => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '')
}
export const faltante = () => {
  const a = new Date(), m = new Date(a)
  m.setHours(24, 0, 0, 0)
  const s = Math.max(0, Math.floor((m - a) / 1000))
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':')
}
export function revolver() {
  const a = Array.from({ length: N }, (_, i) => i + 1)
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function cargar() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && Array.isArray(s.orden) && s.orden.length === N && s.abiertas && typeof s.abiertas === 'object') return s
  } catch (e) {}
  return { orden: revolver(), abiertas: {}, sonido: true }
}
export function guardar(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) {}
}

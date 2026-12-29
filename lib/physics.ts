export type Trial = 'cruise' | 'fast' | 'high' | 'brake' | 'speedup'
export const trials: Trial[] = ['cruise','fast','high','brake','speedup']
export const duration = (trial: Trial, g=9.8) => (trial === 'high' ? 1.25 : 1) * 9.8 / g
export const velocity = (trial: Trial) => trial === 'fast' ? 5 : 3
export const gravity = 9.8

// Metres and seconds. The ball returns to the launch height at t = T.
// Both proposed laws share gravity. B additionally constrains x to the cart.
export function sample(trial: Trial, seconds: number, g=gravity) {
  if (!Number.isFinite(seconds)) throw new RangeError('Time must be finite')
  const T = duration(trial,g)
  const t = Math.max(0, Math.min(T, seconds))
  const ball = velocity(trial) * t
  let cart = ball
  if (trial === 'brake') {
    // Brake from 3 m/s to rest at -6 m/s² between 0.25 s and 0.75 s.
    const elapsed = Math.min(0.5, Math.max(0,t-0.25))
    cart = 3 * Math.min(t,0.25) + 3 * elapsed - 3 * elapsed ** 2
  } else if (trial === 'speedup') {
    cart += t * t // 2 m/s² forward, starting at launch
  }
  return {t, height: g * t * (T-t) / 2, cart, a: ball, b: cart, gap: Math.abs(ball-cart)}
}

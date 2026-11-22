let lenisInstance = null

export const setLenisInstance = (lenis) => {
  lenisInstance = lenis
}

export const scrollToTarget = (target, options = {}) => {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, options)
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: options.immediate ? 'auto' : 'smooth' })
  } else if (target instanceof Element) {
    target.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth', block: 'start' })
  }
}

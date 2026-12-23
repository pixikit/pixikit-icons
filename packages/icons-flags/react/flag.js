'use client'
import { createElement, forwardRef, useEffect, useState } from 'react'
import { FRAMES } from './engine/flags.js'
import { loaders } from './flag-loaders.js'

const loaded = new Map()
const warned = new Set()
let dev = false
try {
  dev = process.env.NODE_ENV !== 'production'
} catch {}

// A flag by country code; its module is fetched on first use, so the others never reach the page.
export const Flag = forwardRef(function Flag({ code, ...rest }, ref) {
  const key = String(code ?? '').toLowerCase()
  const load = Object.hasOwn(loaders, key) ? loaders[key] : undefined
  const [, update] = useState(0)

  useEffect(() => {
    if (!load || loaded.has(key)) return
    let live = true
    load().then((module) => {
      loaded.set(key, module[`Flag${key.toUpperCase()}`])
      if (live) update((n) => n + 1)
    })
    return () => {
      live = false
    }
  }, [key, load])

  if (!load) {
    if (dev && !warned.has(key)) {
      warned.add(key)
      console.warn(`PixiKit Flag: no flag for code "${code}"`)
    }
    return null
  }
  const Component = loaded.get(key)
  if (Component) return createElement(Component, { ...rest, ref })
  const { frame = '4:3', size = 24, className, style } = rest
  const box = FRAMES[frame] ?? FRAMES['4:3']
  return createElement('span', { 'aria-hidden': true, className, style: { display: 'inline-block', flexShrink: 0, width: (size * box.width) / box.height, height: size, ...style } })
})
Flag.displayName = 'Flag'

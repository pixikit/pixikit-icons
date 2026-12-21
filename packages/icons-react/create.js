'use client'
import { createContext, createElement, forwardRef, useContext, useId, useMemo } from 'react'
import { svgParts } from './engine/marks.js'
import { renderIcon } from './engine/stroke.js'

const Defaults = createContext({})

export function IconDefaults({ size, children }) {
  const value = useMemo(() => ({ size }), [size])
  return createElement(Defaults.Provider, { value }, children)
}

export function createIcon(master) {
  const Icon = forwardRef(function Icon({ corners, size, color, sparkColor, strokeWidth, title, ...rest }, ref) {
    const id = useId().replace(/[^\w-]/g, '')
    const defaults = useContext(Defaults)
    const { attrs, inner } = svgParts(renderIcon(master, { corners, size: size ?? defaults.size, color, sparkColor, strokeWidth, title, id: `pk-${master.name}-${id}` }))
    return createElement('svg', { ...attrs, ...rest, ref, dangerouslySetInnerHTML: { __html: inner } })
  })
  Icon.displayName = master.name
  return Icon
}

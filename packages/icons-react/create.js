import { createElement, forwardRef } from 'react'
import { svgParts } from './engine/marks.js'
import { renderIcon } from './engine/stroke.js'

export function createIcon(master) {
  const Icon = forwardRef(function Icon({ corners, size, color, strokeWidth, title, ...rest }, ref) {
    const { attrs, inner } = svgParts(renderIcon(master, { corners, size, color, strokeWidth, title }))
    return createElement('svg', { ...attrs, ...rest, ref, dangerouslySetInnerHTML: { __html: inner } })
  })
  Icon.displayName = master.name
  return Icon
}

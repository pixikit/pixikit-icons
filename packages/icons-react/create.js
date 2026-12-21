import { createElement, forwardRef, useId } from 'react'
import { svgParts } from './engine/marks.js'
import { renderIcon } from './engine/stroke.js'

export function createIcon(master) {
  const Icon = forwardRef(function Icon({ corners, size, color, sparkColor, strokeWidth, title, ...rest }, ref) {
    const id = useId().replace(/[^\w-]/g, '')
    const { attrs, inner } = svgParts(renderIcon(master, { corners, size, color, sparkColor, strokeWidth, title, id: `pk-${master.name}-${id}` }))
    return createElement('svg', { ...attrs, ...rest, ref, dangerouslySetInnerHTML: { __html: inner } })
  })
  Icon.displayName = master.name
  return Icon
}

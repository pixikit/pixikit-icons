import { createElement, forwardRef, useId } from 'react'
import { renderFlag } from './engine/flags.js'
import { svgParts } from './engine/marks.js'

export function createFlag(master) {
  const Flag = forwardRef(function Flag({ frame, size, radius, border, title, ...rest }, ref) {
    const id = useId().replace(/[^\w-]/g, '')
    const { attrs, inner } = svgParts(renderFlag(master, { frame, size, radius, border, title, id: `pk-flag-${master.name}-${id}` }))
    return createElement('svg', { ...attrs, ...rest, ref, dangerouslySetInnerHTML: { __html: inner } })
  })
  Flag.displayName = `flag-${master.name}`
  return Flag
}

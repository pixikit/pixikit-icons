import { createElement, forwardRef } from 'react'
import { renderMark, svgParts } from './engine/marks.js'

export function createMark(master) {
  const Mark = forwardRef(function Mark({ size, color, title, ...rest }, ref) {
    const { attrs, inner } = svgParts(renderMark(master, { size, color, title }))
    return createElement('svg', { ...attrs, ...rest, ref, dangerouslySetInnerHTML: { __html: inner } })
  })
  Mark.displayName = master.name
  return Mark
}

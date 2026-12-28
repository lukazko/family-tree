// Rules about unions shared by everything that changes them.
import type { Child, Union } from './types'

export function freshUnionId(unions: Union[], newId: () => string): string {
  let id = newId()
  while (unions.some((union) => union.id === id)) id = newId()
  return id
}

// One parent without a child is no relation at all; a date from a file keeps it worth showing.
export const meaningless = ({ partners, children, married }: Union) =>
  partners.length === 1 && children.length === 0 && !married

/**
 * Adds the child among the other children of the parent without a second one. A file may hold
 * more unions with an unknown other parent: the first one is used.
 */
export function withSingleParent(unions: Union[], parentId: string, child: Child, newId: () => string): Union[] {
  const alone = unions.find((union) => union.partners.length === 1 && union.partners[0] === parentId)
  return alone
    ? unions.map((union) => (union === alone ? { ...union, children: [...union.children, child] } : union))
    : [...unions, { id: freshUnionId(unions, newId), partners: [parentId], children: [child] }]
}

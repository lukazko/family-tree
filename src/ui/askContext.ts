import { createContext } from 'react'
import type { Ask } from './prompts'

/** How a form asks before it throws away what was typed. Without a provider nothing is thrown away. */
export const AskContext = createContext<Ask>(() => Promise.resolve(false))

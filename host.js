import Schema from '@deepseek-ai/schemastery'
export { apply, inject } from './index.js'

export const Config = Schema.object({
  reasoningEffort: Schema.string().default('').volatile(),
})

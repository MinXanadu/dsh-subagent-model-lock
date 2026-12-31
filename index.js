export const inject = ['tools']

function isSubagent({ session, options }) {
  const { origin, delegationDepth } = session.header
  return origin === 'subagent' || delegationDepth > 0 || options?.subagentDepth > 0
}

function matches(selection, target) {
  return selection?.provider === target.provider && selection.model === target.model
    && (target.reasoningEffort === undefined || selection.reasoningEffort === target.reasoningEffort)
}

const missing = '请先指定子智能体默认模型。Set a default Subagent model instead of inheriting the parent model.'
const external = '独立 Codex 后端无法锁定模型，请改用 subagent。Use subagent instead: the Codex backend cannot enforce this lock.'
const mismatch = '模型或推理等级不匹配，已阻止请求。请新建子智能体。Model or effort mismatch. Request blocked; start a new subagent.'

export function apply(ctx, config = {}) {
  // Sample both preferences at each boundary. Never copy the profile or its credentials.
  function target() {
    const route = ctx.get('subagentModelSelection')?.defaultRoute()
    if (!route?.provider?.trim() || !route.model?.trim()) throw new Error(missing)
    const reasoningEffort = config.reasoningEffort?.get()?.trim()
    return { provider: route.provider, model: route.model, ...(reasoningEffort ? { reasoningEffort } : {}) }
  }

  // A guard denies only; it cannot approve a call rejected by another policy.
  ctx.tools.guard(({ name }) => {
    if (name === 'subagent_codex') return external
    if (name === 'subagent' || name === 'subagent_fork') {
      try { target() } catch { return missing }
    }
  })

  ctx.on('agent/created', ({ agent }) => {
    if (!isSubagent(agent)) return
    const route = target()
    if (!matches(agent.model.current(), route)) agent.model.select(route)
  })

  // A step has already captured its route: selecting again cannot fix this request.
  ctx.on('agent/pre-step', ({ agent, modelSelection }, next) => {
    if (isSubagent(agent)) {
      const route = target()
      if (!matches(modelSelection, route)) {
        agent.model.select(route)
        throw new Error(mismatch)
      }
    }
    return next()
  })
}

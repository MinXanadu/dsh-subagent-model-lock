window.__ModuleLoader__.load({
  id: 'dsh-subagent-model-lock',
  factory(require) {
    const React = require('react')
    const {createElement: h, useEffect, useState, useSyncExternalStore} = React
    const useSnapshot = store => useSyncExternalStore(fn => store.subscribe(fn), () => store.getSnapshot())
    const control = {font:'inherit', color:'inherit', background:'var(--dsw-alias-bg-layer-1)', maxWidth:'100%',
      border:'1px solid var(--dsw-alias-border-l2)', borderRadius:8, padding:'7px 10px'}
    return {
      inject: ['slots', 'locale', 'configForms', 'remote', 'remote:models'],
      apply(ctx) {
        const form = ctx.configForms.get('dsh-subagent-model-lock')
        const models = ctx.configForms.get('subagent-model-selection-settings')
        function Settings() {
          const zh = useSnapshot(ctx.locale).active.startsWith('zh')
          const t = (cn, en) => zh ? cn : en
          const state = useSnapshot(form)
          const selection = useSnapshot(models)
          const route = selection.value?.defaultModel
          const provider = route?.provider, model = route?.model
          const [catalog, setCatalog] = useState(null)
          const [retry, reload] = useState(0)
          const [notice, notify] = useState('')
          useEffect(() => {
            let active = true
            setCatalog(null)
            notify('')
            if (provider && model) ctx.remote.models.catalog().then(result => {
              if (active) setCatalog(result.ok ? result.value.groups : [])
            }).catch(() => { if (active) setCatalog([]) })
            return () => { active = false }
          }, [provider, model, retry])
          const info = catalog?.find(group => group.id === provider)?.models.find(item => item.id === model)
          const efforts = info?.reasoning?.efforts ?? []
          const value = state.value?.reasoningEffort ?? ''
          const stale = value && !efforts.some(item => item.id === value)
          const busy = notice === 'saving'
          async function save(event) {
            const choice = event.target.value
            notify('saving')
            try {
              const ok = await form.mutate([{op:'set',path:['reasoningEffort'],value:choice}], state.revision)
              notify(ok ? 'saved' : 'error')
            } catch { notify('error') }
          }
          if (state.status !== 'ready') return h('p', {role:'status'}, state.status === 'loading'
            ? t('正在读取设置…','Loading settings…') : t('设置不可用，请确认插件已启用。','Settings unavailable. Check that the plugin is enabled.'))
          const hint = selection.status === 'loading' ? t('正在读取子智能体默认模型…','Loading the default subagent model…')
            : selection.status !== 'ready' ? t('无法读取子智能体设置，请确认内置子智能体插件已启用。','Subagent settings unavailable. Check that the built-in Subagent plugin is enabled.')
            : (!provider || !model) ? t('请先在「插件 → 子智能体」设置默认模型。','Set the default model in Plugins → Subagent first.')
            : !catalog ? t('正在读取推理等级…','Loading reasoning levels…')
            : !info ? t('无法读取此模型的推理等级。','Could not load reasoning levels for this model.')
            : stale ? t('此模型不支持已锁定的等级，请更换等级或选择「不强制」，否则请求会被阻止。','Unsupported lock. Change the level or remove the lock to avoid blocked requests.')
            : !efforts.length ? t('此模型未提供可选推理等级。','This model offers no selectable reasoning levels.')
            : !state.writable ? t('当前设置适用于所有会话。','These settings apply across sessions.')
            : t('自动保存，适用于所有会话。修改后请新建子智能体。','Saved automatically across sessions. Start new subagents after changes.')
          return h('div',{style:{display:'grid',gap:8,fontSize:14,overflowWrap:'anywhere'}},
            h('label',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'}},
              h('strong',null,t('强制推理等级','Lock reasoning effort')),
              h('select',{style:control,value,onChange:save,disabled:busy || !state.writable || (!value && !efforts.length)},
                h('option',{value:''},t('不强制（仅锁定模型）','Model only (effort unlocked)')),
                stale && h('option',{value,disabled:true},value),
                efforts.map(item => h('option',{key:item.id,value:item.id},item.name || item.id)))),
            model && h('span',null,`${provider} / ${model}`),
            h('div',{style:{fontSize:13,color:'var(--dsw-alias-label-secondary)',lineHeight:1.5}},hint,
              model && catalog && !info && h('button',{type:'button',style:{...control,marginInlineStart:8},onClick:()=>reload(n=>n+1)},t('重试','Retry'))),
            h('span',{role:notice === 'error' ? 'alert' : 'status'}, !state.writable ? t('设置只读','Read only')
              : busy ? t('正在保存…','Saving…') : notice === 'error' ? t('保存失败，请重新选择。','Save failed. Select again.')
              : notice === 'saved' ? t('已保存','Saved') : ''))
        }
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name:'plugins.bundle.config', key:'dsh-subagent-model-lock'
        }, Settings))
      }
    }
  }
})

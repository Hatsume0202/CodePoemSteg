<template>
  <div class="code-preview glass-card">
    <div class="preview-header">
      <div class="header-left">
        <span class="lang-badge">{{ languageBadge }}</span>
        <span class="code-title">{{ title || '代码诗歌' }}</span>
      </div>
      <div class="header-actions">
        <button class="action-btn" @click="runCode" :title="runTooltip">
          <span>▶</span> 运行
        </button>
        <button class="action-btn" :class="{ copied }" @click="copyCode" :title="copied ? '已复制!' : '复制代码'">
          <span>{{ copied ? '✓' : '📋' }}</span> {{ copied ? '已复制' : '复制' }}
        </button>
      </div>
    </div>

    <div class="code-container">
      <pre><code v-html="highlightedCode" :class="languageClass"></code></pre>
    </div>

    <!-- Run output (JS only) -->
    <div v-if="runOutput !== null" class="run-output animate-fade-in">
      <div class="output-header">▶ 运行输出</div>
      <pre class="output-content">{{ runOutput }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, getCurrentInstance } from 'vue'

const props = defineProps({
  code: { type: String, default: '' },
  language: { type: String, default: 'javascript' },
  title: { type: String, default: '' }
})

const copied = ref(false)
const runOutput = ref(null)
const instance = getCurrentInstance()
const hljs = instance?.appContext?.config?.globalProperties?.$hljs

const languageBadge = computed(() => {
  const map = { javascript: 'JS', python: 'Python', java: 'Java' }
  return map[props.language] || props.language
})

const languageClass = computed(() => {
  const map = { javascript: 'language-javascript', python: 'language-python', java: 'language-java' }
  return map[props.language] || 'language-plaintext'
})

const runTooltip = computed(() => {
  if (props.language !== 'javascript') return '仅支持浏览器端运行JavaScript代码'
  return '在浏览器控制台运行'
})

const highlightedCode = computed(() => {
  if (!props.code) return ''
  if (hljs) {
    const langMap = { javascript: 'javascript', python: 'python', java: 'java' }
    const lang = langMap[props.language] || 'plaintext'
    try {
      const result = hljs.highlight(props.code, { language: lang })
      return result.value
    } catch {
      return escapeHtml(props.code)
    }
  }
  return escapeHtml(props.code)
})

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // Fallback
    const textarea = document.createElement('textarea')
    textarea.value = props.code
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  }
}

function runCode() {
  if (props.language !== 'javascript') {
    runOutput.value = `此功能仅在浏览器中运行JavaScript代码。\n对于${languageBadge.value}代码，请将代码复制到本地环境运行。`
    return
  }

  // Capture console.log output
  const logs = []
  const originalLog = console.log
  console.log = (...args) => {
    logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' '))
    originalLog.apply(console, args)
  }

  try {
    // Create a function from the code and run it
    const fn = new Function(props.code)
    fn()
    runOutput.value = logs.join('\n') || '(代码执行完毕，无输出)'
  } catch (e) {
    runOutput.value = `运行错误: ${e.message}`
  } finally {
    console.log = originalLog
  }
}
</script>

<style scoped>
.code-preview {
  overflow: hidden;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-wrap: wrap;
  gap: 10px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lang-badge {
  padding: 3px 10px;
  border-radius: var(--radius-sm);
  background: rgba(102, 126, 234, 0.2);
  color: var(--accent-purple);
  font-family: var(--font-code);
  font-size: 0.8rem;
  font-weight: 600;
}

.code-title {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-secondary);
  font-family: var(--font-text);
  font-size: 0.82rem;
  cursor: pointer;
  transition: var(--transition-fast);
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-primary);
}

.action-btn.copied {
  border-color: var(--accent-success);
  color: var(--accent-success);
  background: rgba(0, 184, 148, 0.1);
}

.code-container {
  overflow-x: auto;
  padding: 0;
}

.code-container pre {
  margin: 0;
  padding: 20px;
  background: #1a1a2e !important;
  font-family: var(--font-code);
  font-size: 0.85rem;
  line-height: 1.7;
  overflow-x: auto;
}

.code-container code {
  font-family: var(--font-code);
  background: transparent !important;
}

/* Run output */
.run-output {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(0, 0, 0, 0.3);
}

.output-header {
  padding: 10px 20px;
  font-family: var(--font-code);
  font-size: 0.8rem;
  color: var(--accent-success);
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.output-content {
  padding: 16px 20px;
  margin: 0;
  font-family: var(--font-code);
  font-size: 0.85rem;
  color: var(--text-primary);
  white-space: pre-wrap;
  word-break: break-all;
}

/* Override highlight.js theme */
:deep(.hljs) {
  background: transparent !important;
}

:deep(.hljs-comment) {
  color: #6a9955 !important;
  font-style: italic !important;
}

:deep(.hljs-string) {
  color: #ce9178 !important;
}
</style>

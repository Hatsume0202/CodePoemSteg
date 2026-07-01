<template>
  <div class="poem-creator">
    <!-- Step Indicator -->
    <div class="steps-indicator animate-fade-in">
      <div
        v-for="(step, i) in steps"
        :key="i"
        :class="['step', { active: currentStep === i, done: currentStep > i }]"
      >
        <div class="step-circle">
          <span v-if="currentStep > i">✓</span>
          <span v-else>{{ i + 1 }}</span>
        </div>
        <span class="step-label">{{ step }}</span>
        <span v-if="i < steps.length - 1" class="step-line"></span>
      </div>
    </div>

    <!-- Step Content -->
    <div class="step-content animate-fade-in-up">
      <!-- Step 0: Secret Input -->
      <div v-if="currentStep === 0" class="step-panel glass-card">
        <SecretInput v-model="secret" />
        <div class="step-actions">
          <button class="btn-gradient" :disabled="!secret.trim()" @click="currentStep = 1">
            下一步：选择语言 →
          </button>
        </div>
      </div>

      <!-- Step 1: Language + Style -->
      <div v-if="currentStep === 1" class="step-panel glass-card">
        <LanguageSelector v-model="language" />
        <div style="margin-top: 20px;">
          <StyleSelector v-model="style" :styles="styleOptions" />
        </div>
        <div class="step-actions">
          <button class="btn-secondary" @click="currentStep = 0">← 返回</button>
          <button class="btn-gradient" :disabled="!language" @click="generatePoemHandler()">
            生成代码诗歌 ✨
          </button>
        </div>
      </div>

      <!-- Step 2: Poem Preview (after generation) -->
      <div v-if="currentStep === 2 && poemData" class="step-results">
        <!-- Poem text preview -->
        <div class="poem-preview glass-card animate-fade-in">
          <div class="poem-card-header">
            <span class="poem-style-badge">{{ poemData.style }}</span>
            <span class="poem-lang-badge">{{ languageName }}</span>
          </div>
          <h3 class="poem-title">{{ poemData.title }}</h3>
          <div class="poem-lines">
            <p v-for="(line, i) in poemData.lines" :key="i" class="poem-line" :class="{ empty: !line.trim() }">
              {{ line || '&nbsp;' }}
            </p>
          </div>
          <div class="poem-actions">
            <button class="btn-secondary" @click="regenerate">🎲 换一首</button>
            <button class="btn-gradient" @click="currentStep = 3">查看完整代码 →</button>
          </div>
        </div>
      </div>

      <!-- Step 3: Code Preview -->
      <div v-if="currentStep === 3 && generatedCode" class="step-results animate-fade-in">
        <CodePreview :code="generatedCode" :language="language" :title="poemData?.title || ''" />
        <div class="step-actions" style="margin-top: 20px;">
          <button class="btn-secondary" @click="currentStep = 2">← 返回诗歌</button>
          <button class="btn-gradient" @click="downloadCode">💾 下载代码</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SecretInput from './SecretInput.vue'
import LanguageSelector from './LanguageSelector.vue'
import StyleSelector from './StyleSelector.vue'
import CodePreview from './CodePreview.vue'
import { generatePoem } from '../engines/poemGenerator.js'
import { buildCode } from '../engines/codeBuilder.js'
import { getStyleOptions, getLanguageName } from '../engines/templates/index.js'

const steps = ['秘密信息', '语言与风格', '诗歌预览', '生成代码']

const secret = ref('')
const language = ref('')
const style = ref('')
const currentStep = ref(0)
const poemData = ref(null)
const generatedCode = ref('')

const styleOptions = computed(() => {
  if (!language.value) return []
  return getStyleOptions(language.value)
})

const languageName = computed(() => {
  return getLanguageName(language.value)
})

// Reset style when language changes
watch(language, () => {
  style.value = ''
  poemData.value = null
  generatedCode.value = ''
})

function generatePoemHandler() {
  if (!secret.value.trim() || !language.value) return

  poemData.value = generatePoem(secret.value.trim(), language.value, style.value || undefined)
  generatedCode.value = buildCode(poemData.value, language.value)
  currentStep.value = 2
}

function regenerate() {
  if (!secret.value.trim() || !language.value) return
  poemData.value = generatePoem(secret.value.trim(), language.value, style.value || undefined)
  generatedCode.value = buildCode(poemData.value, language.value)
}

function downloadCode() {
  if (!generatedCode.value) return

  const extMap = { javascript: 'js', python: 'py', java: 'java' }
  const ext = extMap[language.value] || 'txt'
  const filename = `poem.${ext}`

  const blob = new Blob([generatedCode.value], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.poem-creator {
  width: 100%;
}

/* Step indicator */
.steps-indicator {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0;
  margin-bottom: 32px;
  padding: 0 20px;
  flex-wrap: wrap;
}

.step {
  display: flex;
  align-items: center;
  gap: 8px;
}

.step-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-muted);
  border: 2px solid rgba(255, 255, 255, 0.08);
  transition: var(--transition-normal);
}

.step.active .step-circle {
  background: var(--gradient-primary);
  border-color: transparent;
  color: white;
  box-shadow: var(--shadow-glow);
}

.step.done .step-circle {
  background: var(--accent-success);
  border-color: transparent;
  color: white;
}

.step-label {
  font-size: 0.85rem;
  color: var(--text-muted);
  transition: color 0.3s;
}

.step.active .step-label { color: var(--text-primary); }
.step.done .step-label { color: var(--accent-success); }

.step-line {
  width: 40px;
  height: 2px;
  background: rgba(255, 255, 255, 0.08);
  margin: 0 12px;
  transition: background 0.3s;
}

.step.done .step-line {
  background: var(--accent-success);
}

/* Step content */
.step-content {
  min-height: 300px;
}

.step-panel {
  padding: 28px;
}

.step-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

/* Poem preview */
.poem-preview {
  padding: 32px;
  text-align: center;
}

.poem-card-header {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 20px;
}

.poem-style-badge,
.poem-lang-badge {
  padding: 3px 12px;
  border-radius: var(--radius-xl);
  font-size: 0.8rem;
  font-family: var(--font-text);
}

.poem-style-badge {
  background: rgba(102, 126, 234, 0.15);
  color: var(--accent-purple);
}

.poem-lang-badge {
  background: rgba(240, 194, 122, 0.15);
  color: var(--accent-gold);
  font-family: var(--font-code);
}

.poem-title {
  font-size: 1.5rem;
  color: var(--text-primary);
  margin-bottom: 24px;
  font-weight: 600;
}

.poem-lines {
  text-align: left;
  max-width: 500px;
  margin: 0 auto 24px;
}

.poem-line {
  padding: 4px 0;
  font-size: 0.95rem;
  line-height: 2;
  color: var(--text-secondary);
}

.poem-line.empty {
  height: 12px;
}

.poem-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}

@media (max-width: 640px) {
  .steps-indicator {
    gap: 4px;
  }

  .step-line {
    width: 20px;
    margin: 0 6px;
  }

  .step-label {
    font-size: 0.75rem;
  }
}
</style>

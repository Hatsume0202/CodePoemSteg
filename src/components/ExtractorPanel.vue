<template>
  <div class="extractor-panel animate-fade-in">
    <div class="extractor-card glass-card">
      <div class="extractor-header">
        <h3>🔍 从代码诗歌中提取隐藏信息</h3>
        <p>将含有零宽字符的代码粘贴到下方，提取其中隐藏的秘密信息</p>
      </div>

      <div class="input-wrapper">
        <textarea
          v-model="codeInput"
          placeholder="在此粘贴代码诗歌...
支持 JavaScript / Python / Java 代码"
          rows="10"
          class="extract-textarea"
        ></textarea>
        <div class="input-footer">
          <span class="char-count">{{ codeInput.length }} 字符</span>
          <button v-if="codeInput" class="clear-btn" @click="clearAll">清除</button>
        </div>
      </div>

      <div class="extract-actions">
        <button
          class="btn-gradient extract-btn"
          :disabled="!codeInput.trim() || isExtracting"
          @click="handleExtract"
        >
          <span v-if="isExtracting">提取中...</span>
          <span v-else>🔓 提取秘密信息</span>
        </button>
      </div>

      <!-- Result -->
      <Transition name="result-fade">
        <div v-if="result" :class="['result-card', result.success ? 'result-success' : 'result-error']">
          <div class="result-header">
            <span class="result-icon">{{ result.success ? '✅' : '❌' }}</span>
            <span class="result-title">{{ result.success ? '提取成功！' : '提取失败' }}</span>
          </div>
          <div v-if="result.success" class="result-message">
            <div class="secret-display">{{ result.message }}</div>
            <button class="btn-secondary copy-result-btn" @click="copyResult">
              {{ resultCopied ? '✓ 已复制' : '📋 复制结果' }}
            </button>
          </div>
          <div v-else class="result-error-msg">
            {{ result.error }}
          </div>
        </div>
      </Transition>
    </div>

    <!-- Info section -->
    <div class="info-card glass-card animate-fade-in">
      <h4>💡 工作原理</h4>
      <div class="info-steps">
        <div class="info-step">
          <span class="info-num">1</span>
          <span>从代码中提取所有零宽字符（​, ‌, ‍, ﻿）</span>
        </div>
        <div class="info-step">
          <span class="info-num">2</span>
          <span>验证魔数前缀（0xDEADBEEF）确认数据完整性</span>
        </div>
        <div class="info-step">
          <span class="info-num">3</span>
          <span>解码还原：每4个零宽字符 → 1字节 → UTF-8字符串</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { extractSecret } from '../engines/extractor.js'

const codeInput = ref('')
const result = ref(null)
const isExtracting = ref(false)
const resultCopied = ref(false)

function handleExtract() {
  isExtracting.value = true
  result.value = null

  // Small delay for animation feedback
  setTimeout(() => {
    result.value = extractSecret(codeInput.value)
    isExtracting.value = false
  }, 300)
}

function clearAll() {
  codeInput.value = ''
  result.value = null
  resultCopied.value = false
}

async function copyResult() {
  if (!result.value?.message) return
  try {
    await navigator.clipboard.writeText(result.value.message)
    resultCopied.value = true
    setTimeout(() => { resultCopied.value = false }, 2000)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = result.value.message
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    resultCopied.value = true
    setTimeout(() => { resultCopied.value = false }, 2000)
  }
}
</script>

<style scoped>
.extractor-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.extractor-card {
  padding: 28px;
}

.extractor-header {
  text-align: center;
  margin-bottom: 24px;
}

.extractor-header h3 {
  font-size: 1.3rem;
  margin-bottom: 8px;
}

.extractor-header p {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.input-wrapper {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  background: rgba(0, 0, 0, 0.2);
  transition: var(--transition-normal);
  margin-bottom: 20px;
}

.input-wrapper:focus-within {
  border-color: rgba(102, 126, 234, 0.4);
  box-shadow: var(--shadow-glow);
}

.extract-textarea {
  width: 100%;
  min-height: 200px;
  padding: 16px;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-family: var(--font-code);
  font-size: 0.85rem;
  line-height: 1.7;
  resize: vertical;
}

.extract-textarea::placeholder {
  color: var(--text-muted);
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.char-count {
  font-family: var(--font-code);
  font-size: 0.8rem;
  color: var(--text-muted);
}

.clear-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.85rem;
  font-family: var(--font-text);
  transition: color 0.2s;
}

.clear-btn:hover { color: var(--accent-error); }

.extract-actions {
  display: flex;
  justify-content: center;
}

.extract-btn {
  padding: 14px 40px;
  font-size: 1.05rem;
}

/* Result card */
.result-card {
  margin-top: 20px;
  padding: 20px;
  border-radius: var(--radius-md);
  border: 1px solid;
}

.result-success {
  background: rgba(0, 184, 148, 0.08);
  border-color: rgba(0, 184, 148, 0.3);
}

.result-error {
  background: rgba(225, 112, 85, 0.08);
  border-color: rgba(225, 112, 85, 0.3);
}

.result-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.result-icon {
  font-size: 1.2rem;
}

.result-title {
  font-weight: 600;
  font-size: 1.05rem;
}

.result-success .result-title { color: var(--accent-success); }
.result-error .result-title { color: var(--accent-error); }

.secret-display {
  padding: 16px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: var(--radius-sm);
  font-family: var(--font-text);
  font-size: 1.05rem;
  line-height: 1.8;
  color: var(--text-primary);
  margin-bottom: 12px;
  white-space: pre-wrap;
  word-break: break-all;
}

.result-error-msg {
  color: var(--accent-error);
  font-size: 0.95rem;
  line-height: 1.6;
}

.copy-result-btn {
  margin-top: 8px;
}

/* Result transition */
.result-fade-enter-active {
  animation: fadeIn 0.4s ease-out;
}

.result-fade-leave-active {
  animation: fadeIn 0.2s ease-in reverse;
}

/* Info card */
.info-card {
  padding: 24px 28px;
}

.info-card h4 {
  font-size: 1.05rem;
  margin-bottom: 16px;
  color: var(--text-primary);
}

.info-steps {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-step {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.info-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(102, 126, 234, 0.2);
  color: var(--accent-purple);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-code);
  font-size: 0.8rem;
  font-weight: 600;
  flex-shrink: 0;
}
</style>

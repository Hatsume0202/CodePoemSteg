<template>
  <div class="secret-input">
    <label class="input-label">
      <span class="label-icon">💌</span>
      输入你的秘密信息
    </label>
    <div class="input-wrapper glass-card">
      <textarea
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        placeholder="在此写下你想隐藏的秘密...
比如：我爱你 / 密码是42 / 明天的计划..."
        maxlength="500"
        rows="5"
        class="secret-textarea"
      ></textarea>
      <div class="input-footer">
        <div class="char-count" :class="{ 'near-limit': charCount > 400, 'at-limit': charCount >= 500 }">
          <span class="count-number">{{ charCount }}</span>
          <span class="count-divider">/</span>
          <span class="count-max">500</span>
        </div>
        <button v-if="modelValue" class="clear-btn" @click="$emit('update:modelValue', '')" title="清除">
          ✕ 清除
        </button>
      </div>
    </div>

    <!-- ZWSP visualization preview -->
    <div v-if="modelValue && modelValue.length > 0" class="zwsp-preview animate-fade-in">
      <div class="preview-label">
        <span>🔐 编码预览</span>
        <span class="preview-hint">零宽字符可视化（实际不可见）</span>
      </div>
      <div class="zwsp-dots">
        <span
          v-for="(dot, i) in zwspDotColors"
          :key="i"
          class="zwsp-dot"
          :style="{ backgroundColor: dot }"
          :title="dot"
        ></span>
        <span v-if="zwspDotColors.length === 0" class="no-data">输入文字以预览编码</span>
      </div>
      <p class="preview-info">
        编码后长度：<strong>{{ zwspDotColors.length }}</strong> 个零宽字符
        （{{ Math.ceil(zwspDotColors.length / 4) }} 字节数据 + 4字节魔数）
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { encodeToZeroWidth } from '../engines/zeroWidth.js'

const props = defineProps({
  modelValue: { type: String, default: '' }
})

defineEmits(['update:modelValue'])

const charCount = computed(() => props.modelValue ? props.modelValue.length : 0)

// Color mapping for 2-bit values
const DOT_COLORS = {
  '​': '#667eea',  // 00 - purple
  '‌': '#764ba2',  // 01 - deep purple
  '‍': '#f0c27a',  // 10 - gold
  '﻿': '#00b894'   // 11 - green
}

const zwspDotColors = computed(() => {
  if (!props.modelValue) return []
  try {
    const zwsp = encodeToZeroWidth(props.modelValue)
    return [...zwsp].map(ch => DOT_COLORS[ch] || '#555')
  } catch {
    return []
  }
})
</script>

<style scoped>
.secret-input {
  width: 100%;
}

.input-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.05rem;
  font-weight: 500;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.label-icon {
  font-size: 1.2rem;
}

.input-wrapper {
  padding: 4px;
  border-radius: var(--radius-md);
  transition: var(--transition-normal);
}

.input-wrapper:focus-within {
  border-color: rgba(102, 126, 234, 0.4);
  box-shadow: var(--shadow-glow);
}

.secret-textarea {
  width: 100%;
  min-height: 120px;
  padding: 16px;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-family: var(--font-text);
  font-size: 0.95rem;
  line-height: 1.8;
  resize: vertical;
}

.secret-textarea::placeholder {
  color: var(--text-muted);
  font-style: italic;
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
  font-size: 0.85rem;
  color: var(--text-muted);
  transition: color 0.3s;
}

.char-count.near-limit { color: var(--accent-gold); }
.char-count.at-limit { color: var(--accent-error); }

.count-number { font-weight: 600; }
.count-divider { opacity: 0.5; margin: 0 2px; }
.count-max { opacity: 0.6; }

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

/* ZWSP Preview */
.zwsp-preview {
  margin-top: 16px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: var(--radius-md);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.preview-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 0.9rem;
}

.preview-hint {
  color: var(--text-muted);
  font-size: 0.8rem;
}

.zwsp-dots {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-height: 120px;
  overflow-y: auto;
  padding: 8px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-sm);
}

.zwsp-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.no-data {
  color: var(--text-muted);
  font-size: 0.85rem;
  font-style: italic;
}

.preview-info {
  margin-top: 10px;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.preview-info strong {
  color: var(--accent-gold);
  font-family: var(--font-code);
}
</style>

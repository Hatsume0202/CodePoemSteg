<template>
  <div class="style-selector">
    <label class="selector-label">
      <span class="label-icon">🎭</span>
      选择诗歌风格
    </label>
    <div v-if="styles.length === 0" class="no-styles">
      <p>请先选择编程语言</p>
    </div>
    <div v-else class="style-tags">
      <button
        v-for="style in styles"
        :key="style.value"
        :class="['style-tag', { active: modelValue === style.value }]"
        @click="$emit('update:modelValue', modelValue === style.value ? '' : style.value)"
      >
        {{ style.label }}
      </button>
      <button
        :class="['style-tag', 'style-tag-random', { active: !modelValue }]"
        @click="$emit('update:modelValue', '')"
      >
        🎲 随机风格
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  styles: { type: Array, default: () => [] }
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
.style-selector {
  width: 100%;
}

.selector-label {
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

.no-styles {
  text-align: center;
  padding: 24px;
  color: var(--text-muted);
  font-style: italic;
}

.style-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.style-tag {
  padding: 10px 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-xl);
  background: rgba(20, 20, 50, 0.4);
  color: var(--text-secondary);
  font-family: var(--font-text);
  font-size: 0.9rem;
  cursor: pointer;
  transition: var(--transition-normal);
}

.style-tag:hover {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  transform: translateY(-1px);
}

.style-tag.active {
  border-color: var(--accent-purple);
  background: rgba(102, 126, 234, 0.15);
  color: var(--text-primary);
  box-shadow: 0 0 12px rgba(102, 126, 234, 0.2);
}

.style-tag-random {
  border-style: dashed;
}
</style>

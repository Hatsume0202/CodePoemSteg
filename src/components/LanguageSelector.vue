<template>
  <div class="language-selector">
    <label class="selector-label">
      <span class="label-icon">💻</span>
      选择编程语言
    </label>
    <div class="lang-cards">
      <button
        v-for="lang in languages"
        :key="lang.value"
        :class="['lang-card', 'glass-card', { active: modelValue === lang.value }]"
        @click="$emit('update:modelValue', lang.value)"
      >
        <span class="lang-icon">{{ lang.icon }}</span>
        <span class="lang-name">{{ lang.label }}</span>
        <span class="lang-ext">{{ lang.ext }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: String, default: '' }
})

defineEmits(['update:modelValue'])

const languages = [
  { value: 'javascript', label: 'JavaScript', icon: '🟨', ext: '.js' },
  { value: 'python', label: 'Python', icon: '🐍', ext: '.py' },
  { value: 'java', label: 'Java', icon: '☕', ext: '.java' },
]
</script>

<style scoped>
.language-selector {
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

.lang-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.lang-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 24px 16px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: var(--transition-normal);
  background: rgba(20, 20, 50, 0.5);
}

.lang-card:hover {
  transform: translateY(-4px);
  border-color: rgba(255, 255, 255, 0.15);
}

.lang-card.active {
  border-color: var(--accent-purple);
  box-shadow: var(--shadow-glow);
  background: rgba(102, 126, 234, 0.12);
}

.lang-icon {
  font-size: 2.4rem;
}

.lang-name {
  font-family: var(--font-code);
  font-size: 1rem;
  font-weight: 500;
  color: var(--text-primary);
}

.lang-ext {
  font-family: var(--font-code);
  font-size: 0.8rem;
  color: var(--text-muted);
  padding: 2px 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-sm);
}

@media (max-width: 500px) {
  .lang-cards {
    grid-template-columns: 1fr;
  }
}
</style>

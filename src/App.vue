<template>
  <div class="app-root">
    <ParticleBackground />

    <header class="app-header animate-fade-in">
      <h1 class="app-title">
        <span class="title-icon">&lt;/&gt;</span>
        <span class="text-gradient">CodePoemSteg</span>
      </h1>
      <p class="app-subtitle">代码隐写术 × 代码诗歌</p>
      <p class="app-tagline">将秘密藏于诗中，让代码吟诵成歌</p>
    </header>

    <nav class="tab-nav glass-card animate-fade-in">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-btn', { active: activeTab === tab.key }]"
        @click="activeTab = tab.key"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span class="tab-label">{{ tab.label }}</span>
      </button>
    </nav>

    <main class="app-main">
      <Transition name="tab-fade" mode="out-in">
        <PoemCreator v-if="activeTab === 'create'" key="create" />
        <ExtractorPanel v-else key="extract" />
      </Transition>
    </main>

    <footer class="app-footer">
      <p>© 2026 CodePoemSteg · MIT License</p>
      <p>零宽字符隐写 · 代码诗歌艺术</p>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ParticleBackground from './components/ParticleBackground.vue'
import PoemCreator from './components/PoemCreator.vue'
import ExtractorPanel from './components/ExtractorPanel.vue'

const activeTab = ref('create')

const tabs = [
  { key: 'create', label: '创作诗歌', icon: '✍️' },
  { key: 'extract', label: '提取信息', icon: '🔍' },
]
</script>

<style scoped>
.app-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 20px 40px;
}

.app-header {
  text-align: center;
  padding: 48px 0 24px;
}

.app-title {
  font-size: 2.8rem;
  font-weight: 700;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.title-icon {
  font-family: var(--font-code);
  font-size: 2.4rem;
  color: var(--accent-purple);
}

.app-subtitle {
  font-family: var(--font-code);
  font-size: 1.1rem;
  color: var(--text-secondary);
  letter-spacing: 4px;
  margin-bottom: 6px;
}

.app-tagline {
  font-size: 0.95rem;
  color: var(--text-muted);
  font-style: italic;
}

/* Tab navigation */
.tab-nav {
  display: flex;
  gap: 4px;
  padding: 6px;
  margin-bottom: 32px;
  border-radius: var(--radius-xl);
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  border: none;
  border-radius: var(--radius-lg);
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font-text);
  font-size: 0.95rem;
  cursor: pointer;
  transition: var(--transition-normal);
}

.tab-btn:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.05);
}

.tab-btn.active {
  background: var(--gradient-primary);
  color: white;
  box-shadow: var(--shadow-glow);
}

.tab-icon {
  font-size: 1.1rem;
}

/* Tab transition */
.tab-fade-enter-active,
.tab-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.tab-fade-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.tab-fade-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

.app-main {
  width: 100%;
  max-width: 900px;
  flex: 1;
}

.app-footer {
  text-align: center;
  padding: 40px 0 20px;
  color: var(--text-muted);
  font-size: 0.85rem;
  line-height: 1.8;
}
</style>

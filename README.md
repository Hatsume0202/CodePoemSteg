# CodePoemSteg — 代码隐写术 × 代码诗歌

> 将秘密藏于诗中，让代码吟诵成歌

CodePoemSteg 是一个创新的 Web 应用，结合了**代码隐写术（Steganography）**和**代码诗歌（Code Poetry）**艺术。它能够将任意秘密信息隐藏在可正常运行的代码中，而代码本身又是一首结构完整、富有诗意的诗歌。

## ✨ 灵感来源

代码是逻辑的艺术，诗歌是语言的艺术。当二者融合，再嵌入隐写术的神秘——便诞生了 CodePoemSteg。每段生成的代码不仅能够实际运行，其注释中还藏着一首优美的中文诗歌，而诗歌的零宽字符间又隐藏着你想要传递的秘密信息。

## 🔐 技术原理

### 零宽字符隐写

使用 Unicode 零宽字符（Zero-Width Characters）编码信息：

| 字符 | Unicode | 编码值 |
|------|---------|--------|
| ZERO WIDTH SPACE | ​ | 00 |
| ZERO WIDTH NON-JOINER | ‌ | 01 |
| ZERO WIDTH JOINER | ‍ | 10 |
| ZERO WIDTH NO-BREAK SPACE | ﻿ | 11 |

**编码流程：**
1. 秘密文本 → UTF-8 字节数组
2. 添加 4 字节魔数前缀 `0xDEADBEEF` 用于验证
3. 每个字节拆分为 4 个 2-bit 组
4. 每组映射到对应的零宽字符
5. 将零宽字符序列嵌入诗歌注释中

**解码流程：**
1. 提取代码中所有零宽字符
2. 每 4 个零宽字符还原 1 个字节
3. 验证魔数前缀
4. 剩余字节 → UTF-8 解码 → 原始文本

### 为什么零宽字符？

- **视觉不可见**：零宽字符不占据显示宽度，肉眼无法察觉
- **不影响代码运行**：嵌入在注释中的零宽字符被编译器/解释器忽略
- **100% 可逆**：编码和解码过程完全无损
- **跨平台兼容**：所有主流文本编辑器和 IDE 都保留这些字符

## 🎨 功能特性

- 🔐 **零宽字符隐写**：将秘密信息编码为不可见的零宽字符
- 📝 **12 首原创诗歌模板**：涵盖 JavaScript、Python、Java 三种语言
- 🎭 **多种诗歌风格**：自由诗、俳句风、古典风、现代诗、哲理诗、抒情诗等
- 🌟 **星尘粒子背景**：梦幻的紫色/蓝色星空动画
- 🎯 **代码语法高亮**：基于 highlight.js 的专业代码展示
- ▶️ **JavaScript 在线运行**：在浏览器中直接执行生成的 JS 代码
- 🔍 **信息提取**：从任意代码诗歌中还原隐藏的秘密
- 💾 **代码下载**：将生成的代码诗歌保存为本地文件
- 📱 **响应式设计**：适配桌面和移动设备

## 🚀 本地运行

```bash
# 克隆仓库
git clone https://github.com/<your-username>/CodePoemSteg.git
cd CodePoemSteg

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| Vue 3 (Composition API) | 前端框架 |
| Vite 5 | 构建工具 |
| highlight.js | 代码语法高亮 |
| Canvas API | 粒子背景动画 |
| Google Fonts | Fira Code + Noto Serif SC |
| TextEncoder/TextDecoder | UTF-8 编码 |
| GitHub Pages | 部署 |

## 📂 项目结构

```
CodePoemSteg/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── public/
│   └── favicon.svg
└── src/
    ├── main.js
    ├── App.vue
    ├── style.css
    ├── components/
    │   ├── ParticleBackground.vue
    │   ├── PoemCreator.vue
    │   ├── CodePreview.vue
    │   ├── LanguageSelector.vue
    │   ├── StyleSelector.vue
    │   ├── SecretInput.vue
    │   └── ExtractorPanel.vue
    ├── engines/
    │   ├── zeroWidth.js
    │   ├── poemGenerator.js
    │   ├── codeBuilder.js
    │   ├── extractor.js
    │   └── templates/
    │       ├── index.js
    │       ├── javascript.js
    │       ├── python.js
    │       └── java.js
    └── utils/
        └── validators.js
```

## 📝 使用说明

### 创作诗歌

1. **输入秘密信息**：在文本框中输入你想隐藏的秘密（最多 500 字符）
2. **选择语言**：选择 JavaScript、Python 或 Java
3. **选择风格**：选择你喜欢的诗歌风格（或随机）
4. **生成诗歌**：点击生成按钮，预览诗歌内容
5. **查看/下载代码**：查看完整的可运行代码，或下载到本地

### 提取信息

1. 切换到「提取信息」标签
2. 粘贴包含隐藏信息的代码诗歌
3. 点击「提取秘密信息」按钮
4. 查看提取结果

## 🌐 在线体验

访问 [GitHub Pages](https://<your-username>.github.io/CodePoemSteg/) 立即体验！

## 📄 License

MIT License

---

<p align="center">
  <em>代码如诗，隐写入梦。</em><br/>
  <sub>Made with ❤️ and lots of zero-width characters</sub>
</p>

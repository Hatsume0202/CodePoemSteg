# CodePoemSteg Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vue 3 + Vite web application that hides secret messages inside executable code poems using zero-width character steganography, with support for JavaScript, Python, and Java.

**Architecture:** Three independent subsystems: (1) Zero-width steganography engine for encode/decode, (2) Poem template system with 12 templates across 3 languages plus code generation, (3) Vue 3 SPA with particle background, step-based creation flow, and extractor panel. The subsystems are connected via well-defined module interfaces.

**Tech Stack:** Vue 3 (Composition API), Vite 5, highlight.js 11, Google Fonts (Fira Code + Noto Serif SC), Canvas API for particles, vanilla JS steganography engine.

## Global Constraints

- All paths relative to `/work/CodePoemSteg/`
- Vite base path: `/CodePoemSteg/`
- Node.js ESM modules (`"type": "module"`)
- No vue-router; single-page with tab switching
- Dark theme with purple/blue star-dust particles
- Fonts: Fira Code (code) + Noto Serif SC (Chinese text)
- Max secret length: 500 characters
- Must `npm run build` successfully with zero errors
- Zero-width encoding must be 100% round-trip reversible
- Every poem template must be authentic Chinese poetry

---

## File Structure

```
CodePoemSteg/
├── index.html                         # HTML entry, Google Fonts CDN
├── package.json                       # Dependencies: vue, highlight.js, vite
├── vite.config.js                     # Vite config with base path
├── README.md                          # Full project documentation
├── public/
│   └── favicon.svg                    # Simple SVG icon
├── src/
│   ├── main.js                        # Vue app bootstrap + highlight.js setup
│   ├── App.vue                        # Root component: title, tabs, particle background
│   ├── style.css                      # Global dark theme + typography + utilities
│   ├── components/
│   │   ├── ParticleBackground.vue     # Canvas star dust animation
│   │   ├── PoemCreator.vue            # Step-by-step creation wizard
│   │   ├── CodePreview.vue            # Syntax-highlighted code display
│   │   ├── LanguageSelector.vue       # 3 language cards
│   │   ├── StyleSelector.vue          # Poetry style tags
│   │   ├── SecretInput.vue            # Secret message input + ZWSP visualization
│   │   └── ExtractorPanel.vue         # Extract secret from pasted code
│   ├── engines/
│   │   ├── zeroWidth.js               # Core encode/decode/extract
│   │   ├── poemGenerator.js           # Poem selection + ZWSP injection
│   │   ├── codeBuilder.js             # Build executable source code
│   │   ├── extractor.js               # High-level extraction API
│   │   └── templates/
│   │       ├── index.js               # Re-export all templates
│   │       ├── javascript.js          # 4 JS poem templates
│   │       ├── python.js              # 4 Python poem templates
│   │       └── java.js                # 4 Java poem templates
│   └── utils/
│       └── validators.js              # Input validation helpers
```

## Interfaces Between Workstreams

### Workstream 1 → Workstream 2 (Steganography → Poem System)
- `encodeToZeroWidth(text: string): string` — encode text to zero-width character string
- `decodeFromZeroWidth(zwStr: string): string` — decode zero-width string back to text
- `extractZeroWidth(text: string): string` — extract all zero-width chars from any string

### Workstream 2 → Workstream 3 (Poem System → Vue Frontend)
- `generatePoem(secret: string, language: string, style?: string): PoemData` — generate poem with hidden secret
- `buildCode(poemData: PoemData, language: string): string` — build executable source code
- `PoemData` type: `{ title, lines, executableCode, commentStyle, zwspPosition, templateId }`
- `POEM_TEMPLATES` — flat array of all template objects
- `getTemplatesByLanguage(lang: string): Template[]` — filter templates
- `getStyleOptions(lang: string): StyleOption[]` — get available styles for language

### Workstream 3 also consumes (Steganography → Frontend)
- `extractSecret(codeString: string): ExtractResult` — extract hidden message from code
- `ExtractResult` type: `{ success: boolean, message: string, error?: string }`
- `validateSecret(text: string): ValidationResult` — validate secret input
- `ValidationResult` type: `{ valid: boolean, message: string, length: number }`

---

### Task 1: Steganography Engine (zeroWidth.js + extractor.js + validators.js)

**Files:**
- Create: `src/engines/zeroWidth.js`
- Create: `src/engines/extractor.js`
- Create: `src/utils/validators.js`

**Interfaces:**
- Produces: `encodeToZeroWidth(text)`, `decodeFromZeroWidth(zwStr)`, `extractZeroWidth(str)`, `extractSecret(code)`, `validateSecret(text)`

#### zeroWidth.js

- [ ] **Step 1: Write the full zeroWidth.js module**

This module is pure logic with no dependencies — write it complete. The encoding scheme uses 2-bit pairs mapped to zero-width characters, with a 4-byte magic prefix `[0xDE, 0xAD, 0xBE, 0xEF]`.

```javascript
// src/engines/zeroWidth.js

// Zero-width character mapping: 2-bit values -> zero-width chars
const ZW_MAP = ['​', '‌', '‍', '﻿'];
// ​ (ZERO WIDTH SPACE) = 00
// ‌ (ZERO WIDTH NON-JOINER) = 01
// ‍ (ZERO WIDTH JOINER) = 10
// ﻿ (ZERO WIDTH NO-BREAK SPACE) = 11

// Magic number prefix for validation: 0xDEADBEEF
const MAGIC = [0xDE, 0xAD, 0xBE, 0xEF];

// Reverse mapping: zero-width char -> 2-bit value
const ZW_REVERSE = Object.fromEntries(
  ZW_MAP.map((ch, i) => [ch, i])
);

/**
 * Encode a string into a zero-width character sequence.
 * @param {string} text - The secret text to encode
 * @returns {string} - Zero-width character sequence (with magic prefix)
 */
export function encodeToZeroWidth(text) {
  if (!text) return '';

  // Convert string to UTF-8 bytes
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);

  // Build byte sequence: magic prefix + data
  const allBytes = [...MAGIC, ...bytes];

  // Encode each byte as 4 zero-width characters (2 bits each)
  let result = '';
  for (const byte of allBytes) {
    result += ZW_MAP[(byte >> 6) & 0x03];  // bits 7-6
    result += ZW_MAP[(byte >> 4) & 0x03];  // bits 5-4
    result += ZW_MAP[(byte >> 2) & 0x03];  // bits 3-2
    result += ZW_MAP[byte & 0x03];          // bits 1-0
  }

  return result;
}

/**
 * Decode a zero-width character sequence back into the original string.
 * @param {string} zwStr - Zero-width character sequence
 * @returns {string} - Decoded text, or empty string on failure
 */
export function decodeFromZeroWidth(zwStr) {
  if (!zwStr) return '';

  const zwChars = [...zwStr].filter(ch => ch in ZW_REVERSE);

  if (zwChars.length === 0) return '';
  if (zwChars.length % 4 !== 0) return '';

  // Decode 4 zero-width chars -> 1 byte
  const bytes = [];
  let currentByte = 0;
  for (let i = 0; i < zwChars.length; i++) {
    const shift = 6 - (2 * (i % 4));
    currentByte |= (ZW_REVERSE[zwChars[i]] << shift);
    if (i % 4 === 3) {
      bytes.push(currentByte);
      currentByte = 0;
    }
  }

  // Verify magic prefix
  for (let i = 0; i < MAGIC.length; i++) {
    if (bytes[i] !== MAGIC[i]) {
      return ''; // Magic mismatch
    }
  }

  // Decode remaining bytes as UTF-8
  const decoder = new TextDecoder();
  const dataBytes = new Uint8Array(bytes.slice(MAGIC.length));
  return decoder.decode(dataBytes);
}

/**
 * Extract all zero-width characters from an arbitrary string.
 * Preserves order, strips all visible characters.
 * @param {string} str - Any string potentially containing zero-width chars
 * @returns {string} - Only the zero-width characters in order
 */
export function extractZeroWidth(str) {
  if (!str) return '';
  return [...str].filter(ch => ch in ZW_REVERSE).join('');
}
```

- [ ] **Step 2: Write extractor.js**

```javascript
// src/engines/extractor.js
import { extractZeroWidth, decodeFromZeroWidth } from './zeroWidth.js';

/**
 * Extract hidden secret message from code string.
 * @param {string} codeString - Complete source code (potentially with ZW chars)
 * @returns {{ success: boolean, message: string, error?: string }}
 */
export function extractSecret(codeString) {
  if (!codeString || typeof codeString !== 'string') {
    return { success: false, message: '', error: '请输入代码文本' };
  }

  // Step 1: Extract all zero-width characters
  const zwStr = extractZeroWidth(codeString);

  if (!zwStr || zwStr.length === 0) {
    return {
      success: false,
      message: '',
      error: '未检测到零宽字符。这段代码可能不包含隐藏信息。'
    };
  }

  // Step 2: Decode the zero-width sequence
  const decoded = decodeFromZeroWidth(zwStr);

  if (!decoded) {
    return {
      success: false,
      message: '',
      error: '解码失败。魔数验证未通过，可能不是CodePoemSteg生成的有效代码。'
    };
  }

  return {
    success: true,
    message: decoded
  };
}
```

- [ ] **Step 3: Write validators.js**

```javascript
// src/utils/validators.js

const MAX_SECRET_LENGTH = 500;

/**
 * Validate secret message input.
 * @param {string} text - The secret message to validate
 * @returns {{ valid: boolean, message: string, length: number }}
 */
export function validateSecret(text) {
  if (!text || typeof text !== 'string') {
    return { valid: false, message: '请输入秘密信息', length: 0 };
  }

  const trimmed = text.trim();

  if (trimmed.length === 0) {
    return { valid: false, message: '秘密信息不能为空', length: 0 };
  }

  if (trimmed.length > MAX_SECRET_LENGTH) {
    return {
      valid: false,
      message: `秘密信息过长（${trimmed.length}/${MAX_SECRET_LENGTH}），请精简内容`,
      length: trimmed.length
    };
  }

  // Check for control characters that might cause issues
  // eslint-disable-next-line no-control-regex
  const hasControlChars = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(trimmed);
  if (hasControlChars) {
    return {
      valid: false,
      message: '秘密信息包含不可见的控制字符，请使用普通文本',
      length: trimmed.length
    };
  }

  return { valid: true, message: '✓ 信息有效', length: trimmed.length };
}
```

---

### Task 2: Poetry Templates — JavaScript (4 templates)

**Files:**
- Create: `src/engines/templates/javascript.js`

**Interfaces:**
- Produces: `export const JAVASCRIPT_TEMPLATES = [...]`
- Each template: `{ id, title, style, lines: string[], commentStyle: '//', executableCode: string, zwspPosition: { afterLine: number } }`

- [ ] **Step 1: Write the full javascript.js with 4 templates**

```javascript
// src/engines/templates/javascript.js

export const JAVASCRIPT_TEMPLATES = [
  {
    id: 'js-variable-dance',
    title: '变量之舞',
    style: '自由诗',
    lines: [
      '让声明如蝶，轻落于作用域的枝头——',
      'let 是易变的季节，随风摇曳；',
      'const 是永恒的誓言，刻在石上；',
      'var 是古老的信使，穿越时间的迷雾。',
      '每一个名字都是一个容器，',
      '盛放着数字的梦、字符串的歌、布尔的真与假。',
      '它们在内存的河流中漂流，',
      '等待被调用、被引用、被释放。',
      '变量的本质不是存储，',
      '而是赋予虚无以意义——',
      '让计算机懂得人类的语言。'
    ],
    commentStyle: '//',
    executableCode: `// 变量之舞
const dance = () => {
  let season = 'spring';
  const eternal = 'forever';
  var ancient = 'timeless';

  console.log(\`Let \${season} dance with \${eternal} in \${ancient} time\`);
  console.log('变量之舞 —— CodePoemSteg');
};

dance();`,
    zwspPosition: { afterLine: 0 }
  },
  {
    id: 'js-loop-rhythm',
    title: '循环的韵律',
    style: '俳句风',
    lines: [
      'for 是朝日，',
      'while 是月光照海面，',
      '递归是回声。',
      '',
      '三行俳句书写不尽的循环——',
      '每一次迭代都是新生，',
      '每一个条件都是命运的分岔。',
      'do...while 先行动后思考，',
      'forEach 遍历万物而不留痕迹，',
      'break 是勇敢的决断，',
      'continue 是优雅的跳跃。',
      '在递归的深渊里，',
      '函数看见自己的倒影，',
      '那是无限吗？还是终结的条件？'
    ],
    commentStyle: '//',
    executableCode: `// 循环的韵律 - 俳句风
const rhythm = () => {
  // for 是朝日
  for (let i = 0; i < 3; i++) {
    console.log('朝日 '.repeat(i + 1).trim());
  }

  // while 是月光
  let moon = 3;
  while (moon > 0) {
    console.log('月光 ');
    moon--;
  }

  // 递归是回声
  const echo = (n) => {
    if (n <= 0) return;
    console.log('回声');
    echo(n - 1);
  };
  echo(3);

  console.log('循环的韵律 —— CodePoemSteg');
};

rhythm();`,
    zwspPosition: { afterLine: 1 }
  },
  {
    id: 'js-function-monologue',
    title: '函数的独白',
    style: '现代诗',
    lines: [
      '我是无名者，被赋予一个标识符。',
      '参数是我与世界交谈的唯一方式，',
      'return 是我存在的全部意义。',
      '',
      '箭头函数是最轻盈的姿态——',
      '() => 像一只飞鸟划过代码的天空。',
      '高阶函数将我作为参数传递，',
      '我在回调中重生、在闭包中记忆。',
      '柯里化让我学会等待，',
      'partial application 让我学会专注。',
      '但请记住每一个调用栈的深处，',
      '都有一个等待被理解的 this。'
    ],
    commentStyle: '//',
    executableCode: `// 函数的独白 - 现代诗
const monologue = () => {
  // 箭头函数：最轻盈的姿态
  const bird = (name) => \`\${name}划过代码的天空\`;

  // 高阶函数：在回调中重生
  const higher = (fn, arg) => fn(arg);

  // 闭包：记忆的力量
  const remember = (first) => (second) =>
    \`\${first} + \${second} = 完整\`;

  console.log(bird('飞鸟'));
  console.log(higher(bird, '思绪'));
  console.log(remember('过去')('未来'));
  console.log('函数的独白 —— CodePoemSteg');
};

monologue();`,
    zwspPosition: { afterLine: 0 }
  },
  {
    id: 'js-async-dream',
    title: '异步之梦',
    style: '抒情诗',
    lines: [
      'Promise 是一只信鸽，',
      '飞向未知的远方，',
      '带着 then 的期许和 catch 的忧虑。',
      '',
      'async 是时间的魔术师，',
      '让等待变成一件优雅的事——',
      'await 暂停了世界的钟摆，',
      '却不停下代码的心跳。',
      '事件循环是看不见的河流，',
      '承载着微任务和宏任务的方舟。',
      '在回调地狱的灰烬中，',
      '我们建造了 Promise 的天堂。',
      '异步不是延迟，',
      '而是给未来一个承诺。'
    ],
    commentStyle: '//',
    executableCode: `// 异步之梦 - 抒情诗
const dream = async () => {
  // Promise 信鸽
  const pigeon = (msg) =>
    new Promise((resolve) =>
      setTimeout(() => resolve(\`信鸽带来: \${msg}\`), 100)
    );

  // async/await 的优雅
  try {
    const message = await pigeon('远方的回音');
    console.log(message);
  } catch (e) {
    console.log('飞鸟迷途');
  }

  // Promise.all 的协奏
  const results = await Promise.all([
    pigeon('黎明'),
    pigeon('正午'),
    pigeon('黄昏')
  ]);
  console.log(results.join(' → '));
  console.log('异步之梦 —— CodePoemSteg');
};

dream();`,
    zwspPosition: { afterLine: 0 }
  }
];
```

---

### Task 3: Poetry Templates — Python (4 templates)

**Files:**
- Create: `src/engines/templates/python.js`

**Interfaces:**
- Produces: `export const PYTHON_TEMPLATES = [...]`
- Same template structure as JS but `commentStyle: '#'`

- [ ] **Step 1: Write the full python.js with 4 templates**

```javascript
// src/engines/templates/python.js

export const PYTHON_TEMPLATES = [
  {
    id: 'py-list-song',
    title: '列表之歌',
    style: '自由诗',
    lines: [
      '方括号是世界的容器——',
      '数字、字符串、甚至另一个自己，',
      '都在 [] 的怀抱中安然入睡。',
      '',
      'append() 是温柔的接纳，',
      'pop() 是目送远行的背影。',
      'slice 划过时间的切片，',
      '[::-1] 让记忆倒流。',
      '列表推导式是诗人的语法糖：',
      '[梦 for 梦 in 世界 if 梦 is not None]',
      '在迭代的旋律中，',
      '每一个元素都找到了自己的位置。',
      '有序是它的品格，可变是它的自由——',
      '列表是代码中最民主的国度。'
    ],
    commentStyle: '#',
    executableCode: `# 列表之歌
def sing_list():
    # 方括号：世界的容器
    world = ['数字', '字符串', '自我']
    world.append('梦想')  # 温柔的接纳

    # 列表推导式：诗人的语法糖
    dreams = [x for x in world if x is not None]

    # 遍历：每一个元素的位置
    for i, dream in enumerate(dreams):
        print(f"{i+1}. {dream}在这里安睡")

    print("列表之歌 —— CodePoemSteg")

sing_list()`,
    zwspPosition: { afterLine: 0 }
  },
  {
    id: 'py-dict-secret',
    title: '字典密语',
    style: '古典风',
    lines: [
      '键与值的联姻，在花括号中缔结——',
      'key 是唯一的誓言，value 是永恒的回应。',
      '如同古老的密码本，',
      '每一个键都对应一个被珍藏的意义。',
      '',
      'dict.get() 是小心翼翼的探问，',
      'dict.update() 是岁月叠加的年轮。',
      'items() 展开一卷婚姻的名册，',
      'keys() 唱出所有承诺的名字。',
      'O(1) 的查找是它的骄傲，',
      '哈希的智慧藏在简洁的语法之下。',
      '字典不语，却记得一切。'
    ],
    commentStyle: '#',
    executableCode: `# 字典密语 - 古典风
def dict_secret():
    # 键值联姻
    codex = {
        '春日': '花开',
        '夏夜': '蝉鸣',
        '秋风': '叶落',
        '冬雪': '寂静'
    }

    # 展开卷册
    for season, answer in codex.items():
        print(f"{season} 的密语是: {answer}")

    # 小心翼翼探问
    secret = codex.get('月光', '未收录的梦')
    print(f"月光的密语: {secret}")

    print("字典密语 —— CodePoemSteg")

dict_secret()`,
    zwspPosition: { afterLine: 0 }
  },
  {
    id: 'py-recursion-dream',
    title: '递归的梦',
    style: '哲理诗',
    lines: [
      '函数在镜中看见自己——',
      '那是一个更小的版本，做着同样的梦。',
      '递归是自我映照的艺术，',
      '每一次调用都是一次下沉，',
      '直到触及基底的岩石。',
      '',
      '斐波那契的兔子在递归树上跳跃，',
      '汉诺塔的金盘在柱间流转。',
      '但递归的深处藏着危险的美丽：',
      '栈溢出是梦境的反噬，',
      '尾递归是智慧的救赎。',
      '我们递归地理解递归——',
      '这本身就是一首递归的诗。'
    ],
    commentStyle: '#',
    executableCode: `# 递归的梦 - 哲理诗
def dream_recursion(n, depth=0):
    # 基底：梦的尽头
    if n <= 0:
        print(f"{'  ' * depth}梦醒于第{-n}层")
        return 0
    if n == 1:
        print(f"{'  ' * depth}第一缕晨光")
        return 1

    # 递归：在下沉中看见自己
    print(f"{'  ' * depth}下沉至第{n}层梦境")
    result = dream_recursion(n-1, depth+1) + dream_recursion(n-2, depth+1)
    print(f"{'  ' * depth}从第{n}层醒来")
    return result

print("递归之旅开始...")
dream_recursion(4)
print("递归的梦 —— CodePoemSteg")`,
    zwspPosition: { afterLine: 1 }
  },
  {
    id: 'py-decorator-night',
    title: '装饰者之夜',
    style: '抒情诗',
    lines: [
      '@ 符号是夜的冠冕，',
      '戴在函数的额头上。',
      '装饰者是幕后的裁缝，',
      '为平凡的函数缝上星光的披风。',
      '',
      '@staticmethod 是孤独的独白，',
      '@classmethod 是族群的合唱，',
      '@property 让方法穿上了属性的外衣，',
      '@lru_cache 是记忆的女神。',
      '闭包包裹着原初的意图，',
      '*args 和 **kwargs 是无限的信任。',
      '当你调用一个被装饰的函数，',
      '你不仅唤醒了它，也唤醒了所有守护它的星辰。'
    ],
    commentStyle: '#',
    executableCode: `# 装饰者之夜 - 抒情诗
def starlight(func):
    """为函数披上星光的装饰者"""
    def wrapper(*args, **kwargs):
        print("✨ 星光降临...")
        result = func(*args, **kwargs)
        print("✨ 星光隐去...")
        return result
    return wrapper

@starlight
def poem():
    print("我在星光中吟诵")
    return "诗已成"

@starlight
def echo(words):
    print(f"回响: {words}")

poem()
echo("装饰者之夜")
print("装饰者之夜 —— CodePoemSteg")`,
    zwspPosition: { afterLine: 0 }
  }
];
```

---

### Task 4: Poetry Templates — Java (4 templates)

**Files:**
- Create: `src/engines/templates/java.js`

**Interfaces:**
- Produces: `export const JAVA_TEMPLATES = [...]`
- Same template structure but `commentStyle: '//'`

- [ ] **Step 1: Write the full java.js with 4 templates**

```javascript
// src/engines/templates/java.js

export const JAVA_TEMPLATES = [
  {
    id: 'java-class-birth',
    title: '类的诞生',
    style: '史诗风',
    lines: [
      '在源文件的深渊中，',
      'class 关键字如创世之音——',
      'private 是内省的低语，',
      'public 是向世界宣告的存在。',
      '',
      '字段是类的骨骼，',
      '方法 是类的灵魂，',
      '构造器赋予生命以初始形态。',
      'new 是诞生仪式，',
      '在堆内存中展开一个崭新的宇宙。',
      'static 属于类本身——永恒的属性，',
      'final 是不可更改的命运。',
      '每一个对象都是一个微型的宇宙，',
      '在 JVM 的星辰大海中运行。'
    ],
    commentStyle: '//',
    executableCode: `// 类的诞生 - 史诗风
public class PoemOfClass {
    // 字段：类的骨骼
    private final String name;
    private final int age;

    // 构造器：生命的初始形态
    public PoemOfClass(String name, int age) {
        this.name = name;
        this.age = age;
    }

    // 方法：类的灵魂
    public void recite() {
        System.out.println(name + "已存在" + age + "个纪元");
        System.out.println("在JVM的星辰中运行");
    }

    public static void main(String[] args) {
        PoemOfClass poem = new PoemOfClass("类之诗", 42);
        poem.recite();
        System.out.println("类的诞生 —— CodePoemSteg");
    }
}`,
    zwspPosition: { afterLine: 0 }
  },
  {
    id: 'java-interface-contract',
    title: '接口的约定',
    style: '契约诗',
    lines: [
      'interface 是一纸契约——',
      '签下它，就必须实现所有的承诺。',
      '没有实现体的方法是未完成的誓言，',
      'default 方法给了梦想一个温柔的缓冲。',
      '',
      'implements 是一生的负担和荣耀，',
      '一个类可以签署多份契约，',
      '却只能继承一个父亲的血脉。',
      '接口是抽象的最高形式——',
      '它不问你是谁，只问你能否做到。',
      '多态因此而美丽：',
      '同一个接口，千万种实现，',
      '如同同一个音符，千万种回响。'
    ],
    commentStyle: '//',
    executableCode: `// 接口的约定 - 契约诗
interface Poetry {
    String recite();
    default String sigh() {
        return "这是接口的叹息...";
    }
}

class Sonnet implements Poetry {
    private final String theme;

    public Sonnet(String theme) {
        this.theme = theme;
    }

    @Override
    public String recite() {
        return "十四行诗诉说: " + theme;
    }
}

public class ContractOfInterface {
    public static void main(String[] args) {
        Poetry poem = new Sonnet("契约之美");
        System.out.println(poem.recite());
        System.out.println(poem.sigh());
        System.out.println("接口的约定 —— CodePoemSteg");
    }
}`,
    zwspPosition: { afterLine: 0 }
  },
  {
    id: 'java-inheritance-tree',
    title: '继承之树',
    style: '自然诗',
    lines: [
      'extends 是一棵家族树的根——',
      '子类从父类继承骨骼与记忆。',
      'super 是回溯先祖的咒语，',
      '@Override 是改写命运的宣言。',
      '',
      'Object 是所有类的始祖，',
      '在继承树的顶端静默地守望。',
      'toString() 是自我介绍的仪式，',
      'equals() 是确认同源的标记，',
      'hashCode() 是散落在哈希表中的星座。',
      '继承是代码的基因工程，',
      '但过深的层次如同过于茂密的森林，',
      '阳光难以穿透——组合优于继承，',
      '这是大地的智慧，也是代码的智慧。'
    ],
    commentStyle: '//',
    executableCode: `// 继承之树 - 自然诗
class Tree {
    protected String species;

    public Tree(String species) {
        this.species = species;
    }

    public String grow() {
        return species + "在生长";
    }
}

class Oak extends Tree {
    private final int rings;

    public Oak(int rings) {
        super("橡树");
        this.rings = rings;
    }

    @Override
    public String grow() {
        return super.grow() + "，年轮" + rings + "圈";
    }
}

public class InheritanceTree {
    public static void main(String[] args) {
        Tree tree = new Oak(100);
        System.out.println(tree.grow());
        System.out.println("继承之树 —— CodePoemSteg");
    }
}`,
    zwspPosition: { afterLine: 0 }
  },
  {
    id: 'java-generic-journey',
    title: '泛型的旅程',
    style: '哲理诗',
    lines: [
      '<T> 是未命名的可能性——',
      '类型参数化让代码超越了具体的束缚。',
      'List<T> 可以盛放任何类型的梦，',
      'Map<K,V> 连接任意的键与值。',
      '',
      '类型擦除是编译器的魔法：',
      '泛型只在编译期存在，运行时化为无形。',
      '但这无损泛型的美丽——',
      '它承诺了类型安全，而不索取运行时的代价。',
      '通配符 ? 是包容的姿势，',
      '? extends 是希望的边界，',
      '? super 是回溯的勇气。',
      '泛型教会我们：',
      '越抽象，越自由；越具体，越受限。'
    ],
    commentStyle: '//',
    executableCode: `// 泛型的旅程 - 哲理诗
import java.util.*;

class Dream<T> {
    private final T content;

    public Dream(T content) {
        this.content = content;
    }

    public T unfold() {
        return content;
    }

    public static <E> void travel(List<E> dreams) {
        for (E dream : dreams) {
            System.out.println("梦境: " + dream);
        }
    }
}

public class GenericJourney {
    public static void main(String[] args) {
        Dream<String> hope = new Dream<>("希望");
        System.out.println(hope.unfold());

        List<String> dreams = Arrays.asList("自由", "爱", "真理");
        Dream.travel(dreams);

        System.out.println("泛型的旅程 —— CodePoemSteg");
    }
}`,
    zwspPosition: { afterLine: 0 }
  }
];
```

---

### Task 5: Templates Index + Poem Generator + Code Builder

**Files:**
- Create: `src/engines/templates/index.js`
- Create: `src/engines/poemGenerator.js`
- Create: `src/engines/codeBuilder.js`

**Interfaces:**
- Consumes: `encodeToZeroWidth` from `zeroWidth.js`
- Produces: `generatePoem(secret, language, style?)`, `buildCode(poemData, language)`, `POEM_TEMPLATES`, `getTemplatesByLanguage(lang)`, `getStyleOptions(lang)`

- [ ] **Step 1: Write templates/index.js**

```javascript
// src/engines/templates/index.js
export { JAVASCRIPT_TEMPLATES } from './javascript.js';
export { PYTHON_TEMPLATES } from './python.js';
export { JAVA_TEMPLATES } from './java.js';

import { JAVASCRIPT_TEMPLATES } from './javascript.js';
import { PYTHON_TEMPLATES } from './python.js';
import { JAVA_TEMPLATES } from './java.js';

/** Flat array of all poem templates */
export const POEM_TEMPLATES = [
  ...JAVASCRIPT_TEMPLATES,
  ...PYTHON_TEMPLATES,
  ...JAVA_TEMPLATES,
];

const LANGUAGE_MAP = {
  javascript: JAVASCRIPT_TEMPLATES,
  python: PYTHON_TEMPLATES,
  java: JAVA_TEMPLATES,
};

const LANGUAGE_NAMES = {
  javascript: 'JavaScript',
  python: 'Python',
  java: 'Java',
};

/**
 * Get templates filtered by language.
 * @param {string} lang - 'javascript' | 'python' | 'java'
 * @returns {Array} Matching templates
 */
export function getTemplatesByLanguage(lang) {
  return LANGUAGE_MAP[lang] || [];
}

/**
 * Get available poetry styles for a given language.
 * @param {string} lang - 'javascript' | 'python' | 'java'
 * @returns {Array<{ value: string, label: string }>}
 */
export function getStyleOptions(lang) {
  const templates = getTemplatesByLanguage(lang);
  const seen = new Set();
  const options = [];
  for (const t of templates) {
    if (!seen.has(t.style)) {
      seen.add(t.style);
      options.push({ value: t.style, label: t.style });
    }
  }
  return options;
}

/**
 * Get display name for a language key.
 * @param {string} lang
 * @returns {string}
 */
export function getLanguageName(lang) {
  return LANGUAGE_NAMES[lang] || lang;
}
```

- [ ] **Step 2: Write poemGenerator.js**

```javascript
// src/engines/poemGenerator.js
import { encodeToZeroWidth } from './zeroWidth.js';
import { POEM_TEMPLATES, getTemplatesByLanguage } from './templates/index.js';

/**
 * Pick a random element from an array.
 */
function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generate a poem object with the secret message embedded as zero-width chars.
 * @param {string} secret - The secret message to hide
 * @param {string} language - 'javascript' | 'python' | 'java'
 * @param {string} [style] - Optional style filter
 * @returns {{ title: string, lines: string[], executableCode: string, commentStyle: string, zwspPosition: { afterLine: number }, templateId: string, language: string, style: string }}
 */
export function generatePoem(secret, language, style) {
  // Filter templates by language
  let candidates = getTemplatesByLanguage(language);

  // Further filter by style if specified
  if (style && candidates.some(t => t.style === style)) {
    candidates = candidates.filter(t => t.style === style);
  }

  // If no templates match, fall back to all templates for that language
  if (candidates.length === 0) {
    candidates = getTemplatesByLanguage(language);
  }

  // If still nothing, use all templates
  if (candidates.length === 0) {
    candidates = POEM_TEMPLATES;
  }

  // Pick a random template
  const template = pickRandom(candidates);

  // Encode the secret as zero-width characters
  const zwspString = encodeToZeroWidth(secret);

  // Insert zero-width characters into the poem at the specified position
  const lines = [...template.lines];
  const insertAfter = template.zwspPosition.afterLine;
  if (insertAfter < lines.length) {
    lines[insertAfter] = lines[insertAfter] + zwspString;
  } else {
    // Fallback: append to last line
    lines[lines.length - 1] = lines[lines.length - 1] + zwspString;
  }

  return {
    title: template.title,
    lines,
    executableCode: template.executableCode,
    commentStyle: template.commentStyle,
    zwspPosition: { ...template.zwspPosition },
    templateId: template.id,
    language,
    style: template.style,
  };
}
```

- [ ] **Step 3: Write codeBuilder.js**

```javascript
// src/engines/codeBuilder.js
import { encodeToZeroWidth } from './zeroWidth.js';

/**
 * Build complete executable source code from poem data.
 * The comment lines contain the poem text and the embedded zero-width characters.
 * @param {object} poemData - Result from generatePoem()
 * @param {string} language - 'javascript' | 'python' | 'java'
 * @returns {string} Complete source code string
 */
export function buildCode(poemData, language) {
  const { title, lines, executableCode, commentStyle } = poemData;

  // Build the poem comment block
  let commentPrefix;
  let blockStart = '';
  let blockEnd = '';

  if (commentStyle === '#') {
    commentPrefix = '# ';
  } else if (commentStyle === '//') {
    commentPrefix = '// ';
  } else if (commentStyle === '/* */') {
    commentPrefix = ' * ';
    blockStart = '/*\n';
    blockEnd = ' */\n';
  } else {
    commentPrefix = '// ';
  }

  // Build commented poem lines
  let poemBlock = blockStart;
  if (blockStart) {
    poemBlock += ` * ${title}\n`;
  } else {
    poemBlock += `${commentPrefix}${title}\n`;
  }

  for (const line of lines) {
    if (line.trim() === '') {
      poemBlock += `${commentPrefix.trimEnd()}\n`;
    } else {
      poemBlock += `${commentPrefix}${line}\n`;
    }
  }
  poemBlock += blockEnd;

  // Combine poem comment + executable code
  let fullCode;
  if (commentStyle === '/* */' || commentStyle === '#') {
    fullCode = poemBlock + '\n' + executableCode;
  } else {
    fullCode = poemBlock + '\n' + executableCode;
  }

  return fullCode.trim() + '\n';
}
```

---

### Task 6: Vue Frontend — Configuration Files + Entry Point

**Files:**
- Create: `index.html`
- Create: `package.json`
- Create: `vite.config.js`
- Create: `public/favicon.svg`
- Create: `src/main.js`
- Create: `src/style.css`

**Interfaces:**
- Produces: Full Vue 3 application shell, global styles, build configuration

- [ ] **Step 1: Write index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="CodePoemSteg — 代码隐写术 × 代码诗歌。将秘密信息隐藏在可运行的诗意代码中。" />
  <title>CodePoemSteg — 代码隐写术 × 代码诗歌</title>
  <link rel="icon" type="image/svg+xml" href="/CodePoemSteg/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@300;400;500;600&family=Noto+Serif+SC:wght@400;500;600;700&display=swap" rel="stylesheet" />
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

- [ ] **Step 2: Write package.json**

```json
{
  "name": "code-poem-steg",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "description": "CodePoemSteg — 代码隐写术 × 代码诗歌",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "deploy": "gh-pages -d dist"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "highlight.js": "^11.9.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "gh-pages": "^6.1.0",
    "vite": "^5.1.0"
  }
}
```

- [ ] **Step 3: Write vite.config.js**

```javascript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '/CodePoemSteg/',
  plugins: [vue()],
})
```

- [ ] **Step 4: Write public/favicon.svg**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#667eea"/>
      <stop offset="100%" stop-color="#764ba2"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#g)"/>
  <text x="32" y="44" font-size="36" text-anchor="middle" fill="white" font-family="monospace">&lt;/&gt;</text>
</svg>
```

- [ ] **Step 5: Write src/main.js**

```javascript
import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

// Configure highlight.js
import hljs from 'highlight.js'
import 'highlight.js/styles/atom-one-dark.css'

const app = createApp(App)

// Make hljs available globally for components
app.config.globalProperties.$hljs = hljs

app.mount('#app')
```

- [ ] **Step 6: Write src/style.css**

```css
/* ========================================
   CodePoemSteg — Global Styles
   Dark theme + Star Dust aesthetic
   ======================================== */

:root {
  /* Colors */
  --bg-primary: #0a0a1a;
  --bg-card: rgba(20, 20, 50, 0.7);
  --bg-card-hover: rgba(30, 30, 70, 0.8);
  --text-primary: #e0e0e0;
  --text-secondary: #a0a0b8;
  --text-muted: #6a6a8a;
  --accent-purple: #667eea;
  --accent-purple-deep: #764ba2;
  --accent-gold: #f0c27a;
  --accent-success: #00b894;
  --accent-error: #e17055;
  --accent-js: #f7df1e;
  --accent-python: #3776ab;
  --accent-java: #f89820;

  /* Gradients */
  --gradient-primary: linear-gradient(135deg, #667eea, #764ba2);
  --gradient-gold: linear-gradient(135deg, #f0c27a, #c89b3b);

  /* Spacing */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;

  /* Shadows */
  --shadow-card: 0 8px 32px rgba(0, 0, 0, 0.4);
  --shadow-glow: 0 0 20px rgba(102, 126, 234, 0.3);
  --shadow-glow-strong: 0 0 40px rgba(102, 126, 234, 0.5);

  /* Transitions */
  --transition-fast: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  --transition-normal: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);

  /* Typography */
  --font-code: 'Fira Code', 'Cascadia Code', 'JetBrains Mono', monospace;
  --font-text: 'Noto Serif SC', 'Source Han Serif SC', 'STSong', serif;
}

/* Reset */
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  font-size: 16px;
  scroll-behavior: smooth;
}

body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: var(--font-text);
  line-height: 1.7;
  min-height: 100vh;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  position: relative;
  min-height: 100vh;
}

/* Typography */
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-text);
  font-weight: 600;
  line-height: 1.4;
}

code, pre, .code-font {
  font-family: var(--font-code);
}

/* Glass card effect */
.glass-card {
  background: var(--bg-card);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}

.glass-card:hover {
  background: var(--bg-card-hover);
  border-color: rgba(255, 255, 255, 0.12);
  transition: var(--transition-normal);
}

/* Gradient button */
.btn-gradient {
  background: var(--gradient-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  padding: 12px 28px;
  font-size: 1rem;
  font-family: var(--font-text);
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition-normal);
  box-shadow: var(--shadow-glow);
  letter-spacing: 0.5px;
}

.btn-gradient:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-glow-strong);
}

.btn-gradient:active {
  transform: translateY(0);
}

.btn-gradient:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* Secondary button */
.btn-secondary {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-primary);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-md);
  padding: 10px 24px;
  font-size: 0.95rem;
  font-family: var(--font-text);
  cursor: pointer;
  transition: var(--transition-normal);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.3);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(102, 126, 234, 0.5);
}

/* Selection */
::selection {
  background: rgba(102, 126, 234, 0.4);
  color: white;
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

@keyframes glowPulse {
  0%, 100% { box-shadow: 0 0 20px rgba(102, 126, 234, 0.3); }
  50% { box-shadow: 0 0 40px rgba(102, 126, 234, 0.6); }
}

@keyframes slideInRight {
  from { opacity: 0; transform: translateX(20px); }
  to { opacity: 1; transform: translateX(0); }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

.animate-fade-in-up {
  animation: fadeInUp 0.6s ease-out;
}

/* Utility */
.text-gradient {
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.text-gold {
  color: var(--accent-gold);
}
```

---

### Task 7: Vue Frontend — ParticleBackground + App

**Files:**
- Create: `src/components/ParticleBackground.vue`
- Create: `src/App.vue`

**Interfaces:**
- ParticleBackground: No props, emits nothing. Self-contained Canvas animation.
- App: Provides root layout, tab state, hosts all child components.

- [ ] **Step 1: Write ParticleBackground.vue**

```vue
<template>
  <canvas ref="canvasRef" class="particle-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref(null)
let animationId = null
let particles = []
let mouse = { x: null, y: null, radius: 100 }

const PARTICLE_COUNT = 200
const CONNECT_DISTANCE = 150

class Particle {
  constructor(canvas) {
    this.canvas = canvas
    this.x = Math.random() * canvas.width
    this.y = Math.random() * canvas.height
    this.vx = (Math.random() - 0.5) * 0.5
    this.vy = (Math.random() - 0.5) * 0.5
    this.size = Math.random() * 2 + 0.5
    this.opacity = Math.random() * 0.5 + 0.3
    this.hue = 250 + Math.random() * 30 // 250-280: purple-blue range
  }

  update(mouse) {
    // Move
    this.x += this.vx
    this.y += this.vy

    // Wrap around edges
    if (this.x < 0) this.x = this.canvas.width
    if (this.x > this.canvas.width) this.x = 0
    if (this.y < 0) this.y = this.canvas.height
    if (this.y > this.canvas.height) this.y = 0

    // Mouse repulsion
    if (mouse.x !== null && mouse.y !== null) {
      const dx = this.x - mouse.x
      const dy = this.y - mouse.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius
        const angle = Math.atan2(dy, dx)
        this.vx += Math.cos(angle) * force * 0.02
        this.vy += Math.sin(angle) * force * 0.02
      }
    }

    // Damping
    this.vx *= 0.999
    this.vy *= 0.999

    // Speed limit
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
    if (speed > 1) {
      this.vx = (this.vx / speed) * 1
      this.vy = (this.vy / speed) * 1
    }
  }

  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fillStyle = `hsla(${this.hue}, 70%, 60%, ${this.opacity})`
    ctx.fill()
  }
}

function initParticles(canvas) {
  particles = []
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle(canvas))
  }
}

function connectParticles(ctx) {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x
      const dy = particles[i].y - particles[j].y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < CONNECT_DISTANCE) {
        const opacity = (1 - dist / CONNECT_DISTANCE) * 0.15
        ctx.beginPath()
        ctx.moveTo(particles[i].x, particles[i].y)
        ctx.lineTo(particles[j].x, particles[j].y)
        ctx.strokeStyle = `hsla(260, 70%, 60%, ${opacity})`
        ctx.lineWidth = 0.5
        ctx.stroke()
      }
    }
  }
}

function animate(ctx, canvas) {
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // Update and connect
  particles.forEach(p => p.update(mouse))
  connectParticles(ctx)

  // Draw particles
  particles.forEach(p => p.draw(ctx))

  animationId = requestAnimationFrame(() => animate(ctx, canvas))
}

function resizeCanvas(canvas) {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  resizeCanvas(canvas)
  initParticles(canvas)
  animate(ctx, canvas)

  window.addEventListener('resize', () => {
    resizeCanvas(canvas)
    initParticles(canvas)
  })

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX
    mouse.y = e.clientY
  })

  window.addEventListener('mouseleave', () => {
    mouse.x = null
    mouse.y = null
  })
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})
</script>

<style scoped>
.particle-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
}
</style>
```

- [ ] **Step 2: Write App.vue**

```vue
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
```

---

### Task 8: Vue Frontend — SecretInput + LanguageSelector + StyleSelector

**Files:**
- Create: `src/components/SecretInput.vue`
- Create: `src/components/LanguageSelector.vue`
- Create: `src/components/StyleSelector.vue`

**Interfaces:**
- SecretInput: `modelValue: string`, emits `update:modelValue`. Displays char count + ZWSP preview dots.
- LanguageSelector: `modelValue: string`, emits `update:modelValue`. 3 language cards.
- StyleSelector: `modelValue: string`, emits `update:modelValue`. `styles: Array<{value, label}>`. Tag-based.

- [ ] **Step 1: Write SecretInput.vue**

```vue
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
```

- [ ] **Step 2: Write LanguageSelector.vue**

```vue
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
```

- [ ] **Step 3: Write StyleSelector.vue**

```vue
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
```

---

### Task 9: Vue Frontend — CodePreview + PoemCreator + ExtractorPanel

**Files:**
- Create: `src/components/CodePreview.vue`
- Create: `src/components/PoemCreator.vue`
- Create: `src/components/ExtractorPanel.vue`

**Interfaces:**
- CodePreview: `code: string`, `language: string`, `title: string`. Syntax highlighting, copy, run.
- PoemCreator: Orchestrates SecretInput → LanguageSelector → StyleSelector → generate → CodePreview.
- ExtractorPanel: Standalone textarea + extract button + result card.

- [ ] **Step 1: Write CodePreview.vue**

```vue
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
```

- [ ] **Step 2: Write PoemCreator.vue**

```vue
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
              {{ line || ' ' }}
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
```

- [ ] **Step 3: Write ExtractorPanel.vue**

```vue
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
```

---

### Task 10: README.md + Final Integration

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write README.md**

```markdown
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
| ZERO WIDTH SPACE | `​` | 00 |
| ZERO WIDTH NON-JOINER | `‌` | 01 |
| ZERO WIDTH JOINER | `‍` | 10 |
| ZERO WIDTH NO-BREAK SPACE | `﻿` | 11 |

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

MIT License — 详见 [LICENSE](LICENSE) 文件。

---

<p align="center">
  <em>代码如诗，隐写入梦。</em><br/>
  <sub>Made with ❤️ and lots of zero-width characters</sub>
</p>
```

---

## Verification Checklist

After all files are created, run these verifications:

- [ ] **V1: Install dependencies**

```bash
cd /work/CodePoemSteg && npm install
```
Expected: All packages install successfully.

- [ ] **V2: Build project**

```bash
cd /work/CodePoemSteg && npm run build
```
Expected: Build completes with zero errors. `dist/` directory created.

- [ ] **V3: Test zero-width round-trip**

```bash
cd /work/CodePoemSteg && node -e "
import { encodeToZeroWidth, decodeFromZeroWidth, extractZeroWidth } from './src/engines/zeroWidth.js';

// Test 1: Basic round-trip
const testCases = [
  'Hello World',
  '你好，世界！',
  '密码是42',
  'The quick brown fox jumps over the lazy dog',
  '🔐✨📝',
  'a'.repeat(500),
];

let allPassed = true;
for (const test of testCases) {
  const encoded = encodeToZeroWidth(test);
  const decoded = decodeFromZeroWidth(encoded);
  if (decoded !== test) {
    console.log('FAIL:', JSON.stringify(test), '→', JSON.stringify(decoded));
    allPassed = false;
  }
}

// Test 2: extractZeroWidth from mixed content
const secret = 'my secret';
const encoded = encodeToZeroWidth(secret);
const mixed = 'some visible text ' + encoded + ' more visible text';
const extracted = extractZeroWidth(mixed);
const decoded2 = decodeFromZeroWidth(extracted);
if (decoded2 !== secret) {
  console.log('FAIL extract test:', JSON.stringify(decoded2));
  allPassed = false;
}

// Test 3: Magic number validation (tampered data)
const tampered = encodeToZeroWidth('test');
// Flip first zero-width char
const chars = [...tampered];
chars[0] = '‍'; // change from potentially 200b to 200d
const tamperedStr = chars.join('');
const decodedTampered = decodeFromZeroWidth(tamperedStr);
if (decodedTampered !== '') {
  console.log('FAIL: tampered data should return empty');
  allPassed = false;
}

// Test 4: Empty string
if (encodeToZeroWidth('') !== '' || decodeFromZeroWidth('') !== '') {
  console.log('FAIL: empty string handling');
  allPassed = false;
}

if (allPassed) {
  console.log('ALL TESTS PASSED ✓');
} else {
  console.log('SOME TESTS FAILED ✗');
  process.exit(1);
}
"
```
Expected: `ALL TESTS PASSED ✓`

- [ ] **V4: Test extractor.js**

```bash
cd /work/CodePoemSteg && node -e "
import { extractSecret } from './src/engines/extractor.js';
import { encodeToZeroWidth } from './src/engines/zeroWidth.js';

// Test: extract from code-like string
const secret = 'test message';
const zw = encodeToZeroWidth(secret);
const code = '// Poem title ' + zw + '\nconsole.log(\"hello\");';
const result = extractSecret(code);
console.log('Extract result:', JSON.stringify(result));
if (result.success && result.message === secret) {
  console.log('EXTRACTOR TEST PASSED ✓');
} else {
  console.log('EXTRACTOR TEST FAILED ✗');
  process.exit(1);
}

// Test: empty code
const result2 = extractSecret('');
if (result2.success === false) {
  console.log('EMPTY INPUT TEST PASSED ✓');
} else {
  console.log('EMPTY INPUT TEST FAILED ✗');
  process.exit(1);
}
"
```
Expected: Both tests pass.

- [ ] **V5: Test full pipeline (generate + extract)**

```bash
cd /work/CodePoemSteg && node -e "
import { generatePoem } from './src/engines/poemGenerator.js';
import { buildCode } from './src/engines/codeBuilder.js';
import { extractSecret } from './src/engines/extractor.js';

const secret = 'CodePoemSteg 测试消息 ✓';
const poem = generatePoem(secret, 'javascript');
const code = buildCode(poem, 'javascript');

console.log('Generated code (first 200 chars):');
console.log(code.substring(0, 200));
console.log('...');

const result = extractSecret(code);
console.log('Extraction result:', result.success ? 'SUCCESS' : 'FAILED');
console.log('Extracted message:', JSON.stringify(result.message));
console.log('Original message: ', JSON.stringify(secret));
console.log('Match:', result.message === secret ? 'YES ✓' : 'NO ✗');

if (result.message !== secret) process.exit(1);
"
```
Expected: Match YES ✓

- [ ] **V6: Verify dist/ output exists**
```bash
ls -la /work/CodePoemSteg/dist/
```
Expected: `index.html`, `assets/` directory with JS and CSS files.

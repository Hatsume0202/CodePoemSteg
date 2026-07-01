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

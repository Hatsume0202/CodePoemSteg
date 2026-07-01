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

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

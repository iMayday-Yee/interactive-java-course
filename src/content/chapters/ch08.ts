import type { Chapter } from '../../types/content'

export const chapter08: Chapter = {
  id: 'chapter-8',
  number: 8,
  title: '泛型',
  subtitle: '给容器贴上编译期类型安检条：搞懂类型擦除的来龙去脉，用通配符与 PECS 口诀管好谁能读、谁能写。',
  lessons: [
    {
      id: 'c8l1',
      chapter: 8,
      title: '泛型类与泛型方法',
      summary: '泛型把类型检查提前到编译期，省掉手写强转与运行时崩溃风险；类型实参只能是引用类型。',
      steps: [
        {
          id: 'c8l1-s1',
          type: 'goal',
          content: {
            text: '你能定义泛型类与泛型方法，理解类型参数的作用域与自动推断，并写出带类型上界的泛型方法。',
            checklist: ['会写泛型类 `Box<T>`', '会写泛型方法 `<T> T first(...)`', '知道上界 `<T extends Number>` 的作用'],
          },
        },
        {
          id: 'c8l1-s2',
          type: 'concept',
          content: {
            title: '给容器和算法贴上编译期“安检条”',
            paragraphs: [
              '在 Java 5 引入泛型之前，`ArrayList` 就像一个没贴标签的大纸箱，里面统一按 `Object` 存取——你刚塞完 `"java"` 又顺手塞进一个 `42`，编译器一声不吭；等后面取出来强转 `(String) list.get(1)` 时，程序才当场在运行时炸出 `ClassCastException`。**泛型（Generics）**就是给容器或算法贴上一张编译期“安检条”（比如 `List<String>`）：塞错类型直接编译报错，取出来也不用再手写强转。',
              '`class Box<T>` 里的 `T` 叫**类型参数（Type Parameter）**，相当于先给具体类型占个位；实际使用时写成 `Box<String>` 或 `Box<Integer>` 叫**参数化类型（Parameterized Type）**。类代码只写一份，编译期却能按不同类型严格把关。',
              '普通类里的单个方法也可以独立使用泛型，叫**泛型方法（Generic Method）**，语法是把 `<T>` 放在返回类型前面：`static <T> T first(List<T> items)`。调用时通常不用手动标出类型，编译器看一眼你传的实参就能自动完成**类型推断（Type Inference）**。',
              '如果方法里不光要搬运 `T`，还要调用它身上的方法（比如比大小或转成 `double`），就得给 `T` 划定**类型上界（Upper Bound）**：例如 `<T extends Number>` 表示传入的类型必须是 `Number` 或其子类，这样方法内部就能名正言顺地调用 `doubleValue()`。',
              '注意 Java 泛型的类型实参**只能是引用类型**：写 `Box<int>` 会直接编译失败，必须用包装类 `Box<Integer>`，存取 `int` 时由自动装箱与自动拆箱帮你衔接。',
              '对比你熟悉的语言：Go 1.18+ 的 `[T any]` 同样在编译期检查类型参数；Python 的 `list[str]` 类型标注默认只给静态检查工具看，运行时并不会阻止你往列表里混塞其他类型。',
            ],
            table: {
              headers: ['写法', '标准术语与含义', '示例'],
              rows: [
                ['`Box<T>`', '泛型类（类型参数挂在类上）', '`Box<String>`'],
                ['`<T> T first(...)`', '泛型方法（`<T>` 写在返回类型前）', '`first(Arrays.asList("a"))`'],
                ['`<T extends Number>`', '类型上界（限定可调用的方法）', '方法内可调 `doubleValue()`'],
                ['`List<String>`', '参数化类型（绑定具体类型实参）', '编译期拦住非 `String` 元素'],
              ],
            },
            note: '泛型的核心价值不是“少敲几个强转字符”，而是把运行时才会引爆的类型错误提前拦在编译期。',
          },
        },
        {
          id: 'c8l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：泛型 Box 保存不同类型',
                code: `class Box<T> {
    private T value;

    Box(T value) {
        this.value = value;
    }

    T get() {
        return value;
    }

    void set(T value) {
        this.value = value;
    }
}

public class BoxDemo {
    public static void main(String[] args) {
        Box<String> text = new Box<>("java");
        Box<Integer> number = new Box<>(42);
        System.out.println(text.get());
        System.out.println(number.get() + 1);
    }
}`,
                output: 'java\n43',
                lineNotes: {
                  1: 'T 是类型参数，定义类时先占位，实例化时再绑定具体类型。',
                  2: '字段类型写成 T，不用为 String 和 Integer 各抄一遍类。',
                  8: 'get() 返回 T；对 Box<String> 来说编译器直接认出返回值是 String，无需强转。',
                  19: '右侧 new Box<> 使用菱形语法 <>（JDK 1.7+），自动沿用左侧声明的 String。',
                  20: '42 自动装箱为 Integer 存入 Box<Integer>。',
                  21: '取出来就是 String，直接打印。',
                  22: '取出的 Integer 自动拆箱成 int 后参与 + 1 运算。',
                },
                takeaway: '泛型类一套代码就能服务多种引用类型；配合菱形语法 `<>` 声明简洁，取元素既不用手写强转也不怕转错。',
              },
              {
                name: '场景 2：泛型方法与类型上界',
                code: `import java.util.Arrays;
import java.util.List;

public class GenericMethod {
    static <T> T first(List<T> items) {
        return items.get(0);
    }

    static <T extends Comparable<T>> T max(T a, T b) {
        return a.compareTo(b) >= 0 ? a : b;
    }

    public static void main(String[] args) {
        System.out.println(first(Arrays.asList("a", "b")));
        System.out.println(max(3, 7));
        System.out.println(max("apple", "banana"));
    }
}`,
                output: 'a\n7\nbanana',
                lineNotes: {
                  5: '返回类型前的 <T> 声明这是一个泛型方法，T 的作用域仅限当前方法。',
                  6: '取出首个元素，返回值类型与传入列表的元素类型自动一致。',
                  9: '上界 Comparable<T> 要求传入类型必须能互相比较，否则编译期直接报错。',
                  10: '有了上界担保，方法内可以放心调用 compareTo。',
                  14: 'Arrays.asList("a", "b") 生成 List<String>，编译器自动推断 T = String。',
                  15: '从两个 int 实参自动装箱并推断 T = Integer。',
                  16: '从两个 String 实参推断 T = String，同一个 max 方法直接复用。',
                },
                takeaway: '泛型方法把 `<T>` 写在返回类型前；加上 `extends` 上界后，方法内部就能安全调用上界类型的方法。',
              },
            ],
          },
        },
        {
          id: 'c8l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '下面哪个泛型用法不合法？',
            options: ['`Box<String> box = new Box<>("x");`', '`List<Integer> nums = new ArrayList<>();`', '`Box<int> box = new Box<>(1);`', '`<T extends Number> double sum(T a)`'],
            answerIndex: 2,
            explanation: '泛型的类型实参只能是引用类型，`int` 不能直接放进尖括号；应改用包装类 `Integer`，由自动装箱处理基本类型转换。',
          },
        },
        {
          id: 'c8l1-quiz-2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '补全下面泛型方法的类型上界关键字，使方法内可以安全调用 `Number` 的 `doubleValue()`：',
            before: 'static <T ',
            after: ' Number> double toDouble(T val) { return val.doubleValue(); }',
            answers: ['extends'],
            placeholder: '填入一个关键字',
            explanation: '在泛型上界声明中，无论上界是类（如 `Number`）还是接口（如 `Comparable<T>`），Java 统一使用关键字 `extends`，不写 `implements`。',
          },
        },
        {
          id: 'c8l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c8l1-max',
            task: '实现泛型方法 `<T extends Comparable<T>> T max(T a, T b)`。读入两个整数，输出较大者。',
            io: `输入：两个整数
输出：较大值
样例：输入 3 7 → 输出 7
约束：必须使用带边界的泛型方法。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static <T extends Comparable<T>> T max(T a, T b) {
        // 比较并返回较大者
        return a;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        System.out.println(max(a, b));
    }
}`,
            hints: [
              '概念回顾：`Comparable<T>` 提供 compareTo，返回值 >= 0 表示当前对象不小于参数。',
              '解题方向：`return a.compareTo(b) >= 0 ? a : b;`。',
              '关键 API：`Comparable.compareTo`。',
            ],
            tests: [
              {
                label: '第二个更大',
                kind: 'normal',
                stdin: '3 7\n',
                expectedStdout: '7\n',
              },
              {
                label: '两个相等',
                kind: 'edge',
                stdin: '5 5\n',
                expectedStdout: '5\n',
              },
              {
                label: '都是负数',
                kind: 'tricky',
                stdin: '-9 -2\n',
                expectedStdout: '-2\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static <T extends Comparable<T>> T max(T a, T b) {
        return a.compareTo(b) >= 0 ? a : b;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        System.out.println(max(a, b));
    }
}`,
            answerWhy:
              '上界 Comparable<T> 保证 T 一定拥有 compareTo 方法，因此对 Integer、String 等可比较类型都通用。main 中传入 int 时会自动装箱为 Integer。',
          },
        },
        {
          id: 'c8l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '泛型把类型当成参数，让编译器在编译期替你核对元素类型，省去手写强转并杜绝运行时强转崩溃。',
              },
              {
                kind: 'general',
                text: '泛型实参只能是引用类型；存基本类型时必须用对应的包装类（如 `Integer`），借助自动装箱与拆箱转换。',
              },
              {
                kind: 'general',
                text: '泛型方法在返回类型前声明 `<T>`；用 `<T extends 上界>` 可以限定实参范围并解锁上界类型的方法。',
              },
              {
                kind: 'scenario',
                text: '`Box<T>` 演示了一套类代码装不同类型；`first` 与 `max` 演示了泛型方法的类型推断与 `Comparable` 上界。',
              },
            ],
          },
        },
        {
          id: 'c8l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'Box<int> box = new Box<>(1);',
                why: '泛型类型实参不支持基本类型，编译直接报错。',
                right: 'Box<Integer> box = new Box<>(1);',
              },
              {
                wrong: 'List list = new ArrayList();\nlist.add("a");\nString s = (String) list.get(0);',
                why: '不写尖括号的原始类型绕过了编译期类型安检，一旦混入别的类型只能在运行时报错。',
                right: '始终写明参数化类型 `List<String> list = new ArrayList<>();`。',
              },
              {
                wrong: '认为 `Box<String>` 与 `Box<Integer>` 在运行时是两个不同的类。',
                why: '编译后经过类型擦除，它们在 JVM 里共享同一个 `Box` 类。',
                right: '把泛型视为编译期安全防线，下一节我们就来揭开类型擦除的原理。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c8l2',
      chapter: 8,
      title: '类型擦除及其限制',
      summary: '进站严查实名车票，上车后都是普通座椅：编译后 <T> 会被擦回 Object 或上界，这也自然解释了为什么不能 new T() 或 T.class。',
      steps: [
        {
          id: 'c8l2-s1',
          type: 'goal',
          content: {
            text: '你能用大白话和标准术语解释类型擦除的来龙去脉，推导出泛型的常见限制，并看懂原始类型引发的堆污染。',
            checklist: ['理解为什么运行时 `List<String>` 和 `List<Integer>` 的 `getClass()` 完全一样', '能顺理成章解释为什么不能写 `new T()` / `T.class` / `instanceof T`', '知道原始类型与堆污染的风险'],
          },
        },
        {
          id: 'c8l2-s2',
          type: 'concept',
          content: {
            title: '进站严查实名票，上车全是普通座：类型擦除',
            paragraphs: [
              '刚接触 Java 泛型的人都会奇怪：为什么运行时打印 `new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass()` 结果居然是 `true`？这要回到 Java 5 诞生时的历史包袱——当时市面上已经跑着海量 Java 1.4 的老代码，为了让新老字节码无缝兼容，Java 选择了**类型擦除（Type Erasure）**方案。',
              '你可以把 `javac` 编译器想象成高铁进站口的实名制闸机：进站（编译期）时它严查实名车票，绝不允许把 `Integer` 塞进 `List<String>`；一旦检票通过生成 `.class` 字节码（上车坐定），车厢里的座椅本身都是普通座——编译器会把 `<T>` 统统擦回 `Object`（如果写了 `<T extends Number>` 就擦到上界 `Number`），并在取元素的地方自动补上 `(String)` 强转指令。',
              '想通了**“运行时根本不知道 `T` 是谁”**，泛型的各种限制就完全不用死记硬背了：`new T()` 不行（运行时不知道该调哪个类的构造器）、`new T[10]` 不行（Java 数组在堆里必须记住确切的元素类型）、`T.class` 和 `x instanceof T` 也都不行。同理，两个方法如果只靠 `List<String>` 和 `List<Integer>` 区分重载也不行，因为擦除后签名都变成了 `print(List)`。',
              '如果你丢掉尖括号写成老式的 `List raw = names;`（规范术语叫**原始类型 Raw Type**），相当于带人翻栏杆绕过进站闸机，编译器只能发出 `unchecked` 警告。一旦塞进错误类型的对象，当时不报错，等到后面从 `List<String>` 取元素自动强转时才突然炸出 `ClassCastException`——这种把异类对象混进泛型容器的问题就叫**堆污染（Heap Pollution）**。',
              '那万一框架或工具方法在运行时真的需要知道 `T` 是什么类（比如 JSON 反序列化造对象）怎么办？标准解法是让调用方显式传一张“身份证”进来，例如 ` <T> T parse(String json, Class<T> type)`。',
            ],
            table: {
              headers: ['写法', '能否编译', '背后的擦除原因'],
              rows: [
                ['`new T()`', '不能', '擦除后 T 变成 Object，运行时不知道具体构造器'],
                ['`new T[10]`', '不能', '数组在运行时必须携带确切元素类型，而 T 已擦除'],
                ['`T.class` / `x instanceof T`', '不能', '运行时字节码里已经没有 T 这个类型参数'],
                ['`print(List<String>)` 与 `print(List<Integer>)` 同名重载', '不能', '擦除后两个方法签名都退化成 `print(List)`'],
                ['裸写原始类型 `List`', '能（带警告）', '兼容老代码，但彻底关掉了泛型安检，易造成堆污染'],
              ],
            },
            note: '运行时确实需要创建 `T` 的实例时，在 JDK 1.8 中要么传入 `Class<T>`，要么传入工厂函数 `Supplier<T>`（第 10 章会学到）。',
          },
        },
        {
          id: 'c8l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：不同类型参数在运行时共享同一个 Class',
                code: `import java.util.ArrayList;
import java.util.List;

public class ErasureDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        List<Integer> numbers = new ArrayList<>();
        System.out.println(names.getClass() == numbers.getClass());
        System.out.println(names.getClass().getName());
    }
}`,
                output: 'true\njava.util.ArrayList',
                lineNotes: {
                  6: '编译期安检条是 List<String>，只准装字符串。',
                  7: '编译期安检条是 List<Integer>，只准装整数。',
                  8: '编译后泛型参数被擦除，运行时两者都是同一个 ArrayList 类，输出 true。',
                  9: '运行时类名只有 java.util.ArrayList，看不见 String 或 Integer。',
                },
                takeaway: '泛型安检只发生在编译期；进到 JVM 运行期后，看到的全是擦除后的原始类。',
              },
              {
                name: '场景 2：原始类型绕过安检导致堆污染',
                code: `import java.util.ArrayList;
import java.util.List;

public class RawDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        List raw = names;
        raw.add(42);
        String first = names.get(0);
        System.out.println(first);
    }
}`,
                output: 'Exception in thread "main" java.lang.ClassCastException: java.lang.Integer cannot be cast to java.lang.String',
                lineNotes: {
                  6: '正常创建了贴着 String 标签的列表。',
                  7: '赋给不带泛型的原始类型 List，相当于拆掉了编译期安检门（会产生 unchecked 警告）。',
                  8: '塞入整数 42 时居然不报错——这就是堆污染，雷已经埋下了。',
                  9: '通过 List<String> 读取时，编译器自动插入的 (String) 强转撞上了 Integer，当场抛出 ClassCastException。',
                },
                takeaway: '新代码里永远不要裸写原始类型 `List` 或 `Map`；它不会帮你省事，只会把编译期一眼能看见的错拖延成运行时的隐蔽崩溃。',
              },
            ],
          },
        },
        {
          id: 'c8l2-s4',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在泛型类 `Box<T>` 中，可以直接写 `T[] values = new T[10];` 来创建泛型数组。',
            answer: false,
            explanation: '类型擦除后运行时根本不知道 `T` 具体是什么类型，无法在堆上分配确切元素类型的数组；通常改用 `List<T>`，或在内部用 `Object[]` 维护（如 `ArrayList` 源码的做法）。',
          },
        },
        {
          id: 'c8l2-quiz-2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '写出下面代码运行后输出的结果（`true` 或 `false`）：\n`List<String> a = new ArrayList<>();`\n`List<Double> b = new ArrayList<>();`\n`System.out.println(a.getClass() == b.getClass());`',
            answers: ['true'],
            placeholder: 'true 或 false',
            explanation: '由于类型擦除，`ArrayList<String>` 与 `ArrayList<Double>` 在运行时的 `Class` 对象都是 `ArrayList.class`，因此 `==` 比较为 `true`。',
          },
        },
        {
          id: 'c8l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c8l2-count',
            task: '实现泛型方法 `<T> int count(List<T> items, T target)`：统计与 target 相等的元素个数（用 Objects.equals）。读入 n、n 个单词和目标单词，输出次数。',
            io: `输入：n，随后 n 个单词，最后一行是目标单词
输出：出现次数
样例：输入 3 / a b a / a → 输出 2
约束：使用泛型方法与 Objects.equals。`,
            skeleton: `import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Scanner;

public class Main {
    static <T> int count(List<T> items, T target) {
        // 统计相等元素
        return 0;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        String target = scanner.next();
        System.out.println(count(words, target));
    }
}`,
            hints: [
              '概念回顾：泛型方法在返回类型前声明 `<T>`，两个参数共享同一个 T，编译期就能阻止传错目标类型。',
              '解题方向：遍历 items，用 `Objects.equals(item, target)` 判断值相等并计数。',
              '关键 API：`Objects.equals`（还能顺手防住 null 指针）。',
            ],
            tests: [
              {
                label: '出现两次',
                kind: 'normal',
                stdin: '3 a b a\na\n',
                expectedStdout: '2\n',
              },
              {
                label: '目标不存在',
                kind: 'edge',
                stdin: '2 x y\nz\n',
                expectedStdout: '0\n',
              },
              {
                label: '全部相同',
                kind: 'tricky',
                stdin: '4 go go go go\ngo\n',
                expectedStdout: '4\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Scanner;

public class Main {
    static <T> int count(List<T> items, T target) {
        int total = 0;
        for (T item : items) {
            if (Objects.equals(item, target)) {
                total++;
            }
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        String target = scanner.next();
        System.out.println(count(words, target));
    }
}`,
            answerWhy:
              '虽然编译后 T 会被擦除为 Object，但编译期依然严格保证 items 的元素类型与 target 一致；配合 Objects.equals 做值比较，既通用又空安全。',
          },
        },
        {
          id: 'c8l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: 'Java 泛型采用编译期检查 + 字节码类型擦除：无界 `<T>` 擦回 `Object`，有界 `<T extends X>` 擦回上界 `X`，取元素处由编译器自动补强转。',
              },
              {
                kind: 'general',
                text: '因为运行时拿不到 `T` 的真实类型，所以不能写 `new T()`、`new T[]`、`T.class` 或 `instanceof T`；需要运行时类型信息就显式传入 `Class<T>`。',
              },
              {
                kind: 'general',
                text: '裸写原始类型（如 `List`）会关掉泛型安检、埋下堆污染隐患，最终在读取处引爆 `ClassCastException`。',
              },
              {
                kind: 'scenario',
                text: '`ErasureDemo` 验证了不同泛型实参在运行时是同一个类；`RawDemo` 复现了原始类型塞错数据导致的强转崩溃。',
              },
            ],
          },
        },
        {
          id: 'c8l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'T instance = new T();',
                why: '类型擦除后运行时根本不知道 T 是哪个类，找不到对应构造器。',
                right: '让调用方传入 `Class<T>`（反射实例化）或 `Supplier<T>` 工厂函数。',
              },
              {
                wrong: 'List raw = new ArrayList<String>();\nraw.add(1);',
                why: '原始类型绕过编译期安检造成堆污染，后续按 String 读取时必抛 ClassCastException。',
                right: '始终写完整的参数化类型 `List<String>`。',
              },
              {
                wrong: 'public void print(List<String> list) {}\npublic void print(List<Integer> list) {}',
                why: '擦除后两个方法在字节码里都变成了 `print(List)`，方法签名冲突导致编译失败。',
                right: '改用不同的方法名（如 `printStrings` / `printInts`）区分。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c8l3',
      chapter: 8,
      title: '通配符：? extends 与 ? super',
      summary: '装狗的列表不能直接当动物列表传；只想往外拿数据读用 ? extends T，想往箱子里塞数据用 ? super T——记住 PECS 口诀就够了。',
      steps: [
        {
          id: 'c8l3-s1',
          type: 'goal',
          content: {
            text: '你能说清为什么 `List<Dog>` 不能直接传给 `List<Animal>`，熟练用 `? extends` 安全读取、用 `? super` 安全写入，并掌握 PECS 口诀。',
            checklist: ['理解为什么 `List<Integer>` 不能直接赋给 `List<Number>`', '知道 `? extends T` 适合只读不写', '知道 `? super T` 适合往里塞 `T`'],
          },
        },
        {
          id: 'c8l3-s2',
          type: 'concept',
          content: {
            title: '为什么装狗的笼子不能当动物笼传？通配符与 PECS',
            paragraphs: [
              '先想一个特别容易卡壳的直觉问题：`Dog` 明明是 `Animal` 的子类，为什么把 `List<Dog>` 传给 `void feed(List<Animal> list)` 时，编译器死活不让过？道理其实特简单：如果编译器放行了，`feed` 方法里完全可以合法地写一句 `list.add(new Cat())`（猫也是动物嘛！）——结果方法一跑完，你的狗窝里就莫名其妙混进了一只猫！为了堵死这个漏洞，Java 泛型默认是**不变的（Invariant）**：`List<Dog>` 和 `List<Animal>`（同理 `List<Integer>` 和 `List<Number>`）之间没有任何继承关系。',
              '那如果我的方法**只打算从箱子里往外拿数字求和，绝不往里塞新东西**呢？这时就用**上界通配符** `List<? extends Number>`：不管传进来的是 `List<Integer>` 还是 `List<Double>`，从里面掏出来的元素百分之百是 `Number`，读起来绝对安全；作为代价，编译器禁止你往这个列表里 `add` 任何元素（`null` 除外），防止你把 `Double` 塞进别人的 `List<Integer>` 里。',
              '反过来，如果我的方法**专门负责往箱子里塞几个 `Integer`** 呢？这时就用**下界通配符** `List<? super Integer>`，意思是“装 `Integer` 或 `Integer` 某种父类的列表”。不管调用方拿 `List<Integer>`、`List<Number>` 还是 `List<Object>` 过来接，装几个 `Integer` 进去都稳稳当当！至于从里面往外读，因为不确定到底是哪个父类，编译器就只能按最顶层的 `Object` 给你。',
              '把这两条合成一句全世界 Java 程序员都在背的口诀，就是 **PECS（Producer Extends, Consumer Super）**：容器在参数里只负责**往外产数据供你读（Producer）**，用 `? extends T`；容器在参数里负责**往里吃你塞进去的数据（Consumer）**，用 `? super T`；如果一个方法既要按 `T` 读又要往里写 `T`，那就别用通配符，直接写精确的 `List<T>`。',
              '顺带一提，单写一个问号 `List<?>`（无界通配符）等价于 `List<? extends Object>`：读出来是 `Object`、不能往里塞非 `null` 元素，适合“打印列表大小或逐项打印日志”这种跟具体类型无关的只读工具方法。',
            ],
            table: {
              headers: ['参数写法', '往外读能拿到什么', '往里写能塞什么', '大白话定位'],
              rows: [
                ['`List<? extends Number>`', '`Number`', '不能写（`null` 除外）', '只读生产者（求和、统计、遍历）'],
                ['`List<? super Integer>`', '只能当 `Object`', '`Integer` 及其子类', '写入消费者（往目标容器里灌数据）'],
                ['`List<?>`', '只能当 `Object`', '不能写（`null` 除外）', '不挑类型的纯只读查看'],
                ['`List<Number>`', '`Number`', '`Number` 及其子类', '既读又写，但拒绝 `List<Integer>` 传入'],
              ],
            },
            note: '标准库里的 `Collections.copy(List<? super T> dest, List<? extends T> src)` 就是 PECS 的教科书范本：源列表 `src` 往外产数据用 `extends`，目标列表 `dest` 往里吃数据用 `super`。',
          },
        },
        {
          id: 'c8l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：? extends Number 只读汇总各种数字列表',
                code: `import java.util.Arrays;
import java.util.List;

public class SumDemo {
    static double sum(List<? extends Number> numbers) {
        double total = 0;
        for (Number number : numbers) {
            total += number.doubleValue();
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println(sum(Arrays.asList(1, 2, 3)));
        System.out.println(sum(Arrays.asList(1.5, 2.5)));
    }
}`,
                output: '6.0\n4.0',
                lineNotes: {
                  5: 'numbers 是往外产数据的 Producer，用 ? extends Number 放宽接收范围。',
                  7: '不管传进来的是哪种 Number 子类列表，取出来都能安全当 Number 用。',
                  8: '调用 Number 的 doubleValue() 统一累加。',
                  14: 'Arrays.asList(1, 2, 3) 生成 List<Integer>，顺利传入。',
                  15: 'Arrays.asList(1.5, 2.5) 生成 List<Double>，照样通用。',
                },
                takeaway: '方法只从集合里拿数据出来读时，参数写成 `? extends T`，就能通吃 `T` 的所有子类型列表。',
              },
              {
                name: '场景 2：? super Integer 往父类型容器里灌数据',
                code: `import java.util.ArrayList;
import java.util.List;

public class AddDemo {
    static void addDefaults(List<? super Integer> target) {
        target.add(1);
        target.add(2);
    }

    public static void main(String[] args) {
        List<Number> numbers = new ArrayList<>();
        addDefaults(numbers);
        System.out.println(numbers);
    }
}`,
                output: '[1, 2]',
                lineNotes: {
                  5: 'target 是用来装数据的 Consumer，用 ? super Integer 允许传入更大口径的父类型列表。',
                  6: '往里塞 Integer 绝对安全：无论是 List<Integer>、List<Number> 还是 List<Object> 都装得下。',
                  11: '调用方手里是一个 List<Number>。',
                  12: '因为 Number 是 Integer 的父类，符合 ? super Integer，成功灌入默认值。',
                  13: '打印 [1, 2]。',
                },
                takeaway: '方法负责往传入的容器里塞 `T` 时，参数写成 `? super T`，调用方拿 `T` 或 `T` 任意父类的容器都能接。',
              },
            ],
          },
        },
        {
          id: 'c8l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '一个工具方法专门负责把一批 `Integer` 追加到调用方传入的列表中，为了让接口最灵活，参数应写成？',
            options: ['`List<? extends Integer>`', '`List<? super Integer>`', '`List<Integer>`', '`List<?>`'],
            answerIndex: 1,
            explanation:
              '套用 PECS 口诀：该列表是吃数据的消费者（Consumer Super），用 `List<? super Integer>` 既能接 `List<Integer>`，也能接 `List<Number>` 和 `List<Object>`。`? extends` 和 `<?>` 都禁止写入非 null 元素。',
          },
        },
        {
          id: 'c8l3-quiz-2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '声明 `List<? extends Number> nums = Arrays.asList(1, 2, 3);` 后，写 `nums.add(4);` 可以通过编译。',
            answer: false,
            explanation: '编译器只知道 `nums` 是 `Number` 某个未知子类的列表（万一别人传的是 `List<Double>` 呢？），因此严禁向 `? extends` 容器写入除 `null` 以外的任何元素。',
          },
        },
        {
          id: 'c8l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c8l3-sum',
            task: '实现 `double sum(List<? extends Number> numbers)`，读入 n 个整数并输出总和（double 形式）。',
            io: `输入：n，随后 n 个整数
输出：总和，如 6.0
样例：输入 "3 1 2 3" → 输出 6.0
约束：参数必须使用 ? extends Number。`,
            skeleton: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static double sum(List<? extends Number> numbers) {
        double total = 0;
        // 累加
        return total;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<Integer> numbers = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            numbers.add(scanner.nextInt());
        }
        System.out.println(sum(numbers));
    }
}`,
            hints: [
              '概念回顾：`? extends Number` 让你把取出的每个元素都安全当作 `Number` 读取。',
              '解题方向：用增强 for 遍历 `Number number : numbers`，累加 `number.doubleValue()`。',
              '关键 API：`Number.doubleValue()`。',
            ],
            tests: [
              {
                label: '三个正整数',
                kind: 'normal',
                stdin: '3 1 2 3\n',
                expectedStdout: '6.0\n',
              },
              {
                label: '包含负数',
                kind: 'tricky',
                stdin: '3 -1 5 -2\n',
                expectedStdout: '2.0\n',
              },
              {
                label: '只有一个 0',
                kind: 'edge',
                stdin: '1 0\n',
                expectedStdout: '0.0\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static double sum(List<? extends Number> numbers) {
        double total = 0;
        for (Number number : numbers) {
            total += number.doubleValue();
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<Integer> numbers = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            numbers.add(scanner.nextInt());
        }
        System.out.println(sum(numbers));
    }
}`,
            answerWhy:
              '`? extends Number` 让 `List<Integer>`、`List<Double>` 等数值列表都能直接传入；方法只往外读不往里写，正是 Producer Extends 的典型场景。',
          },
        },
        {
          id: 'c8l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '为了防止混入异类元素，泛型默认是不变的（Invariant）：哪怕 `Integer` 继承自 `Number`，`List<Integer>` 也不能赋给 `List<Number>`。',
              },
              {
                kind: 'general',
                text: '记住 PECS 口诀：往外产数据供你读用 `? extends T`（Producer Extends），往里吃你塞的数据用 `? super T`（Consumer Super）。',
              },
              {
                kind: 'general',
                text: '`? extends T` 禁止写入非 `null` 元素；`? super T` 读取出来只能当 `Object` 接收；既要读 `T` 又要写 `T` 就直接用 `List<T>`。',
              },
              {
                kind: 'scenario',
                text: '`sum` 用 `? extends Number` 通吃整数与小数列表；`addDefaults` 用 `? super Integer` 往 `List<Number>` 里安全灌入整数。',
              },
            ],
          },
        },
        {
          id: 'c8l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'void add(List<? extends Number> nums) { nums.add(1); }',
                why: '调用方传进来的万一是 `List<Double>`，塞入 `Integer` 就会污染列表，编译器直接禁止。',
                right: '需要往里塞 `Integer` 时改用 `List<? super Integer>`。',
              },
              {
                wrong: 'List<Number> nums = new ArrayList<Integer>();',
                why: '泛型不变性：`List<Integer>` 不是 `List<Number>` 的子类型。',
                right: '只读接收用 `List<? extends Number>`，需要混合存放不同数字就 new `ArrayList<Number>()`。',
              },
              {
                wrong: 'List<Object> objs = new ArrayList<String>();',
                why: '同样撞上泛型不变性：如果允许这样赋值，别人就能借着 `objs.add(123)` 往你的字符串列表里塞整数了。',
                right: '只读查看任意列表请写 `List<?>`。',
              },
            ],
          },
        },
      ],
    },
  ],
}

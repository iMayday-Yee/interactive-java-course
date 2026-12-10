import type { Chapter } from '../../types/content'

export const chapter10: Chapter = {
  id: 'chapter-10',
  number: 10,
  title: 'Lambda 与函数式接口',
  subtitle: '用“只有一个抽象方法的接口”装下一段函数逻辑：省掉啰嗦的匿名内部类壳子，把行为像数据一样传来传去。',
  lessons: [
    {
      id: 'c10l1',
      chapter: 10,
      title: '函数式接口与 Lambda 基础',
      summary: 'Java 用“单抽象方法接口（函数式接口）”承载函数；Lambda 就是剥掉匿名内部类空壳后的简写，具体匹配哪个接口由上下文推断。',
      steps: [
        {
          id: 'c10l1-s1',
          type: 'goal',
          content: {
            text: '你能说清 Java 为什么用函数式接口承载 Lambda，熟练写出各种形态的 Lambda，并掌握目标类型推断与 effectively final 变量捕获规则。',
            checklist: ['理解函数式接口与 Lambda 的对应关系', '会写表达式与代码块两种 Lambda', '知道被捕获的局部变量为什么不能再修改'],
          },
        },
        {
          id: 'c10l1-s2',
          type: 'concept',
          content: {
            title: '剥掉匿名内部类的啰嗦外壳',
            paragraphs: [
              '如果你写过 Go 或 Python，一定习惯了把函数直接当参数传（Go 的一等函数 `func(int, int) int`，Python 的 `lambda a, b: a + b`）。但在 Java 的世界里，任何方法都不能脱离类或接口孤零零存在——所以在 JDK 1.8 之前，哪怕只是给排序传一行比较逻辑，你也得硬着头皮写一个六七行的“匿名内部类”壳子。',
              'JDK 1.8 想出了一个既不推翻老体系、又极其巧妙的办法：直接拿**“有且仅有一个抽象方法的接口”——即函数式接口（Functional Interface）**来装一段匿名函数逻辑！既然接口里只有一个抽象方法等着实现，类名、方法名和参数类型其实全都能猜出来，于是干脆把壳子全省掉，只留下 **`(参数) -> 处理逻辑`**，这就是 **Lambda 表达式**。',
              '同一段 `(a, b) -> a + b` 到底算哪个接口的实例？全看你把它赋给哪个变量、传给哪个方法参数——这叫**目标类型推断（Target Typing）**。单行表达式会自动返回计算结果；如果有多条语句，就用花括号 `{ ...; return 结果; }` 包起来。',
              'Lambda 可以直接读取外层方法的局部变量，但有个硬规矩：被捕获的局部变量必须是 **`final` 或 `effectively final`（事实不可变，即初始化后再也没被改过）**。原因在于局部变量存在栈帧上，而 Lambda 对象可能被传到别的线程、等方法栈帧销毁后才执行，所以 Java 只把变量的值复制一份进去；禁止修改正是为了防止你误以为改了外层变量。',
              '还要注意 Lambda 并不是匿名内部类的纯语法糖：匿名内部类里的 `this` 指向匿名类自己，而 Lambda 里的 `this` 直接指向外围实例对象，也不会在磁盘上多生成一堆 `$1.class` 文件。',
            ],
            table: {
              headers: ['Lambda 形态', '语法特点', '示例'],
              rows: [
                ['单行表达式', '省略花括号与 `return`，自动返回表达式值', '`(a, b) -> a + b`'],
                ['单参数简写', '只有一个参数且不写类型时，圆括号也能省', '`s -> s.length()`'],
                ['无参数', '必须保留空圆括号 `()`', '`() -> 42`'],
                ['多行语句块', '用 `{}` 包裹，有返回值时必须显式写 `return`', '`x -> { int y = x * 2; return y + 1; }`'],
              ],
            },
            note: 'Lambda 的参数类型通常都能省略，交给编译器从目标函数式接口的抽象方法签名里自动推断。',
          },
        },
        {
          id: 'c10l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：同一个函数式接口装入不同计算逻辑',
                code: `@FunctionalInterface
interface Calculator {
    int apply(int a, int b);
}

public class LambdaDemo {
    public static void main(String[] args) {
        Calculator add = (a, b) -> a + b;
        Calculator max = (a, b) -> a > b ? a : b;
        System.out.println(add.apply(2, 3));
        System.out.println(max.apply(2, 3));
    }
}`,
                output: '5\n3',
                lineNotes: {
                  1: '@FunctionalInterface 钉死接口契约：里面只能有一个抽象方法。',
                  3: '唯一的抽象方法 apply(int, int) -> int，相当于规定了函数的入参和返回值形状。',
                  8: '目标类型是 Calculator，编译器自动推断 a、b 都是 int，表达式结果作为返回值。',
                  9: '同一个接口槽位换上求较大值的逻辑。',
                  10: '像调普通接口方法一样调 add.apply(2, 3)，输出 5。',
                  11: '调 max.apply(2, 3)，输出 3。',
                },
                takeaway: '函数式接口负责规定“几进几出”的插槽形状，Lambda 负责往插槽里塞具体的处理逻辑。',
              },
              {
                name: '场景 2：一行 Lambda 把排序规则传给 List.sort',
                code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class SortDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(Arrays.asList("Bob", "Ada", "Cy"));
        names.sort((a, b) -> a.length() - b.length());
        System.out.println(names);
    }
}`,
                output: '[Cy, Bob, Ada]',
                lineNotes: {
                  7: '用 JDK 1.8 标准的 Arrays.asList 构造初始数据并放入可变 ArrayList。',
                  8: 'List.sort 接收 Comparator<String>（单抽象方法 compare）；负数代表 a 排在 b 前面。',
                  9: '按长度升序排好：Cy 最短排第一；Bob 和 Ada 同长，稳定排序保留原有先后顺序。',
                },
                takeaway: '以前写 `Comparator` 匿名内部类要六行代码，现在一行 `(a, b) -> a.length() - b.length()` 直接把排序规则递进方法里。',
              },
            ],
          },
        },
        {
          id: 'c10l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '下面哪个类型可以直接用 Lambda `(a, b) -> a + b` 赋值？',
            options: [
              '`interface Op { int apply(int a, int b); }`',
              '`interface Op { int apply(int a, int b); int reset(); }`',
              '`interface Op { void apply(); }`',
              '`abstract class Op { abstract int apply(int a, int b); }`',
            ],
            answerIndex: 0,
            explanation: 'Lambda 只能赋给“恰好有一个抽象方法的接口”。第 2 项有两个抽象方法；第 3 项参数与返回值对不上；第 4 项是抽象类而非接口，Java 的 Lambda 不能直接实现抽象类。',
          },
        },
        {
          id: 'c10l1-quiz-2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在方法里写 `int sum = 0; list.forEach(x -> sum += x);`，用 Lambda 直接修改外层局部变量 `sum`，可以正常通过编译。',
            answer: false,
            explanation: 'Lambda 捕获的外层局部变量必须是 `final` 或 `effectively final`（初始化后不再被重新赋值）。写 `sum += x` 修改了局部变量，编译器会直接报错。',
          },
        },
        {
          id: 'c10l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c10l1-multiply',
            task: '定义 `@FunctionalInterface interface IntOp { int apply(int a, int b); }`，用 lambda 实现乘法。读入两个整数，输出乘积。',
            io: `输入：两个整数
输出：乘积
样例：输入 2 3 → 输出 6
约束：必须使用函数式接口与 lambda。`,
            skeleton: `import java.util.Scanner;

public class Main {
    @FunctionalInterface
    interface IntOp {
        int apply(int a, int b);
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        IntOp multiply = (x, y) -> x * y;
        System.out.println(multiply.apply(a, b));
    }
}`,
            hints: [
              '概念回顾：函数式接口只有一个抽象方法，Lambda 参数按位置自动对应到该抽象方法。',
              '解题方向：`(x, y) -> x * y` 计算乘积，再通过 `multiply.apply(a, b)` 调用。',
              '关键 API：`@FunctionalInterface`。',
            ],
            tests: [
              {
                label: '正整数',
                kind: 'normal',
                stdin: '2 3\n',
                expectedStdout: '6\n',
              },
              {
                label: '含 0',
                kind: 'edge',
                stdin: '0 5\n',
                expectedStdout: '0\n',
              },
              {
                label: '一正一负',
                kind: 'tricky',
                stdin: '-2 4\n',
                expectedStdout: '-8\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    @FunctionalInterface
    interface IntOp {
        int apply(int a, int b);
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        IntOp multiply = (x, y) -> x * y;
        System.out.println(multiply.apply(a, b));
    }
}`,
            answerWhy:
              '`IntOp` 只有一个抽象方法 `apply`，Lambda `(x, y) -> x * y` 的形参名不需要和接口里的 `a, b` 一样，只要个数与类型能对上即可。',
          },
        },
        {
          id: 'c10l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: 'Java 没有脱离接口的裸函数类型，而是用“只有一个抽象方法的函数式接口”来装函数，Lambda 就是省掉匿名类壳子的简写。',
              },
              {
                kind: 'general',
                text: 'Lambda 具体实现哪个接口，由赋值变量或方法参数的目标类型（Target Type）决定。',
              },
              {
                kind: 'general',
                text: 'Lambda 捕获外层局部变量时只复制值，因此该局部变量必须是 `final` 或初始化后不再修改（`effectively final`）。',
              },
              {
                kind: 'scenario',
                text: '`Calculator` 演示了自定义函数式接口；`List.sort` 演示了把一行比较规则直接传给标准库方法。',
              },
            ],
          },
        },
        {
          id: 'c10l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'int count = 0;\nRunnable r = () -> count++;',
                why: '被 Lambda 捕获的局部变量必须满足 effectively final，自增修改会导致编译失败。',
                right: '单线程统计可改用 Stream 归约（下一章学），并发计数可用 `AtomicInteger` 或将状态声明为对象的实例字段。',
              },
              {
                wrong: 'Runnable r = () -> "done";',
                why: '`Runnable.run()` 的返回类型是 `void`，不能往外返回字符串。',
                right: '不需要返回值时写无返回语句；需要无参返回结果时改用下一节的 `Supplier<String>`。',
              },
              {
                wrong: '写了花括号 `x -> { x * 2; }` 却忘了写 `return` 和分号。',
                why: '一旦加上花括号 `{}` 就进入了多行代码块模式，有返回值的方法必须显式写 `return x * 2;`。',
                right: '单行直接写 `x -> x * 2`，或者补全 `x -> { return x * 2; }`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c10l2',
      chapter: 10,
      title: '标准函数式接口：Function、Predicate、Consumer、Supplier',
      summary: '不用每次都自己造接口！记住 java.util.function 四大金刚：Function 是一进一出转换器，Predicate 是真假筛子，Consumer 是只吃不吐消费者，Supplier 是无中生有工厂。',
      steps: [
        {
          id: 'c10l2-s1',
          type: 'goal',
          content: {
            text: '你能按“有没有输入、有没有输出”一眼选出 JDK 1.8 四大标准函数式接口，并用 `andThen` / `negate` / `and` 像搭积木一样组合函数。',
            checklist: ['分清四大接口的角色与抽象方法名', '记住 `Predicate.test` 返回 `boolean`', '会用 `andThen` 串联 `Function`、用 `and` / `negate` 组合 `Predicate`'],
          },
        },
        {
          id: 'c10l2-s2',
          type: 'concept',
          content: {
            title: '记住四个最常用的“零件形状”',
            paragraphs: [
              '如果每次想传个 Lambda 都得像上一节那样自己定义一个 `interface Xxx`，代码库很快就会堆满重复小接口。所以 JDK 1.8 在 `java.util.function` 包里直接给你配齐了一套标准零件，最核心的就是下面“四大金刚”，也是下一章 Stream API 的基石：',
              '1. **`Function<T, R>`（一进一出的转换器）**：吃进一个 `T`，加工后吐出一个 `R`，抽象方法叫 `R apply(T t)`（比如把字符串转成它的长度：`String -> Integer`）。\n2. **`Predicate<T>`（返回真假的筛子）**：吃进一个 `T`，检验后吐出 `boolean` 真或假，抽象方法叫 `boolean test(T t)`（专门用来做条件过滤）。',
              '3. **`Consumer<T>`（只吃不吐的消费者）**：吃进一个 `T` 干活（比如打印日志、写文件、发消息），没有返回值（`void`），抽象方法叫 `void accept(T t)`。\n4. **`Supplier<T>`（无中生有的工厂）**：不需要传任何参数，调用时给你造出或提供一个 `T`，抽象方法叫 `T get()`（常用于按需延迟创建对象或提供兜底默认值）。',
              '在这四个基础形状上还有几个顺手的变种：两个输入一个输出叫 `BiFunction<T, U, R>`；输入和输出同类型的 `Function<T, T>` 简写为 `UnaryOperator<T>`；为了省掉基本类型装箱开销，还有 `IntPredicate`、`ToIntFunction<T>` 等基本类型特化版。',
              '更妙的是这些标准接口自带 `default` 组合方法：`Function` 可以用 `f.andThen(g)` 把两道工序串成流水线（先算 `f` 再把结果喂给 `g`）；`Predicate` 可以用 `p1.and(p2)`、`p1.or(p2)`、`p1.negate()` 把多个小筛子拼成复合条件。注意组合方法只拼装出新函数，直到你真正调用 `apply` 或 `test` 时才会执行！',
            ],
            table: {
              headers: ['标准接口', '白话角色', '方法签名', '下一章 Stream 里的出场位置'],
              rows: [
                ['`Function<T, R>`', '一进一出转换器', '`R apply(T t)`', '`stream.map(...)`'],
                ['`Predicate<T>`', '返回真假的筛子', '`boolean test(T t)`', '`stream.filter(...)`'],
                ['`Consumer<T>`', '只吃不吐消费者', '`void accept(T t)`', '`stream.forEach(...)`'],
                ['`Supplier<T>`', '无中生有的工厂', '`T get()`', '`Optional.orElseGet(...)` / `Stream.generate(...)`'],
                ['`UnaryOperator<T>`', '同类型加工器', '`T apply(T t)`', '`list.replaceAll(...)`'],
              ],
            },
            note: '选型口诀：有进有出 `Function`，只进不出 `Consumer`，不进只出 `Supplier`，判断真假 `Predicate`。业务代码里能用标准接口就别自己重复造轮子！',
          },
        },
        {
          id: 'c10l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：四大标准接口一次看齐',
                code: `import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;

public class StandardFunctions {
    public static void main(String[] args) {
        Function<String, Integer> length = s -> s.length();
        Predicate<String> shortName = name -> name.length() <= 3;
        Consumer<String> printer = msg -> System.out.println(msg);
        Supplier<String> source = () -> "java";

        System.out.println(length.apply("hello"));
        System.out.println(shortName.test("Ada"));
        printer.accept("done");
        System.out.println(source.get());
    }
}`,
                output: '5\ntrue\ndone\njava',
                lineNotes: {
                  8: '转换器 Function：吃进 String，算出长度 Integer。',
                  9: '筛子 Predicate：吃进名字，返回长度是否 <= 3 的布尔值。',
                  10: '消费者 Consumer：吃进字符串直接打印，无返回值。',
                  11: '工厂 Supplier：零参数，什么时候调 get() 什么时候吐出 "java"。',
                  13: '转换器调 apply("hello") -> 5。',
                  14: '筛子调 test("Ada") -> true。',
                  15: '消费者调 accept("done") -> 打印 done。',
                  16: '工厂调 get() -> 拿到 "java"。',
                },
                takeaway: '记住各自对应的动作名：`Function.apply`、`Predicate.test`、`Consumer.accept`、`Supplier.get`。',
              },
              {
                name: '场景 2：用 andThen 与 negate 拼装复合逻辑',
                code: `import java.util.function.Function;
import java.util.function.Predicate;

public class ComposeDemo {
    public static void main(String[] args) {
        Function<Integer, Integer> doubleIt = x -> x * 2;
        Function<Integer, Integer> plusOne = x -> x + 1;
        Predicate<Integer> positive = x -> x > 0;

        System.out.println(doubleIt.andThen(plusOne).apply(5));
        System.out.println(positive.negate().test(3));
    }
}`,
                output: '11\nfalse',
                lineNotes: {
                  6: '第一道转换工序：乘以 2。',
                  7: '第二道转换工序：加上 1。',
                  8: '基础筛子：判断是否大于 0。',
                  10: 'andThen 按从左到右串联：先算 doubleIt(5)=10，再喂给 plusOne(10)=11。',
                  11: 'negate() 生成条件取反的新筛子：3 > 0 为 true，取反后变成 false。',
                },
                takeaway: '`andThen` 和 `negate` 就像拼乐高，拼的时候并不运行，最后调 `apply` / `test` 才真正走一遍数据。',
              },
            ],
          },
        },
        {
          id: 'c10l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '你需要传一个“接收订单对象、判断该订单是否已超时（返回 boolean）”的规则给过滤方法，最地道的选择是？',
            options: ['`Function<Order, Boolean>`', '`Predicate<Order>`', '`Consumer<Order>`', '`Supplier<Boolean>`'],
            answerIndex: 1,
            explanation: '`Predicate<T>` 的 `boolean test(T)` 专门表达条件筛选，既免去了 `Boolean` 包装类拆装箱，又能直接用 `and` / `or` / `negate` 组合，且与 `Stream.filter`、`Collection.removeIf` 直接兼容。',
          },
        },
        {
          id: 'c10l2-quiz-2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '阅读下面代码，写出控制台输出的数字：\n`Function<Integer, Integer> f = x -> x * 2;`\n`Function<Integer, Integer> g = x -> x + 1;`\n`System.out.println(f.andThen(g).apply(3));`',
            answers: ['7'],
            placeholder: '输入一个整数',
            explanation: '`f.andThen(g)` 按书写顺序先执行 `f(3) = 6`，再把 `6` 传给 `g(6) = 7`，所以输出 `7`。',
          },
        },
        {
          id: 'c10l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c10l2-even',
            task: '读入 n 个整数，用 `Predicate<Integer>` 判断偶数，输出偶数的个数。',
            io: `输入：n，随后 n 个整数
输出：偶数数量
样例：输入 "5 1 2 3 4 5" → 输出 2
约束：必须使用 Predicate 与 test。`,
            skeleton: `import java.util.function.Predicate;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Predicate<Integer> isEven = value -> value % 2 == 0;
        int count = 0;
        for (int i = 0; i < n; i++) {
            int value = scanner.nextInt();
            // 用 isEven.test 判断并计数
        }
        System.out.println(count);
    }
}`,
            hints: [
              '概念回顾：`Predicate<T>` 是返回真假的筛子，调用它的 `test(value)` 方法会返回 `boolean`。',
              '解题方向：`if (isEven.test(value)) { count++; }`。',
              '关键 API：`Predicate.test`。',
            ],
            tests: [
              {
                label: '混合奇偶',
                kind: 'normal',
                stdin: '5 1 2 3 4 5\n',
                expectedStdout: '2\n',
              },
              {
                label: '全是奇数',
                kind: 'edge',
                stdin: '2 1 3\n',
                expectedStdout: '0\n',
              },
              {
                label: '包含负数与 0',
                kind: 'tricky',
                stdin: '4 -2 0 1 2\n',
                expectedStdout: '3\n',
              },
            ],
            answer: `import java.util.function.Predicate;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Predicate<Integer> isEven = value -> value % 2 == 0;
        int count = 0;
        for (int i = 0; i < n; i++) {
            int value = scanner.nextInt();
            if (isEven.test(value)) {
                count++;
            }
        }
        System.out.println(count);
    }
}`,
            answerWhy:
              '`Predicate<Integer>` 把“是不是偶数”封装成独立的筛子对象 `isEven`，循环里调 `isEven.test(value)` 即可判断；`-2`、`0`、`2` 对 `2` 取余都是 `0`。',
          },
        },
        {
          id: 'c10l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '熟记四大标准函数式接口：`Function`（一进一出 `apply`）、`Predicate`（真假筛子 `test`）、`Consumer`（只吃不吐 `accept`）、`Supplier`（无参工厂 `get`）。',
              },
              {
                kind: 'general',
                text: '`andThen`、`compose`、`and`、`or`、`negate` 都是惰性拼装，返回新函数对象，等到调用核心方法时才真正计算。',
              },
              {
                kind: 'general',
                text: '优先复用 `java.util.function` 里的标准接口，这样你的方法能天然与 JDK 集合框架、Optional 及 Stream 无缝衔接。',
              },
              {
                kind: 'scenario',
                text: '`StandardFunctions` 对比了四大接口的调用方式；`ComposeDemo` 演示了转换链与条件取反。',
              },
            ],
          },
        },
        {
          id: 'c10l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '把 `Function<String, Boolean>` 传给 `list.removeIf(...)` 或 `stream.filter(...)`。',
                why: '这两个标准库方法要求的参数类型是 `Predicate<String>`，虽然形状相似，但接口类型不同无法直接混传。',
                right: '条件判断一律声明为 `Predicate<T>`。',
              },
              {
                wrong: '写了 `f.andThen(g);` 以为已经算完结果了。',
                why: '`andThen` 只是把两个转换器接成新转换器，没有喂数据调 `.apply(x)` 之前一行计算都不会跑。',
                right: '保存组合后的新 `Function`，或紧接着调用 `.apply(input)`。',
              },
              {
                wrong: '搞混 `f.andThen(g)` 和 `f.compose(g)` 的先后顺序。',
                why: '`f.andThen(g)` 是先 `f` 后 `g`；而 `f.compose(g)` 是数学复合函数 `f(g(x))`，先跑参数里的 `g` 再跑 `f`！',
                right: '工程里统一优先用符合阅读顺序的 `f.andThen(g)`，少用容易绕晕同事的 `compose`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c10l3',
      chapter: 10,
      title: '方法引用 :: 的四种形式',
      summary: '当你的 Lambda 里啥也没干、只是把参数原封不动转手交给某一个现成方法时，就能用 :: 写成更清爽的方法引用。',
      steps: [
        {
          id: 'c10l3-s1',
          type: 'goal',
          content: {
            text: '你能一眼认出并写出 `::` 方法引用的四种形态，分清“绑定实例”与“未绑定实例”引用的区别，并知道什么时候该老实写回 Lambda。',
            checklist: ['分清四种 `::` 形态', '搞懂为什么 `String::toUpperCase` 和 `prefix::concat` 左边一个写类名、一个写对象名', '会写构造器引用 `ArrayList::new`'],
          },
        },
        {
          id: 'c10l3-s2',
          type: 'concept',
          content: {
            title: '只转手调一次现成方法？直接写 ::',
            paragraphs: [
              '写多了 Lambda 你会经常遇到这种“二传手”代码：`s -> Integer.parseInt(s)` 或 `msg -> System.out.println(msg)`——Lambda 自己一点加工都没做，纯粹是接过参数原样塞给一个现成的方法。对于这种**只做一次现成方法调用**的 Lambda，JDK 1.8 允许你用双冒号 **`::`（方法引用 Method Reference）**把参数列表也省掉！',
              '方法引用一共只有四种长相，对比着等价 Lambda 一看就懂：\n1. **静态方法引用（`类名::静态方法`）**：如 `Integer::parseInt`，等价于 `s -> Integer.parseInt(s)`，所有参数原样传给该静态方法。\n2. **绑定实例方法引用（`现成对象::实例方法`）**：如 `System.out::println` 或 `prefix::concat`，左边是一个**已经造好的具体对象**，等价于 `s -> prefix.concat(s)`。',
              '3. **未绑定实例方法引用（`类名::实例方法`）**：如 `String::toUpperCase` 或 `String::concat`——这是初学者最容易愣住的一种！明明 `toUpperCase` 是实例方法，怎么左边写了类名 `String`？因为调用它所需的对象还没定下来，**Lambda 的第一个参数就会充当调用该方法的接收者**：`s -> s.toUpperCase()`（若是两参的 `(a, b) -> a.concat(b)`，第一个参数 `a` 当接收者，第二个参数 `b` 当 `concat` 的实参）。',
              '4. **构造器引用（`类名::new`）**：如 `ArrayList::new`，等价于 `() -> new ArrayList<>()`，具体调无参还是有参构造器由目标接口的参数个数决定。',
              '记住边界：**方法引用只是纯粹的简写，绝不是什么“更高级、性能更好”的黑魔法**。一旦除了调方法之外还要顺手拼个前缀、判个空、乘个 2（比如 `x -> ">> " + x.toUpperCase()`），那就不能硬套 `::`，大大方方写 Lambda 最清楚！',
            ],
            table: {
              headers: ['种类', '方法引用写法', '完全等价的 Lambda', '参数怎么对应'],
              rows: [
                ['1. 静态方法', '`Integer::parseInt`', '`s -> Integer.parseInt(s)`', '参数全部传给静态方法'],
                ['2. 绑定实例', '`prefix::concat`', '`s -> prefix.concat(s)`', '对象已固定为 `prefix`，参数传给方法'],
                ['3. 未绑定实例', '`String::toUpperCase`', '`s -> s.toUpperCase()`', '第 1 个参数当调用对象，其余当方法参数'],
                ['4. 构造器', '`ArrayList::new`', '`() -> new ArrayList<>()`', '参数全部传给对应的构造器'],
              ],
            },
            note: '区分第 2 种和第 3 种的小窍门：看 `::` 左边是**变量名/对象**（如 `prefix`、`System.out`）还是**大写的类名**（如 `String`）。左边是类名却调了实例方法，就是把第一个参数当调用者！',
          },
        },
        {
          id: 'c10l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：静态方法引用与构造器引用',
                code: `import java.util.ArrayList;
import java.util.function.Function;
import java.util.function.Supplier;

public class MethodRefDemo {
    public static void main(String[] args) {
        Function<String, Integer> parse = Integer::parseInt;
        Supplier<ArrayList<String>> factory = ArrayList::new;

        System.out.println(parse.apply("42"));
        System.out.println(factory.get().size());
    }
}`,
                output: '42\n0',
                lineNotes: {
                  7: '静态方法引用：等价于 s -> Integer.parseInt(s)。',
                  8: '构造器引用：目标接口 Supplier 无参，因此自动匹配 ArrayList 的无参构造器。',
                  10: '传入 "42" 解析成整数 42。',
                  11: '每次调 factory.get() 都会 new 一个崭新的空列表，size 为 0。',
                },
                takeaway: '静态工具方法配 `类名::方法名`，工厂接口延迟造对象配 `类名::new`，干净利落。',
              },
              {
                name: '场景 2：对比“绑定实例”与“未绑定实例”引用',
                code: `import java.util.function.Function;
import java.util.function.UnaryOperator;

public class BoundRefDemo {
    public static void main(String[] args) {
        String prefix = "ID-";
        Function<String, String> bound = prefix::concat;
        UnaryOperator<String> upper = String::toUpperCase;

        System.out.println(bound.apply("7"));
        System.out.println(upper.apply("java"));
    }
}`,
                output: 'ID-7\nJAVA',
                lineNotes: {
                  6: 'prefix 是外面已经造好的具体字符串对象。',
                  7: '绑定实例引用：等价于 s -> prefix.concat(s)，每次都在固定的 "ID-" 后面拼接参数。',
                  8: '未绑定实例引用：左边是类名 String，等价于 s -> s.toUpperCase()，谁传进来就转谁的大写。',
                  10: '执行 "ID-".concat("7")，输出 ID-7。',
                  11: '执行 "java".toUpperCase()，输出 JAVA。',
                },
                takeaway: '左边写现成对象（`prefix::concat`）是拿固定对象去处理参数；左边写类名（`String::toUpperCase`）是让传进来的第一个参数自己调自己的方法。',
              },
            ],
          },
        },
        {
          id: 'c10l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '`Supplier<List<String>> s = ArrayList::new;` 属于哪一种方法引用？',
            options: ['静态方法引用', '绑定实例方法引用', '未绑定实例方法引用', '构造器引用'],
            answerIndex: 3,
            explanation: '`::new` 是构造器引用，等价于 `() -> new ArrayList<>()`，每次调用 `s.get()` 时都会调用 `ArrayList` 的无参构造器创建一个新实例。',
          },
        },
        {
          id: 'c10l3-quiz-2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '请把 `UnaryOperator<String> op = s -> s.toUpperCase();` 中的 Lambda 改写为等价的方法引用：',
            before: 'UnaryOperator<String> op = ',
            after: ';',
            answers: ['String::toUpperCase'],
            placeholder: '类名::方法名',
            explanation: '参数 `s` 本身就是调用 `toUpperCase()` 的字符串实例，因此对应未绑定实例方法引用 `String::toUpperCase`（切记末尾不要带 `()`）。',
          },
        },
        {
          id: 'c10l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c10l3-sortby',
            task: '读入 n 个单词，用 `Comparator.comparingInt(String::length)` 按长度升序排序，输出列表 toString。',
            io: `输入：n，随后 n 个单词
输出：按长度排序后的列表
样例：输入 "3 bb a ccc" → 输出 [a, bb, ccc]
约束：排序规则必须使用方法引用 String::length。`,
            skeleton: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        // 按长度排序
        System.out.println(words);
    }
}`,
            hints: [
              '概念回顾：`String::length` 是未绑定实例方法引用，等价于 `s -> s.length()`。',
              '解题方向：`words.sort(Comparator.comparingInt(String::length));`。',
              '关键 API：`Comparator.comparingInt`、`List.sort`。',
            ],
            tests: [
              {
                label: '长度递增',
                kind: 'normal',
                stdin: '3 bb a ccc\n',
                expectedStdout: '[a, bb, ccc]\n',
              },
              {
                label: '只有一个词',
                kind: 'edge',
                stdin: '1 solo\n',
                expectedStdout: '[solo]\n',
              },
              {
                label: '同长度保持相对顺序',
                kind: 'tricky',
                stdin: '4 dd bb a ccc\n',
                expectedStdout: '[a, dd, bb, ccc]\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        words.sort(Comparator.comparingInt(String::length));
        System.out.println(words);
    }
}`,
            answerWhy:
              '`Comparator.comparingInt` 需要一个从元素提取 `int` 排序键的函数（`ToIntFunction<String>`），`String::length` 恰好把传入的字符串映射为它的长度，比手写 `(a, b) -> a.length() - b.length()` 更直观且绝无整数减法溢出隐患。',
          },
        },
        {
          id: 'c10l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '方法引用 `::` 是“只转手调用一次现成方法”的 Lambda 简写，末尾不写圆括号 `()`。',
              },
              {
                kind: 'general',
                text: '四种形式：静态方法 `类::静态方法`、绑定实例 `现成对象::实例方法`、未绑定实例 `类::实例方法`（首参当接收者）、构造器 `类::new`。',
              },
              {
                kind: 'general',
                text: '可读性永远排第一：只要还夹杂判空、拼接、算术运算等额外动作，直接保留 Lambda 即可。',
              },
              {
                kind: 'scenario',
                text: '`Integer::parseInt`、`ArrayList::new`、`prefix::concat` 与 `String::toUpperCase` 完整覆盖了四种形态；练习题展示了 `Comparator.comparingInt(String::length)` 的地道工程写法。',
              },
            ],
          },
        },
        {
          id: 'c10l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '把方法引用写成 `String::length()`（末尾画蛇添足加了括号）。',
                why: '方法引用只是指向该方法本身，并不当场调用；加括号会直接报语法错误。',
                right: '去掉括号，写成 `String::length`。',
              },
              {
                wrong: '把 `prefix::concat`（需要 1 个参数）和 `String::concat`（需要 2 个参数）当成一回事。',
                why: '`prefix::concat` 已经绑定了接收者，适配 `Function<String, String>`；而 `String::concat` 第一个参数当接收者、第二个参数当实参，适配 `BiFunction<String, String, String>`！',
                right: '看清目标函数式接口有几个参数，再决定用绑定还是未绑定形式。',
              },
              {
                wrong: '为了追求“全用 `::`”，把简单清晰的 `x -> x + 1` 硬拆出一个辅助方法去引用。',
                why: '过度简写反而让阅读代码的人还要跳过去看辅助方法，得不偿失。',
                right: '现成方法恰好顺手就用 `::`，有一点额外计算就大大方方写 Lambda。',
              },
            ],
          },
        },
      ],
    },
  ],
}

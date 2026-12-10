import type { Chapter } from '../../types/content'

export const chapter09: Chapter = {
  id: 'chapter-9',
  number: 9,
  title: '枚举与注解',
  subtitle: 'enum 是官方帮你锁死实例个数的正规类；注解是贴在代码上的结构化便利贴，等编译器或 Spring 等框架去读取。',
  lessons: [
    {
      id: 'c9l1',
      chapter: 9,
      title: 'enum：不只是常量列表',
      summary: '枚举是限制死只有固定几个实例的正规类，既保证类型安全，又能自带私有字段、构造器和业务方法。',
      steps: [
        {
          id: 'c9l1-s1',
          type: 'goal',
          content: {
            text: '你能定义带字段、构造器与方法的枚举，用 switch 分支处理枚举，并分清 values / valueOf / name / ordinal 的用途与坑点。',
            checklist: ['知道枚举构造器只能是 private', '会用 `values()` 遍历、`valueOf()` 按名转换', '知道为什么绝不能拿 `ordinal()` 存数据库'],
          },
        },
        {
          id: 'c9l1-s2',
          type: 'concept',
          content: {
            title: '官方锁死实例个数的正规类',
            paragraphs: [
              '如果用魔法数字 `0 / 1 / 2` 或字符串 `"BASIC" / "PRO"` 来表示套餐和订单状态，别人随时可能传个 `-99` 或者手滑拼成 `"PR0"`，编译器根本拦不住。Java 的 **`enum`（枚举）**说白了就是**“官方帮你限制死只有固定几个实例的正规类”**：除了你在开头列出的那几个枚举常量，外部谁也 `new` 不出新对象。',
              '正因为 `enum` 底层是继承自 `java.lang.Enum` 的正规类，每个枚举常量都是一个实打实的对象实例！所以它能名正言顺地拥有**字段、构造器和普通方法**。注意构造器只能是 `private`（不写修饰符也默认是 `private`），毕竟要是允许外部 `public new`，实例个数就锁不住了。',
              '编译器会自动给每个枚举生成两个实用的静态方法：`values()` 返回包含全部常量的数组；`valueOf("PRO")` 按常量名精确查找对象，名字对不上就抛 `IllegalArgumentException`。',
              '实例方法里，`name()` 返回声明时的常量名字符串，`ordinal()` 返回从 `0` 开始的声明顺序号。**工程铁律：千万别把 `ordinal()` 存进数据库或接口协议**——哪天同事在第一个位置新插了一个状态，所有老常量的序号全部顺延，历史数据就全乱套了！存库要么用 `name()`，要么专门定义一个显式的 `code` 字段。',
              '枚举和 `switch` 是天生一对，`case` 里直接写常量名（如 `case PAID:`），不用加枚举类名前缀。对比 Go 里用 `iota` 拼出来的整数常量（强转 `Plan(999)` 编译器也放行），Java 的 `enum` 既有严格的类型安全，又能把数据和行为打包在一起。',
            ],
            table: {
              headers: ['常用写法', '作用', '工程注意'],
              rows: [
                ['`Plan.PRO`', '引用固定的枚举单例', '强类型检查，杜绝非法数字或拼写错误'],
                ['`Plan.values()`', '返回所有枚举常量的数组', '按声明顺序排列，适合遍历校验'],
                ['`Plan.valueOf("PRO")`', '按名字精确转成枚举', '大小写敏感，找不到会抛 `IllegalArgumentException`'],
                ['`plan.ordinal()`', '返回声明位置（从 0 起）', '顺序一改就变，严禁用于数据库持久化'],
                ['`switch (status)`', '按枚举分支处理', '`case` 后直接写常量名，JDK 1.8 中记得写 `break`'],
              ],
            },
            note: '订单状态、支付渠道、角色等级这类“编译期就固定下来的有限集合”最适合用 `enum`；需要后台管理员随时动态增删的分类则应该存数据库表。',
          },
        },
        {
          id: 'c9l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：自带价格字段与方法的套餐枚举',
                code: `enum Plan {
    BASIC(0), PRO(99), TEAM(299);

    private final int price;

    Plan(int price) {
        this.price = price;
    }

    int price() {
        return price;
    }
}

public class PlanDemo {
    public static void main(String[] args) {
        Plan plan = Plan.PRO;
        System.out.println(plan + " " + plan.price());
        System.out.println(plan.ordinal());
    }
}`,
                output: 'PRO 99\n1',
                lineNotes: {
                  1: '声明 Plan 枚举，固定只有三个实例。',
                  2: '枚举常量必须写在最前面；括号里的数字就是传给下方构造器的实参，后面跟分号。',
                  4: '每个枚举实例各自持有一份不可变的 price 字段。',
                  6: '枚举构造器默认且只能是 private，仅供第 2 行初始化那三个常量时调用。',
                  10: '给枚举加上普通业务方法，外部直接问 plan.price() 即可拿价格。',
                  17: '直接引用枚举单例 Plan.PRO。',
                  18: '默认 toString() 返回常量名 PRO，price() 返回绑定的 99。',
                  19: 'PRO 排在第二个声明，ordinal() 为 1（BASIC 是 0）。',
                },
                takeaway: '把跟常量强绑定的属性（如价格、编码、描述）直接收进枚举字段里，比在外面散落一堆 `if-else` 干净得多。',
              },
              {
                name: '场景 2：switch 分支与 values() 遍历',
                code: `enum OrderStatus {
    NEW, PAID, SHIPPED, DONE
}

public class StatusDemo {
    public static void main(String[] args) {
        OrderStatus status = OrderStatus.PAID;
        switch (status) {
            case PAID:
                System.out.println("已支付");
                break;
            default:
                System.out.println("其他状态");
        }
        for (OrderStatus value : OrderStatus.values()) {
            System.out.print(value + " ");
        }
        System.out.println();
    }
}`,
                output: '已支付\nNEW PAID SHIPPED DONE',
                lineNotes: {
                  1: '没有额外字段时，列出四个状态常量即可，连分号都可以省略。',
                  8: 'switch 直接接收枚举变量。',
                  9: 'case 直接写常量名 PAID，写 OrderStatus.PAID 反而会编译报错。',
                  11: 'JDK 1.8 的 switch 语句记得补 break，防止穿透到 default。',
                  15: '调用编译器生成的 values() 按声明顺序遍历全部状态。',
                },
                takeaway: '有限状态流转交给 `enum + switch`，清晰直观；需要列出所有可选项时直接遍历 `values()`。',
              },
            ],
          },
        },
        {
          id: 'c9l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '关于 Java 枚举（`enum`）的构造器，下面哪一句是正确的？',
            options: [
              '枚举构造器可以声明为 `public`，方便外部随时创建新枚举项',
              '枚举构造器只能是 `private`（或不写修饰符，默认也是 `private`）',
              '枚举不是类，所以根本不能写构造器',
              '枚举构造器必须返回一个 `int` 序号',
            ],
            answerIndex: 1,
            explanation: '枚举的本质就是“锁死实例个数的类”，如果允许 `public` 构造器，外部就能随意 `new` 出新实例了，所以编译器强制枚举构造器只能为 `private`。',
          },
        },
        {
          id: 'c9l1-quiz-2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '已知 `enum Level { LOW, MID, HIGH }`，表达式 `Level.MID.ordinal()` 的返回值是多少？',
            answers: ['1'],
            placeholder: '输入一个整数',
            explanation: '`ordinal()` 返回常量声明时的下标，从 `0` 开始：`LOW` 是 `0`，`MID` 是 `1`，`HIGH` 是 `2`。切记不要用它存数据库！',
          },
        },
        {
          id: 'c9l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c9l1-plan',
            task: '定义枚举 `Plan`：BASIC(0)、PRO(99)、TEAM(299)。读入套餐名，输出对应价格；未知名字输出 `unknown`。',
            io: `输入：一行套餐名（BASIC / PRO / TEAM）
输出：价格或 unknown
样例：输入 PRO → 输出 99
约束：用 valueOf 转换，并处理 IllegalArgumentException。`,
            skeleton: `import java.util.Scanner;

public class Main {
    enum Plan {
        BASIC(0), PRO(99), TEAM(299);

        private final int price;

        Plan(int price) {
            this.price = price;
        }

        int price() {
            return price;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String name = scanner.nextLine().trim();
        // 用 Plan.valueOf 转换并输出价格
    }
}`,
            hints: [
              '概念回顾：`Plan.valueOf(name)` 按常量名精确查找枚举实例，名字不存在会抛 `IllegalArgumentException`。',
              '解题方向：把 `Plan.valueOf(name).price()` 放进 `try`，`catch (IllegalArgumentException e)` 时打印 `"unknown"`。',
              '关键 API：`Enum.valueOf`、`IllegalArgumentException`。',
            ],
            tests: [
              {
                label: 'PRO 套餐',
                kind: 'normal',
                stdin: 'PRO\n',
                expectedStdout: '99\n',
              },
              {
                label: '免费套餐',
                kind: 'edge',
                stdin: 'BASIC\n',
                expectedStdout: '0\n',
              },
              {
                label: '不存在套餐',
                kind: 'tricky',
                stdin: 'TRIAL\n',
                expectedStdout: 'unknown\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    enum Plan {
        BASIC(0), PRO(99), TEAM(299);

        private final int price;

        Plan(int price) {
            this.price = price;
        }

        int price() {
            return price;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String name = scanner.nextLine().trim();
        try {
            System.out.println(Plan.valueOf(name).price());
        } catch (IllegalArgumentException e) {
            System.out.println("unknown");
        }
    }
}`,
            answerWhy:
              '`Plan.valueOf` 把外部字符串安全映射回强类型枚举常量；当用户输入未知套餐名时，捕获 `IllegalArgumentException` 兜底输出 `unknown`。',
          },
        },
        {
          id: 'c9l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '`enum` 是官方锁死实例个数的正规类，每个枚举常量都是类型安全的单例对象，彻底告别魔法数字与拼写隐患。',
              },
              {
                kind: 'general',
                text: '枚举支持私有字段、`private` 构造器和普通方法，能让每个常量自己带着配置数据和业务行为走。',
              },
              {
                kind: 'general',
                text: '`values()` 用于遍历、`valueOf()` 用于按名转换；持久化存库请用 `name()` 或自定义业务编码字段，切忌依赖 `ordinal()`。',
              },
              {
                kind: 'scenario',
                text: '`Plan` 展示了带价格字段的枚举；`OrderStatus` 展示了枚举配合 `switch` 与 `values()` 遍历。',
              },
            ],
          },
        },
        {
          id: 'c9l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'enum Plan { BASIC; public Plan() {} }',
                why: '枚举不允许对外开放构造器，写 `public` 会直接编译失败。',
                right: '省略修饰符或显式写 `private Plan()`。',
              },
              {
                wrong: 'int code = status.ordinal(); // 直接把序号存进数据库表',
                why: '一旦有人调整枚举声明顺序或在中间插入新状态，新老序号错位会造成严重的数据事故。',
                right: '存入 `status.name()` 字符串，或在枚举里定义固定的 `private final int code;` 字段。',
              },
              {
                wrong: 'Plan.valueOf("basic")',
                why: '`valueOf` 严格区分大小写，与 `BASIC` 不匹配会直接抛 `IllegalArgumentException`。',
                right: '先规范大小写（如 `input.toUpperCase()`）并做好异常处理，或自己写个 `fromName` 查找方法。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c9l2',
      chapter: 9,
      title: '常用注解：@Override、@Deprecated 与 @FunctionalInterface',
      summary: '注解是贴在代码上的结构化便利贴：贴纸本身不会自动干活，要么给编译器做静态检查，要么留给后续的 Spring 等框架用反射去读。',
      steps: [
        {
          id: 'c9l2-s1',
          type: 'goal',
          content: {
            text: '你能说清注解为什么“本身不执行逻辑”，熟练使用 JDK 四大内置编译期注解，并理解它们与后面 Spring 框架注解的关系。',
            checklist: ['知道 `@Override` 能防重写手滑拼错', '会用 `@Deprecated` 标记废弃 API', '理解 `@FunctionalInterface` 对单一抽象方法的约束'],
          },
        },
        {
          id: 'c9l2-s2',
          type: 'concept',
          content: {
            title: '贴在代码上的结构化便利贴',
            paragraphs: [
              '刚从其他语言转来 Java、尤其是看到满屏 `@xxx` 时很容易犯怵。其实大白话一句话就能讲透：**注解（Annotation，规范术语叫元数据 Metadata）就是贴在类、方法或字段上的一张“结构化便利贴”**。普通注释 `// ...` 是写给人看的，编译时随手就丢了；而注解有严格的语法格式，专门贴给程序工具看——但记住核心铁律：**光贴上一张便利贴，本身绝不会自动跑任何业务代码！**',
              '一张便利贴要想发挥作用，背后必须有“读贴纸的人”：第一类读者是 **`javac` 编译器**（编译代码时顺手看一眼贴纸，帮你查错或控制告警）；第二类读者就是后面重头戏里的 **Spring、Spring Boot、MyBatis 等框架**（程序启动或运行时用**反射**把类和方法头上的贴纸撕下来读，看到 `@Service` 就帮你创建对象，看到 `@Transactional` 就帮你包上数据库事务）。',
              '先认识 JDK 自带的四张“给编译器看”的高频便利贴：\n1. **`@Override`**：防手滑安全网。贴在方法上告诉编译器“我要重写父类或实现接口方法”——万一你把 `hashCode` 拼成了 `hashcode`，编译器当场报错拦住你，避免它悄悄变成一个没人调的废方法。',
              '2. **`@Deprecated`**：过时警告牌。贴在打算淘汰的老方法上，旧代码调用它虽然还能跑，但编译器和 IDE 会划上醒目的删除线提醒尽快迁移。\n3. **`@SuppressWarnings("unchecked")`**：精准消音器。告诉编译器某处特定类型的告警你已确认安全；切记范围越小越好，别在类头上贴 `"all"` 掩耳盗铃。',
              '4. **`@FunctionalInterface`**：下一章 Lambda 表达式的入场券。它让编译器死死盯住这个接口——必须**有且仅有一个抽象方法**（可以额外带 `default` 默认方法或 `static` 静态方法），多一个或少一个抽象方法都会直接编译报错。',
            ],
            table: {
              headers: ['内置注解', '便利贴上的意图', '谁负责读它'],
              rows: [
                ['`@Override`', '“我确信这是重写父类/接口方法，请帮我核对签名”', '`javac` 编译器'],
                ['`@Deprecated`', '“这个旧 API 不推荐再用了，谁调用就提醒谁”', '编译器与 IDE'],
                ['`@SuppressWarnings`', '“这处指定类型的编译警告我心里有数，不用报了”', '`javac` 编译器'],
                ['`@FunctionalInterface`', '“这是函数式接口，请确保抽象方法恰好只有一个”', '`javac` 编译器'],
              ],
            },
            note: '区分注释与注解：注释（Comment，`//` 或 `/* */`）给程序员看；注解（Annotation，`@Xxx`）是带结构的代码标签，给编译器、字节码工具或运行时框架看。',
          },
        },
        {
          id: 'c9l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：@Override 安全网与 @Deprecated 迁移提醒',
                code: `class Api {
    @Deprecated
    void oldCall() {
        System.out.println("old");
    }

    void current() {
        System.out.println("current");
    }
}

class SubApi extends Api {
    @Override
    void current() {
        System.out.println("sub current");
    }
}

public class AnnotationDemo {
    public static void main(String[] args) {
        new SubApi().current();
        new Api().oldCall();
    }
}`,
                output: 'sub current\nold',
                lineNotes: {
                  2: '给 oldCall 贴上过时标签，提醒调用方尽快换用新接口。',
                  7: '父类的新版方法 current。',
                  13: '@Override 让编译器严查：父类里真有签名一致的 current() 吗？拼错一个字母都过不了编译。',
                  15: '子类重写后的实现。',
                  21: '多态分发到子类重写版本，输出 sub current。',
                  22: '过时方法为了向后兼容仍可正常跑通，只是编译时会给出废弃警告。',
                },
                takeaway: '所有重写父类或实现接口的方法都养成随手加 `@Override` 的习惯，零运行开销却能防住最阴险的拼写与参数手滑。',
              },
              {
                name: '场景 2：@FunctionalInterface 为 Lambda 保驾护航',
                code: `@FunctionalInterface
interface IntOp {
    int apply(int a, int b);
}

public class FunctionalAnnotationDemo {
    public static void main(String[] args) {
        IntOp add = (a, b) -> a + b;
        IntOp multiply = (a, b) -> a * b;
        System.out.println(add.apply(2, 3));
        System.out.println(multiply.apply(2, 3));
    }
}`,
                output: '5\n6',
                lineNotes: {
                  1: '贴上 @FunctionalInterface，编译器会强制检查里面只能有一个抽象方法。',
                  3: '唯一的抽象方法 apply，Lambda 表达式填的就是它的逻辑。',
                  8: '用 Lambda 简写创建加法实现。',
                  9: '同一个接口挂上另一段乘法逻辑。',
                  10: '调用 apply(2, 3) 输出 5。',
                  11: '调用 apply(2, 3) 输出 6。',
                },
                takeaway: '只要你设计的接口打算让别人用 Lambda 传入行为，就贴上 `@FunctionalInterface`，防止日后有人误往接口里加第二个抽象方法把所有调用处搞崩。',
              },
            ],
          },
        },
        {
          id: 'c9l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '给子类方法贴上 `@Override` 的核心作用是什么？',
            options: [
              '提升方法在 JVM 中的运行速度',
              '让编译器核对该方法确实重写了父类或接口方法，防拼写/参数错误',
              '把该方法标记为即将废弃',
              '自动替你生成方法体代码',
            ],
            answerIndex: 1,
            explanation: '`@Override` 在编译完后就会丢弃，完全不改变运行逻辑，唯一但极其重要的作用就是在编译期核对重写签名是否真的对得上。',
          },
        },
        {
          id: 'c9l2-quiz-2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '标注了 `@FunctionalInterface` 的接口中，除了唯一的一个抽象方法外，仍然可以定义 `default` 默认方法或 `static` 静态方法。',
            answer: true,
            explanation: '`@FunctionalInterface` 约束的是“抽象方法恰好有一个”；`default` 方法和 `static` 方法自带方法体，不属于抽象方法，因此完全合法（第 10 章要学的标准库 `Predicate`、`Function` 就自带多个 `default` 组合方法）。',
          },
        },
        {
          id: 'c9l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c9l2-format',
            task: '定义 `@FunctionalInterface interface Formatter { String format(String text); }`，用 lambda 实现“转大写并加前缀 `>> `”。读入一行文本，输出格式化结果。',
            io: `输入：一行文本
输出：">> " + 大写文本
样例：输入 java → 输出 >> JAVA
约束：必须使用带 @FunctionalInterface 的接口与 lambda。`,
            skeleton: `import java.util.Scanner;

public class Main {
    @FunctionalInterface
    interface Formatter {
        String format(String text);
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        Formatter formatter = value -> ">> " + value.toUpperCase();
        System.out.println(formatter.format(text));
    }
}`,
            hints: [
              '概念回顾：函数式接口只有一个抽象方法，Lambda 可以直接充当它的实现实例。',
              '解题方向：在 Lambda 里对输入调用 `toUpperCase()` 并拼上 `">> "` 前缀。',
              '关键 API：`String.toUpperCase()`。',
            ],
            tests: [
              {
                label: '小写文本',
                kind: 'normal',
                stdin: 'java\n',
                expectedStdout: '>> JAVA\n',
              },
              {
                label: '空行',
                kind: 'edge',
                stdin: '\n',
                expectedStdout: '>> \n',
              },
              {
                label: '已经是大写',
                kind: 'tricky',
                stdin: 'OOP\n',
                expectedStdout: '>> OOP\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    @FunctionalInterface
    interface Formatter {
        String format(String text);
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        Formatter formatter = value -> ">> " + value.toUpperCase();
        System.out.println(formatter.format(text));
    }
}`,
            answerWhy:
              '`Formatter` 用 `@FunctionalInterface` 锁定单一抽象方法 `format`，因此 Lambda `value -> ">> " + value.toUpperCase()` 能直接赋值给它。',
          },
        },
        {
          id: 'c9l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '注解是贴在代码元素上的结构化便利贴（元数据），本身不会自动执行代码，必须由编译器或运行时框架读取后才产生效果。',
              },
              {
                kind: 'general',
                text: '`@Override` 防重写手滑，`@Deprecated` 做废弃预警，`@SuppressWarnings` 按需压制特定编译告警。',
              },
              {
                kind: 'general',
                text: '`@FunctionalInterface` 确保接口有且仅有一个抽象方法，是安全使用 Lambda 表达式的编译期契约。',
              },
              {
                kind: 'scenario',
                text: '`SubApi` 演示了编译期重写校验与废弃提示；`IntOp` 演示了函数式接口注解配合 Lambda。',
              },
            ],
          },
        },
        {
          id: 'c9l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '嫌警告烦人，直接在整个类头上贴 `@SuppressWarnings("all")`。',
                why: '把包括类型隐患、死代码在内的所有真实风险一并捂住了。',
                right: '只在确认安全的那一行或最小方法上精确抑制特定警告（如 `"unchecked"`）。',
              },
              {
                wrong: '贴了 `@Override` 后编译报错，顺手把 `@Override` 删掉“修好”了编译。',
                why: '报错恰恰说明你方法名或参数写错了、根本没重写成功！删掉注解等于拔掉烟雾报警器。',
                right: '对照父类或接口修正方法名与参数列表，直到带着 `@Override` 编译通过。',
              },
              {
                wrong: '给 `@FunctionalInterface` 接口加了两个抽象方法，还想继续用 Lambda 赋值。',
                why: 'Lambda 没有方法名，面对两个抽象方法根本不知道该实现哪一个，编译器会直接报错。',
                right: '保持单一抽象方法；多出来的辅助方法如果能给默认实现就写成 `default` 方法，否则拆成两个接口。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c9l3',
      chapter: 9,
      title: '自定义注解与元注解',
      summary: '用 @interface 印制你自己的便利贴模板；用 @Target 规定准贴在哪、用 @Retention 规定保留到什么时候——Spring 框架注解必须留到 RUNTIME。',
      steps: [
        {
          id: 'c9l3-s1',
          type: 'goal',
          content: {
            text: '你能用 `@interface` 声明带配置项与默认值的自定义注解，看懂 `@Retention` 与 `@Target` 元注解，并牢记框架反射读取必须配 `RUNTIME`。',
            checklist: ['会写 `@interface` 与 `default` 默认值', '分清 `SOURCE` / `CLASS` / `RUNTIME` 三种保留期', '知道不写 `@Retention` 默认是 `CLASS`（运行时读不到）'],
          },
        },
        {
          id: 'c9l3-s2',
          type: 'concept',
          content: {
            title: '定制你的专属便利贴与“元注解”说明书',
            paragraphs: [
              '到了后面的 Spring Boot 章节，你会天天写 `@RestController`、`@GetMapping("/orders")`、`@Autowired`——它们其实都不是 Java 内置语法，全是用 **`@interface`** 自定义出来的便利贴！声明语法很直观：注解里的每个配置项写成“无参方法”的样子，还可以用 `default` 指定默认值，比如 `String version() default "1.0";`。如果配置项名叫 `value()` 且使用时只填它一个，连 `value =` 都能省掉，直接写 `@Label("main")`。',
              '为了保证便利贴上的内容在编译期就是确定的常量，配置项的返回类型只允许是：基本类型、`String`、`Class`、枚举、其他注解，或者它们的一维数组（不能写 `List` 或随便一个业务类）。',
              '印制便利贴模板时，模板头上通常还要贴两张“管注解的注解”，标准术语叫**元注解（Meta-annotation，即便利贴的使用说明书）**：\n- **`@Target`**：规定这张贴纸**准贴在什么位置**——只能贴类上（`ElementType.TYPE`）、方法上（`METHOD`）、字段上（`FIELD`），还是都能贴？贴错地方编译直接拒收。',
              '- **`@Retention`**：规定这张贴纸**能保留到哪个阶段才被撕掉**：\n  1. `SOURCE`：只在源码阶段给编译器或代码生成工具看，编成 `.class` 就丢弃（如 `@Override`）；\n  2. `CLASS`：写进 `.class` 字节码文件，但 JVM 加载运行时不保证留着（**注意：不写 `@Retention` 时默认就是它！**）；\n  3. `RUNTIME`：一直保留在 JVM 运行期内存里，随时允许通过反射读取。',
              '记住这条跟后续 Spring 学习息息相关的铁律：**凡是希望框架在程序运行时通过反射撕下来读的注解，必须显式贴上 `@Retention(RetentionPolicy.RUNTIME)`**！新手自己写自定义注解最常踩的坑就是漏写这一行，结果运行时反射怎么查都是 `null`。',
            ],
            table: {
              headers: ['保留策略 (`RetentionPolicy`)', '存活到哪一步', '典型代表与用途'],
              rows: [
                ['`SOURCE`', '仅源码期（编译后丢弃）', '`@Override`、`@SuppressWarnings` 等纯编译期检查'],
                ['`CLASS`（默认）', '保留在 `.class` 字节码中', '字节码增强工具使用，JVM 运行期反射读不到'],
                ['`RUNTIME`', '一直保留到 JVM 运行期', 'Spring `@Service` / `@Transactional` 等靠运行时反射读取的注解'],
              ],
            },
            note: '本节先掌握“怎么印制并贴好便利贴”；至于框架在运行时到底怎么用反射把 `@Retention(RUNTIME)` 的贴纸读出来并自动织入逻辑，我们会在后续 Spring IoC/AOP 章节亲手拆解。',
          },
        },
        {
          id: 'c9l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：模拟框架风格的运行时组件注解',
                code: `import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.TYPE)
@interface ServiceInfo {
    String name();

    String version() default "1.0";
}

@ServiceInfo(name = "order")
class OrderService {
}

@ServiceInfo(name = "user", version = "2.1")
class UserService {
}

public class ServiceDemo {
    public static void main(String[] args) {
        ServiceInfo orderMeta = OrderService.class.getAnnotation(ServiceInfo.class);
        ServiceInfo userMeta = UserService.class.getAnnotation(ServiceInfo.class);
        System.out.println(orderMeta.name() + " v" + orderMeta.version());
        System.out.println(userMeta.name() + " v" + userMeta.version());
    }
}`,
                output: 'order v1.0\nuser v2.1',
                lineNotes: {
                  6: '显式声明保留到 RUNTIME，后面的 getAnnotation 才能在运行时把贴纸读出来。',
                  7: '限定只能贴在类、接口或枚举声明上（ElementType.TYPE）。',
                  8: '@interface 定义自定义注解 ServiceInfo。',
                  9: '必填配置项 name()，使用时漏填会直接编译报错。',
                  11: '可选配置项 version()，不填时自动取默认值 "1.0"。',
                  14: '贴在 OrderService 上，只填必填项 name，version 走默认值。',
                  18: '贴在 UserService 上，显式覆盖 version 为 "2.1"。',
                  24: '体验一下框架视角：从 Class 对象上撕下运行期便利贴并读取里面的配置值！',
                },
                takeaway: '看第 24~27 行就能明白 Spring 为什么能认出你的配置了：只要贴上 `@Retention(RUNTIME)`，运行时就能从 `Class` 上把便利贴里的属性一五一十读出来。',
              },
              {
                name: '场景 2：无配置项的多位置标记注解',
                code: `import java.lang.annotation.ElementType;
import java.lang.annotation.Target;

@Target({ ElementType.METHOD, ElementType.FIELD })
@interface Internal {
}

class Config {
    @Internal
    private String endpoint = "local";

    @Internal
    void refresh() {
        System.out.println("refresh");
    }
}

public class InternalDemo {
    public static void main(String[] args) {
        new Config().refresh();
    }
}`,
                output: 'refresh',
                lineNotes: {
                  4: '@Target 用花括号数组同时放行方法（METHOD）和字段（FIELD）两个位置。',
                  5: '没有任何配置项的注解叫“标记注解”；没写 @Retention，默认是 CLASS。',
                  9: '合法贴在字段上。',
                  12: '合法贴在方法上；如果贴到 class Config 头上就会编译报错。',
                  20: '再次印证：便利贴本身不干预代码执行，refresh() 照常运行。',
                },
                takeaway: '不需要传参的注解可以做成空体的“标记注解”；`@Target` 支持传入位置数组精确限定准贴范围。',
              },
            ],
          },
        },
        {
          id: 'c9l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '如果你自定义了一个注解，希望像 Spring 一样在程序运行时通过反射读取它，`@Retention` 必须设为？',
            options: ['`RetentionPolicy.SOURCE`', '`RetentionPolicy.CLASS`', '`RetentionPolicy.RUNTIME`', '什么都不用写，默认就能在运行时读到'],
            answerIndex: 2,
            explanation: '只有 `RetentionPolicy.RUNTIME` 会把注解一直保留到 JVM 运行期内存中供反射读取；不写时默认是 `CLASS`，运行时 `getAnnotation(...)` 会返回 `null`。',
          },
        },
        {
          id: 'c9l3-quiz-2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '声明自定义注解时如果省略 `@Retention`，它的默认保留策略是 `CLASS`，运行时无法通过反射读取。',
            answer: true,
            explanation: '完全正确！这是自定义注解最常见的踩坑点：默认策略是 `RetentionPolicy.CLASS`，想在运行时反射读取必须显式加上 `@Retention(RetentionPolicy.RUNTIME)`。',
          },
        },
        {
          id: 'c9l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c9l3-label',
            task: '声明 `@interface Label { String value(); }` 并标注在 `Main` 上。读入一行文本，输出 `label:<文本>`（重点练习注解声明与 value 简写语法）。',
            io: `输入：一行文本
输出：label:文本
样例：输入 order → 输出 label:order
约束：注解必须带一个 String 元素 value。`,
            skeleton: `import java.util.Scanner;

@interface Label {
    String value();
}

@Label("main")
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        System.out.println("label:" + text);
    }
}`,
            hints: [
              '概念回顾：`@interface` 声明自定义注解，配置项写成无参方法 `String value();`。',
              '解题方向：当唯一必填项叫 `value` 时，使用时可直接简写为 `@Label("main")`。',
              '关键 API：`@interface`、`value()` 元素简写。',
            ],
            tests: [
              {
                label: '普通文本',
                kind: 'normal',
                stdin: 'order\n',
                expectedStdout: 'label:order\n',
              },
              {
                label: '空行',
                kind: 'edge',
                stdin: '\n',
                expectedStdout: 'label:\n',
              },
              {
                label: '中文文本',
                kind: 'tricky',
                stdin: '订单\n',
                expectedStdout: 'label:订单\n',
              },
            ],
            answer: `import java.util.Scanner;

@interface Label {
    String value();
}

@Label("main")
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        System.out.println("label:" + text);
    }
}`,
            answerWhy:
              '`@interface Label` 定义了带 `String value()` 元素的注解；因为元素名是特殊的 `value`，贴在 `Main` 上时可以直接简写为 `@Label("main")`。',
          },
        },
        {
          id: 'c9l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '自定义注解用 `@interface` 声明，里面的配置项写成无参方法，可用 `default` 指定默认值；配置项叫 `value` 时单参数可省去名字。',
              },
              {
                kind: 'general',
                text: '`@Retention` 决定便利贴留到哪一步：不写默认是 `CLASS`；想让 Spring 等框架在运行时靠反射读取，必须显式写 `RUNTIME`。',
              },
              {
                kind: 'general',
                text: '`@Target` 限定注解准贴在类（`TYPE`）、方法（`METHOD`）还是字段（`FIELD`）上，贴错位置编译期直接拦截。',
              },
              {
                kind: 'scenario',
                text: '`ServiceInfo` 提前剧透了框架如何在运行期读取 `@Retention(RUNTIME)` 注解配置；`Internal` 展示了多目标位置的标记注解。',
              },
            ],
          },
        },
        {
          id: 'c9l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '写了自定义注解贴在类上，运行时调 `clazz.getAnnotation(...)` 却总是返回 `null`。',
                why: '忘了加 `@Retention(RetentionPolicy.RUNTIME)`，默认的 `CLASS` 级别到了运行期反射根本看不见。',
                right: '需要运行时读取的自定义注解一律加上 `@Retention(RetentionPolicy.RUNTIME)`。',
              },
              {
                wrong: '把 `@Target(ElementType.METHOD)` 的注解贴到了类名头上。',
                why: '违反了 `@Target` 限定的粘贴位置，编译器直接报错。',
                right: '只贴在方法上，或把 `ElementType.TYPE` 一并加进 `@Target` 数组。',
              },
              {
                wrong: '以为自己写个 `@Log` 注解贴在方法上，控制台就会自动打印日志。',
                why: '注解只是静态贴纸，没有任何人去扫描并拦截调用时，它不会产生任何动作。',
                right: '要么配合编译期处理器，要么配合运行时反射 / Spring AOP 切面去读取这张贴纸并执行日志逻辑。',
              },
            ],
          },
        },
      ],
    },
  ],
}

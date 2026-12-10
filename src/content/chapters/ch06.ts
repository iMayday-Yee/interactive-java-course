import type { Chapter } from '../../types/content'

export const chapter06: Chapter = {
  id: 'chapter-6',
  number: 6,
  title: '异常',
  subtitle: '分清“系统塌了（Error）”、“编译器逼你做预案的外部意外（受检异常）”与“代码写出了 Bug（RuntimeException）”，再搞定资源自动关闭。',
  lessons: [
    {
      id: 'c6l1',
      chapter: 6,
      title: 'Throwable 体系与受检 / 非受检异常',
      summary: 'Java 独有的“受检异常”逼你在编译期对文件缺失、断网表态；而空指针这类 RuntimeException 则提示你该修代码逻辑了。',
      steps: [
        {
          id: 'c6l1-s1',
          type: 'goal',
          content: {
            text: '在脑子里建立清晰的 `Throwable` 三大家族地图，一眼认出哪些异常编译器强制你处理、哪些不用，以及什么时候该 `catch`、什么时候该往外 `throws`。',
            checklist: [
              '分清 Error、受检异常（Checked）与非受检异常（RuntimeException）',
              '明白为什么 Go 老手刚写 Java 会被 IOException 拦下编译',
              '牢记“吞掉异常空 catch”是排查线上故障的头号噩梦',
            ],
          },
        },
        {
          id: 'c6l1-s2',
          type: 'concept',
          content: {
            title: '一张图分清三类“出事了”',
            paragraphs: [
              '在 Java 里，所有能被 `throw` 抛出来的东西都有个共同老祖宗叫 **`Throwable`**，底下先劈成两大支：第一支叫 **`Error`（严重错误）**，比如内存撑爆了（`OutOfMemoryError`）、无限递归把栈塞炸了（`StackOverflowError`）——这属于“大楼停电塌方”，普通业务代码抓了也救不活，**平时绝不要去 `catch (Error)`**。',
              '我们真正打交道的是第二支 **`Exception`（异常）**，Java 又把它细分成脾气截然不同的两派：',
              '① **非受检异常（Unchecked，即 `RuntimeException` 及其所有子类）**：比如空指针 `NullPointerException`、数组越界 `ArrayIndexOutOfBoundsException`、非法参数 `IllegalArgumentException`、数字格式错 `NumberFormatException`。编译器**不强迫**你写 `try-catch`，因为它们多半是代码少写了判空或参数校验导致的 Bug，真每行都包 `try-catch` 代码就没法看了！（顺带剧透：后面学 **Spring `@Transactional` 事务**时，默认也是遇到 `RuntimeException` 才自动回滚！）',
              '② **受检异常（Checked，`Exception` 下除了 `RuntimeException` 以外的所有其他子类）**：比如读写文件可能遇到的 `IOException`、查数据库的 `SQLException`、线程休眠被叫醒的 `InterruptedException`。Java 认为这些是“就算你代码写得完美无缺，磁盘拔了或网线断了也照样会发生”的外部意外，所以 **`javac` 编译器强制你二选一表态**：要么当场写 `try-catch` 兜底，要么在方法头贴告示 `throws IOException` 甩给调用你的人处理——不表态连编译都不给过！',
            ],
            table: {
              headers: ['对比维度', 'Java 受检异常 (如 IOException)', 'Java 非受检异常 (RuntimeException)', 'Go 的 error / Python 异常'],
              rows: [
                ['继承自谁', '`Exception`（且非 `RuntimeException`）', '`RuntimeException`', 'Go 返回 `error` 值；Python 全是非受检异常'],
                ['不处理能编译过吗', '**不能！** 必须 `catch` 或方法头 `throws`', '能编译通过', 'Go 编译器允许 `_ = err`（靠规范约束）；Python 无编译强制'],
                ['典型代表', '文件不存在、网络断开、SQL 执行失败', '空指针、下标越界、传参不合法、业务主动中断', '—'],
              ],
            },
            note: '**到底该当场 `catch` 还是往上 `throws`？** 问自己一句：“我这一层知道出事后该怎么补救吗？”如果能补救（比如解析用户输错的数字，提示重输或给默认值），就当场 `catch`；如果底层工具方法自己根本做不了主，就大大方方 `throws` 往上抛给顶层（比如后面 Spring Boot 的全局异常处理器）统一汇报！',
          },
        },
        {
          id: 'c6l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：非受检异常（RuntimeException）——按需捕获脏输入',
                code: `public class ParseInputDemo {
    static int parsePortOrDefault(String raw, int fallback) {
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    public static void main(String[] args) {
        System.out.println(parsePortOrDefault("8080", 3000));
        System.out.println(parsePortOrDefault("abc", 3000));
    }
}`,
                output: '8080\n3000',
                lineNotes: {
                  2: '`NumberFormatException` 继承自 `RuntimeException`（非受检），所以方法签名上不需要写 `throws`。',
                  4: '尝试把字符串转整数；遇到 `"abc"` 时当场中断并跳进下面的 `catch`。',
                  6: '这一层明确知道怎么恢复（退回默认端口 `3000`），所以精准捕获 `NumberFormatException` 是最合理的做法。',
                },
                takeaway: '**精准捕获原则**：知道可能报 `NumberFormatException` 就只抓它，别懒省事抓宽泛的 `Exception`，免得把别的真 Bug 也糊里糊涂掩盖成默认端口。',
              },
              {
                name: '场景 2：受检异常（Checked）——方法签名用 throws 明确交接责任',
                code: `public class CheckedThrowsDemo {
    static void pauseBriefly() throws InterruptedException {
        Thread.sleep(10);
    }

    public static void main(String[] args) {
        try {
            System.out.println("准备短暂休眠");
            pauseBriefly();
            System.out.println("休眠正常结束");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.out.println("休眠途中被中断");
        }
    }
}`,
                output: '准备短暂休眠\n休眠正常结束',
                lineNotes: {
                  2: '`Thread.sleep` 会抛受检异常 `InterruptedException`。`pauseBriefly` 不想自己吞掉，于是在方法头写 `throws InterruptedException` 把知情权交给上层。',
                  9: '`main` 调用了带 `throws` 告示的方法，就必须用 `try-catch` 接住（或者继续往外 `throws`）。',
                  12: '小细节：捕获中断异常后顺手调 `Thread.currentThread().interrupt()` 恢复中断标记，是 Java 并发编程的标准礼仪。',
                },
                takeaway: '**读懂 throws 签名**：它就像 Go 函数返回值末尾的 `error`，明牌提醒调用方“调我可能会出这种意外，请做好准备”。',
              },
            ],
          },
        },
        {
          id: 'c6l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '下面四个异常中，哪一个是**受检异常**（不写 `try-catch` 也不写 `throws` 时，`javac` 直接拒绝编译）？',
            options: [
              '`NullPointerException`',
              '`IllegalArgumentException`',
              '`IOException`',
              '`IndexOutOfBoundsException`',
            ],
            answerIndex: 2,
            explanation:
              '`IOException` 直接继承自 `Exception`（不在 `RuntimeException` 分支下），是典型的受检异常；其余三个全都是 `RuntimeException` 的子孙，属于非受检异常。',
          },
        },
        {
          id: 'c6l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '`NullPointerException` 出现时，最佳实践是用 `try { ... } catch (NullPointerException e) {}` 把报错的那行包起来。',
            answer: false,
            explanation: '大忌！空指针说明代码里漏了判空或上游不该传 `null`，用 `try-catch` 糊住只会让程序带着残缺状态继续往下跑出更诡异的数据错误。正确做法是用 `if (obj != null)` 或修正上游初始化逻辑！',
          },
        },
        {
          id: 'c6l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c6l1-parse',
            task: '读入一行文本，尝试用 `Integer.parseInt` 解析为整数：解析成功就输出该整数，失败则捕获异常输出 `invalid`（不要让异常堆栈炸到控制台）。',
            io: `输入：一行文本
输出：整数或 invalid
样例：输入 42 → 输出 42；输入 12x → 输出 invalid
约束：用 try-catch 捕获 NumberFormatException。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        // 用 try-catch 尝试解析并输出结果
    }
}`,
            hints: [
              '概念回顾：`Integer.parseInt(text)` 遇到非整数文本会抛 `NumberFormatException`。',
              '解题方向：在 `try` 块里解析并打印整数，在 `catch (NumberFormatException e)` 块里打印 `"invalid"`。',
              '关键语法：`try { ... } catch (NumberFormatException e) { ... }`。',
            ],
            tests: [
              {
                label: '合法正整数',
                kind: 'normal',
                stdin: '42\n',
                expectedStdout: '42\n',
              },
              {
                label: '混入字母的非法文本',
                kind: 'tricky',
                stdin: '12x\n',
                expectedStdout: 'invalid\n',
              },
              {
                label: '合法负整数',
                kind: 'edge',
                stdin: '-7\n',
                expectedStdout: '-7\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        try {
            System.out.println(Integer.parseInt(text));
        } catch (NumberFormatException e) {
            System.out.println("invalid");
        }
    }
}`,
            answerWhy:
              '`try` 中正常解析输出；一旦遇到 `"12x"` 抛出 `NumberFormatException`，控制流立刻跳进 `catch` 输出友好的 `"invalid"`，程序平稳结束。',
          },
        },
        {
          id: 'c6l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**三大家族边界分明**：`Error` 是 JVM 级灾难不捕获；`RuntimeException`（非受检）多为逻辑/参数问题不强制捕获；其余 `Exception`（受检）代表外部环境风险，编译期强制 `catch` 或 `throws`。',
              },
              {
                kind: 'general',
                text: '**谁能恢复谁处理**：底层方法不知道怎么善后就诚实 `throws`，交由能做决策的上层（或 Web 全局异常处理器）统一转换成用户提示。',
              },
              {
                kind: 'general',
                text: '**严禁空 catch 吞异常**：`catch (Exception e) {}` 什么都不干等于拔掉火灾报警器，出了事连一行日志线索都留不下。',
              },
              {
                kind: 'scenario',
                text: '端口字符串解析演示了当场捕获并回退默认值；`Thread.sleep` 演示了受检异常通过 `throws` 向上交接。',
              },
            ],
          },
        },
        {
          id: 'c6l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'try {\n    saveOrder();\n} catch (Exception e) {\n    // 空空如也，假装无事发生\n}',
                why: '订单其实没存进去，但异常被悄悄吞了，前端还收到“下单成功”，这是线上最可怕的静默丢数据事故！',
                right: '不能恢复就别乱 catch，或者记录完整异常日志 `log.error("...", e)` 后重新往上抛。',
              },
              {
                wrong: 'public void load() {\n    Files.readAllLines(Paths.get("config.txt")); // 编译报错！\n}',
                why: 'JDK 1.8 的 `Files.readAllLines` 声明了受检异常 `IOException`，既没 `try-catch` 也没在 `load()` 后面写 `throws IOException`。',
                right: 'public void load() throws IOException { ... }',
              },
              {
                wrong: 'try { ... } catch (Exception e) { ... } catch (IOException e) { ... }',
                why: '父类 `Exception` 站在前面把所有异常全截胡了，后面的子类 `IOException` 永远轮不到执行，`javac` 会直接报“已捕获异常”编译错误！',
                right: '多重 `catch` 必须遵守**先小（子类）后大（父类）**：先抓 `IOException`，最后再用 `Exception` 兜底。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c6l2',
      chapter: 6,
      title: 'try-catch-finally 与 finally 的 return',
      summary: 'finally 就像离开房间前必须关灯的门卫——哪怕你在 try 里写了 return，也得先经过它；但千万别让门卫自己在 finally 里 return！',
      steps: [
        {
          id: 'c6l2-s1',
          type: 'goal',
          content: {
            text: '摸透 `try → catch → finally` 在正常、报错、提前 `return` 各种分支下的确切走向，会用 JDK 1.7+ 的多异常合并捕获 `|`，并避开 `finally` 篡改返回值的暗坑。',
            checklist: [
              '准确说出 try 中 return 与 finally 谁先执行',
              '掌握 catch (IOException | SQLException e) 合并写法',
              '牢记绝不在 finally 里写 return 或抛新异常',
            ],
          },
        },
        {
          id: 'c6l2-s2',
          type: 'concept',
          content: {
            title: '绕不过去的收尾关卡：finally',
            paragraphs: [
              '如果你写过 Go 的 `defer` 或 Python 的 `try...finally`，对 **`finally`** 一定很亲切：不管 `try` 里面是顺顺利利跑完、半路抛异常进了 `catch`、抛了个没抓住的异常往外飞，甚至你在 `try` 或 `catch` 半截直接写了 **`return`**——**在真正迈出这扇大门之前，JVM 都会先把你拦下来把 `finally` 块跑完**！（唯一例外是直接拔电源式调用了 `System.exit(0)` 把整个 JVM 进程干掉了。）',
              '当两三种不同异常的善后动作一模一样时，不用把一模一样的 `catch` 代码抄三遍，JDK 1.8 支持用一根竖线 **`|`** 并排写在一起：`catch (IllegalArgumentException | ArithmeticException e)`，干净利落。',
              '**最经典的坑**：如果在 `try` 里写了 `return 1;`，JVM 会先把返回值 `1` 暂存在口袋里，转头去跑 `finally`；如果你只做解锁、打日志，`finally` 跑完后还是老老实实返回 `1`。但如果你手痒在 **`finally` 里面也写了一句 `return 2;`**，它就会强行把刚才暂存的 `1`（甚至把 `try` 里还没抛出去的异常！）**彻底覆盖吞掉**！所以铁律只有一条：**`finally` 只做清理收尾，绝不写 `return`**。',
            ],
            table: {
              headers: ['发生了什么情况', '进不进 catch', '跑不跑 finally', '最终结果'],
              rows: [
                ['`try` 平稳跑到底', '不进', '**跑**', '正常往下走'],
                ['`try` 抛了异常且被 `catch` 接住', '进对应 `catch`', '**跑**', '先 `catch` 再 `finally`，异常已化解'],
                ['`try` 抛了异常但没有任何 `catch` 匹配', '不进', '**照样先跑！**', '`finally` 清理完后，异常继续往上层飞'],
                ['`try` 中途执行 `return x;`', '不进', '**照样先跑！**', '先算好 `x` 暂存 → 跑完 `finally` → 返回 `x`'],
                ['`finally` 里面居然写了 `return y;`（反例！）', '视前面而定', '**跑**', '强行返回 `y`，连未处理的异常都会被无声吞没！'],
              ],
            },
            note: '顺带注意一个小细节：如果 `int x = 1; try { return x; } finally { x = 99; }`（`finally` 只改了基本类型局部变量 `x`，没写 `return`），返回的依然是暂存好的 **`1`**！因为 `return x;` 那一刻就已经把值 `1` 复印进返回槽位了。',
          },
        },
        {
          id: 'c6l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：无论除零报错还是正常算完，finally 必定收尾',
                code: `public class DivCleanupDemo {
    static void compute(int a, int b) {
        try {
            System.out.println("结果=" + (a / b));
        } catch (ArithmeticException e) {
            System.out.println("捕获错误：除数不能为 0");
        } finally {
            System.out.println("收尾：释放计算槽位");
        }
    }

    public static void main(String[] args) {
        compute(10, 2);
        compute(10, 0);
    }
}`,
                output: '结果=5\n收尾：释放计算槽位\n捕获错误：除数不能为 0\n收尾：释放计算槽位',
                lineNotes: {
                  4: '第一次 `10 / 2` 顺利打印 `结果=5`，跳过 `catch` 直接进 `finally`；第二次 `10 / 0` 在这行抛 `ArithmeticException`。',
                  6: '第二次调用进入 `catch` 打印错误提示。',
                  8: '不管走的是成功路还是报错路，`finally` 一次不落地执行了收尾。',
                },
                takeaway: '**典型用途**：像 `ReentrantLock.unlock()` 解锁、计时器停表、恢复线程上下文这类“天塌下来也得做完”的动作，全放进 `finally`。',
              },
              {
                name: '场景 2：反面警示——finally 里写 return 会把真异常活活吞掉',
                code: `public class FinallySwallowBug {
    static int dangerous() {
        try {
            int crash = 1 / 0;
            return crash;
        } finally {
            return 200;
        }
    }

    public static void main(String[] args) {
        System.out.println("返回值竟然是：" + dangerous());
    }
}`,
                output: '返回值竟然是：200',
                lineNotes: {
                  4: '这里明明发生了严重的 `1 / 0` 除零异常，而且根本没有写 `catch`！按理说程序应该报错中断。',
                  7: '**罪魁祸首**：`finally` 里的 `return 200;` 直接强行正常返回了 `200`，刚才的 `ArithmeticException` 凭空人间蒸发了！',
                },
                takeaway: '**代码审查红线**：任何在 `finally` 块里出现的 `return` 语句都是定时炸弹，看到一个删一个。',
              },
            ],
          },
        },
        {
          id: 'c6l2-s4',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '看代码猜输出：`static int f() { int x = 10; try { return x; } finally { x = 20; } }`，调用 `f()` 返回的整数是多少？',
            answers: ['10'],
            placeholder: '填写返回的整数',
            explanation: '执行 `try` 里的 `return x;` 时，JVM 已经把当时 `x` 的值 `10` 存进返回临时槽了；随后 `finally` 把局部变量 `x` 改成 `20`（且 `finally` 里没写 `return`），最后交出去的还是早就备好的 **`10`**！',
          },
        },
        {
          id: 'c6l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '当 `try` 块执行到一半抛出异常，且恰好被后面的 `catch` 块匹配捕获时，请排出各段代码的实际执行顺序：',
            lines: [
              'try 块中抛异常那一行之前的代码',
              '匹配的 catch 块中的处理代码',
              'finally 块中的收尾代码',
              'try-catch-finally 结构结束后的后续语句',
            ],
            explanation: '注意：`try` 块里抛异常那一行**后面**的代码绝对不会再执行，会直接跳进匹配的 `catch`，接着跑 `finally`，由于异常已被妥善消化，整个结构后面的语句可以继续正常往下走。',
          },
        },
        {
          id: 'c6l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c6l2-divide',
            task: '读入两个整数 `a` 和 `b`，用 `try-catch` 计算并输出整除结果 `a / b`；当除数为 `0` 触发异常时，输出 `error`。',
            io: `输入：两个整数（被除数 a、除数 b）
输出：整除结果或 error
样例：输入 6 3 → 输出 2；输入 1 0 → 输出 error
约束：使用 try-catch 捕获 ArithmeticException。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        // 使用 try-catch 执行整除并处理除零异常
    }
}`,
            hints: [
              '概念回顾：Java 整数除以 `0` 会抛出 `ArithmeticException`。',
              '解题方向：在 `try` 里打印 `a / b`，在 `catch (ArithmeticException e)` 里打印 `"error"`。',
              '关键语法：`catch (ArithmeticException e)`。',
            ],
            tests: [
              {
                label: '正常整除',
                kind: 'normal',
                stdin: '6 3\n',
                expectedStdout: '2\n',
              },
              {
                label: '除数为 0',
                kind: 'tricky',
                stdin: '1 0\n',
                expectedStdout: 'error\n',
              },
              {
                label: '负数被除数',
                kind: 'edge',
                stdin: '-6 3\n',
                expectedStdout: '-2\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        try {
            System.out.println(a / b);
        } catch (ArithmeticException e) {
            System.out.println("error");
        }
    }
}`,
            answerWhy:
              '`a / b` 正常时直接输出结果；当 `b == 0` 触发 `ArithmeticException` 时进入 `catch` 输出 `"error"`。（注：真实业务里像 `b == 0` 这种低成本前置检查直接写 `if (b == 0)` 更好，本题主要帮你熟悉 `try-catch` 执行流。）',
          },
        },
        {
          id: 'c6l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**finally 必达定律**：只要进了 `try` 的门（且 JVM 没被 `System.exit` 强杀），无论正常结束、抛异常还是提前 `return`，`finally` 都会在出门前执行。',
              },
              {
                kind: 'general',
                text: '**finally 禁写 return / throw**：一旦在 `finally` 里返回或抛新错，原本的返回值和未捕获的根因异常都会被无情覆盖。',
              },
              {
                kind: 'general',
                text: '**同类善后用竖线合并**：JDK 1.7+ 的 `catch (ExA | ExB e)` 能消除重复的异常处理块（注意此时变量 `e` 默认是 `final` 的）。',
              },
              {
                kind: 'scenario',
                text: '`DivCleanupDemo` 展示了正常与异常双路径共享同一套清理动作；`FinallySwallowBug` 揭示了 `finally return` 吞没除零异常的危害。',
              },
            ],
          },
        },
        {
          id: 'c6l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'try {\n    return doWork();\n} finally {\n    return fallbackValue;\n}',
                why: '不仅正常算出来的 `doWork()` 结果永远交不出去，连 `doWork()` 抛出的任何异常都被静默吃掉了。',
                right: '把 `return` 只留在 `try` 或 `catch` 中，`finally` 纯粹做资源释放与状态复位。',
              },
              {
                wrong: 'InputStream in = null;\ntry {\n    in = new FileInputStream("a.txt");\n} finally {\n    in.close(); // 如果上面打开文件就失败了，in 还是 null，这里又炸 NPE！\n}',
                why: '老式手写 `finally` 关流既得判空又得再套一层 `try-catch`，极易写漏并覆盖主异常。',
                right: '下一节马上学：凡是连接、文件流，一律改用 JDK 1.7+ 的 `try (InputStream in = ...) { ... }` 自动关闭！',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c6l3',
      chapter: 6,
      title: 'try-with-resources 与自定义异常',
      summary: '打开文件或数据库连接写在 try(...) 圆括号里用完自动关；业务报错自定义语义清晰的异常类，后续接 Spring 全局异常拦截超顺手。',
      steps: [
        {
          id: 'c6l3-s1',
          type: 'goal',
          content: {
            text: '告别老式冗长的 `finally close()`，熟练使用 `try-with-resources` 自动安全关流，并学会定义语义清晰的业务自定义异常。',
            checklist: [
              '掌握 try (Resource r = ...) 的写法与“先开后关”的倒序关闭规律',
              '知道凡是实现了 AutoCloseable 接口的类都能塞进 try 圆括号',
              '知道自定义异常选 extends Exception 还是 extends RuntimeException',
            ],
          },
        },
        {
          id: 'c6l3-s2',
          type: 'concept',
          content: {
            title: '自动关门神器与说人话的业务异常',
            paragraphs: [
              '以前在 Java 6 写一次读文件，为了在 `finally` 里安全调 `.close()`，外层套里层要写十多行样板代码；更糟的是，如果读文件抛了异常 A，关文件又抛了异常 B，后面的 B 会把真正的祸首 A 顶掉。从 JDK 1.7 到我们用的 **JDK 1.8**，官方给出了终极解法——**`try-with-resources`**：只要某个类实现了 **`AutoCloseable`** 接口（所有 IO 流、数据库连接 `Connection`、Spring 容器 `ConfigurableApplicationContext` 全都实现了它！），直接把它声明在 **`try (资源声明)`** 的圆括号里，离开大括号时编译器**自动按声明的相反顺序帮你安全调 `close()`**，而且就算 `close()` 报错也会妥善折叠成附带异常（Suppressed），绝不弄丢主异常！',
              '再说**自定义异常**：为什么 JDK 有了那么多异常，项目里还要自己写 `InsufficientBalanceException` 或 `BizException`？因为如果库存不足、密码输错都乱抛 `RuntimeException("出错了")`，上层根本分不清是“该提示用户的正常业务拦截”还是“代码写崩了的系统故障”。',
              '写自定义异常只需继承一个父类、把 `message`（和可选的原始原因 `Throwable cause`）用 `super(...)` 传上去就行：① 如果你希望**强制调用方必须在编译期写代码处理**，就 `extends Exception`（受检）；② 在现代 **Spring / Spring Boot Web 开发**里，几乎清一色选择 **`extends RuntimeException`（非受检）**——业务层随时干脆地 `throw new BizException("库存不足")`，既不用把每层接口签名污染得全是 `throws`，又能让事务自动回滚、让顶层 `@RestControllerAdvice` 统一接住转成友好 JSON！',
            ],
            table: {
              headers: ['选择', '怎么写', '典型适用场景'],
              rows: [
                ['`try (Res a = ...; Res b = ...)`', '资源放 `try` 后的圆括号，分号隔开', '所有文件流、网络 Socket、JDBC 连接/Statement、Spring 上下文（先开 `a` 后开 `b`，关闭时**先关 `b` 后关 `a`**）'],
                ['自定义受检异常', '`class MyEx extends Exception`', '底层 SDK / 基础库，必须逼着调用方当场写恢复逻辑时'],
                ['自定义非受检业务异常', '`class BizEx extends RuntimeException`', 'Spring Boot 业务开发主力：校验不通过、余额/库存不足，配合全局异常处理器统一响应'],
                ['异常链包装', '`throw new BizEx("订单导出失败", ioEx)`', '跨层转换异常时务必把原始 `ioEx` 作为第二个参数 `cause` 传进去，保住根因堆栈！'],
              ],
            },
            note: '实战铁律：包装重抛异常时，千万别写成 `throw new BizException(e.getMessage());` 把 `e` 本身丢了——那样日志里只剩一句孤零零的报错文字，原本在哪一行崩的堆栈全没了！一定要调双参构造器 `super(message, cause)`。',
          },
        },
        {
          id: 'c6l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：try-with-resources 自动倒序关闭多个资源',
                code: `public class AutoCloseOrderDemo {
    static class BoxResource implements AutoCloseable {
        private final String name;

        BoxResource(String name) {
            this.name = name;
            System.out.println("打开 " + name);
        }

        @Override
        public void close() {
            System.out.println("自动关闭 " + name);
        }
    }

    public static void main(String[] args) {
        try (BoxResource outer = new BoxResource("外层连接");
             BoxResource inner = new BoxResource("内层游标")) {
            System.out.println("正在读取数据...");
        }
    }
}`,
                output: '打开 外层连接\n打开 内层游标\n正在读取数据...\n自动关闭 内层游标\n自动关闭 外层连接',
                lineNotes: {
                  2: '任何类只要实现 `AutoCloseable` 的 `close()` 方法，就能享受 `try(...)` 自动关闭待遇。',
                  17: '圆括号里依次打开“外层连接”和“内层游标”（多个资源用分号隔开）。',
                  20: '一走出 `try` 大括号，不需要写半行 `finally`，JVM 自动按**后开先关（栈顺序）**先关内层游标、再关外层连接！',
                },
                takeaway: '**为什么倒序关闭很贴心？** 因为内层资源往往依赖外层资源（比如 `BufferedReader` 包着 `FileReader`，JDBC `ResultSet` 依赖 `Connection`），先关里层再关外层才不会报错！',
              },
              {
                name: '场景 2：自定义业务异常守住取款边界',
                code: `class InsufficientBalanceException extends Exception {
    private final long shortfallCents;

    InsufficientBalanceException(String message, long shortfallCents) {
        super(message);
        this.shortfallCents = shortfallCents;
    }

    long getShortfallCents() {
        return shortfallCents;
    }
}

class Account {
    private long balanceCents;

    Account(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    void withdraw(long cents) throws InsufficientBalanceException {
        if (cents > balanceCents) {
            throw new InsufficientBalanceException("余额不足", cents - balanceCents);
        }
        balanceCents -= cents;
    }
}

public class CustomExceptionDemo {
    public static void main(String[] args) {
        Account account = new Account(1000);
        try {
            account.withdraw(1500);
        } catch (InsufficientBalanceException e) {
            System.out.println(e.getMessage() + "，还差 " + e.getShortfallCents() + " 分");
        }
    }
}`,
                output: '余额不足，还差 500 分',
                lineNotes: {
                  1: '自定义异常也是一个普通类，除了传 `super(message)`，还可以挂上结构化业务字段（比如差额 `shortfallCents` 或错误码 `errorCode`）！',
                  23: '条件不满足时 `throw new ...` 中断扣款流程，下面的 `balanceCents -= cents` 绝不会误执行。',
                  35: '调用方捕获后既能拿 `e.getMessage()`，也能读出精确差额给用户友好提示。',
                },
                takeaway: '**自定义异常的真正价值**：不只是换个类名，还可以携带错误码（`code`）和上下文数据，方便上层精准分流处理。',
              },
            ],
          },
        },
        {
          id: 'c6l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '一个自定义类想要放进 `try (MyConn c = new MyConn())` 圆括号里享受自动关闭，它必须实现哪个接口？',
            options: [
              '`Serializable`',
              '`Cloneable`',
              '`AutoCloseable`（或其子接口 `Closeable`）',
              '`Runnable`',
            ],
            answerIndex: 2,
            explanation: '`try-with-resources` 只认 `java.lang.AutoCloseable` 接口（传统 IO 包里的 `java.io.Closeable` 也是 `AutoCloseable` 的子接口，同样支持）。',
          },
        },
        {
          id: 'c6l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '在 `try (Res a = open("A"); Res b = open("B"))` 中，`try` 块执行完毕自动关闭时，**最先**被调用 `close()` 的是哪个变量（填 `a` 或 `b`）？',
            answers: ['b'],
            placeholder: '填 a 或 b',
            explanation: '后声明的资源往往包装或依赖先声明的资源，所以 `try-with-resources` 严格按**声明相反顺序**关闭：先关 `b`，再关 `a`。',
          },
        },
        {
          id: 'c6l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c6l3-age',
            task: '补全 `checkAge(int age)`：当 `age < 0` 或 `age > 120` 时，抛出受检自定义异常 `InvalidAgeException` 并携带消息 `"invalid age"`。',
            io: `输入：一个整数年龄
输出：ok 或 invalid age
样例：输入 20 → 输出 ok；输入 -1 → 输出 invalid age
约束：自定义异常继承 Exception，非法时抛出消息为 "invalid age" 的异常。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static class InvalidAgeException extends Exception {
        InvalidAgeException(String message) {
            super(message);
        }
    }

    static void checkAge(int age) throws InvalidAgeException {
        // 当 age < 0 或 age > 120 时抛出 InvalidAgeException("invalid age")
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int age = scanner.nextInt();
        try {
            checkAge(age);
            System.out.println("ok");
        } catch (InvalidAgeException e) {
            System.out.println(e.getMessage());
        }
    }
}`,
            hints: [
              '概念回顾：抛出一个异常实例要同时用到 `throw` 和 `new` 两个关键字！',
              '解题方向：写 `if (age < 0 || age > 120) { throw new InvalidAgeException("invalid age"); }`。',
              '关键区分：方法头声明用带 s 的 `throws`，方法体里实际抛出动作是不带 s 的 `throw`。',
            ],
            tests: [
              {
                label: '合法年龄',
                kind: 'normal',
                stdin: '20\n',
                expectedStdout: 'ok\n',
              },
              {
                label: '负数年龄',
                kind: 'tricky',
                stdin: '-1\n',
                expectedStdout: 'invalid age\n',
              },
              {
                label: '超过上限 121',
                kind: 'edge',
                stdin: '121\n',
                expectedStdout: 'invalid age\n',
              },
              {
                label: '上边界 120',
                kind: 'edge',
                stdin: '120\n',
                expectedStdout: 'ok\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static class InvalidAgeException extends Exception {
        InvalidAgeException(String message) {
            super(message);
        }
    }

    static void checkAge(int age) throws InvalidAgeException {
        if (age < 0 || age > 120) {
            throw new InvalidAgeException("invalid age");
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int age = scanner.nextInt();
        try {
            checkAge(age);
            System.out.println("ok");
        } catch (InvalidAgeException e) {
            System.out.println(e.getMessage());
        }
    }
}`,
            answerWhy:
              '`checkAge` 专注守住业务校验规则并通过 `throw new InvalidAgeException(...)` 报错；外层 `main` 捕获后通过 `e.getMessage()` 取出提示输出，校验逻辑与界面输出干净解耦。',
          },
        },
        {
          id: 'c6l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**凡资源必进 try(...)**：文件流、缓冲读写器、数据库连接、Spring 上下文等 `AutoCloseable` 对象一律用 `try-with-resources`，自动逆序关闭且不丢主异常。',
              },
              {
                kind: 'general',
                text: '**分清 throw 与 throws**：方法体里真扔异常写 `throw new XxxException(...)`；方法签名上贴免责告示写 `throws XxxException`。',
              },
              {
                kind: 'general',
                text: '**跨层转译保住 cause**：捕获底层异常包装成业务异常重抛时，务必传双参 `new BizException("说明", e)` 保留原始报错堆栈。',
              },
              {
                kind: 'scenario',
                text: '`BoxResource` 直观打印出了先开后关的栈式生命周期；取款与年龄校验展示了自定义异常如何携带业务信息跨方法传递。',
              },
            ],
          },
        },
        {
          id: 'c6l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'BufferedReader br = new BufferedReader(new FileReader("a.txt"));\nString line = br.readLine();\n// 读完忘了关，或者中间报错跳走了没关成',
                why: '长期运行的服务里每次泄漏一个文件句柄，积累几千次就会把操作系统句柄耗尽报 `Too many open files` 全站瘫痪！',
                right: 'try (BufferedReader br = new BufferedReader(new FileReader("a.txt"))) {\n    String line = br.readLine();\n}',
              },
              {
                wrong: 'catch (SQLException e) {\n    throw new ServiceException("查询失败：" + e.getMessage()); // 丢掉了 e！\n}',
                why: '只拼了文字没传 `e` 作为 `cause`，查日志时完全看不出是哪张表、哪一行 SQL 报的错。',
                right: 'throw new ServiceException("查询失败", e); // 调用 super(message, cause)',
              },
              {
                wrong: '用抛异常代替普通的 if-else 流程（比如查不到用户每次都靠抛异常走分支）',
                why: 'Java `new Exception()` 时收集整个调用栈快照的开销比普通 `return null` / `Optional` 高上百倍！异常只用于“异常情况”，别拿来当常规跳转。',
                right: '常规“未找到”优先返回 `null` 或 Java 8 的 `Optional<User>`；真正的违规或失败再抛异常。',
              },
            ],
          },
        },
      ],
    },
  ],
}

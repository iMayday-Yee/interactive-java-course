import type { Chapter } from '../../types/content'

export const chapter01: Chapter = {
  id: 'chapter-1',
  number: 1,
  title: '基础语法速通',
  subtitle: '你已经有 Go / Python / C 底子，这一章跳过废话，专攻 Java 的类型规矩、JDK 1.8 分支语法与值传递真相。',
  lessons: [
    {
      id: 'c1l1',
      chapter: 1,
      title: '基本类型与变量',
      summary: '8 种基本类型位宽在任何平台上都焊死不变；注意整数字面量默认是 int、Java 的 byte 是有符号数。',
      steps: [
        {
          id: 'c1l1-s1',
          type: 'goal',
          content: {
            text: '摸清 Java 8 种基本类型的固定位宽与脾气，把你在 Go / Python 里的类型直觉准确映射过来，避开整数静默溢出的暗坑。',
            checklist: [
              '记住 Java 的 `int` 在任何机器上永远是 32 位（上限约 21.47 亿）',
              '别把 Go 的无符号 `byte`（0~255）套到 Java 的有符号 `byte`（-128~127）上',
              '搞懂为什么大整数必须加 `L`、单精度小数必须加 `f`',
            ],
          },
        },
        {
          id: 'c1l1-s2',
          type: 'concept',
          content: {
            title: '8 种基本类型：位宽焊死，跨平台不走样',
            paragraphs: [
              '写 Python 时整数会自动无限变长，永远不会溢出；写 Go 时 `int` 在 32 位和 64 位机器上宽度不一样。Java 的脾气非常干脆：**8 种基本类型（Primitive Types）直接存数值、不是对象，且它们的字节位宽在语言规范里彻底焊死，不管跑在什么 CPU 上都一模一样**。',
              '四个整数：`byte`（8 位）、`short`（16 位）、`int`（32 位，约 ±21.47 亿）、`long`（64 位）；两个浮点：`float`（32 位）、`double`（64 位）；一个字符 `char`（16 位 UTF-16 码元，单引号 `\'A\'`）；一个布尔 `boolean`（只有 `true` / `false`）。',
              '两个高频字面量规矩：代码里直接写出来的整数（比如 `3000000000`）编译器默认先按 `int` 解析——超过 21.47 亿必须加后缀 **`L`**（推荐大写 `L`，小写 `l` 太像数字 `1`）声明它是 `long`；直接写出来的小数（如 `1.5`）默认是 `double`，想存进 `float` 必须加后缀 **`f`**。',
              '给变量加上 `final`（比如 `final int MAX_RETRY = 3;`），就代表它只能被赋值一次，之后谁敢再改编译器就翻脸。',
            ],
            table: {
              headers: ['基本类型', '固定位宽', '取值范围 / 说明', '典型写法'],
              rows: [
                ['`byte`', '8 位', '-128 ~ 127（注意是有符号！）', '`byte b = 100;`'],
                ['`short`', '16 位', '-32768 ~ 32767', '`short s = 30000;`'],
                ['`int`', '32 位', '-2^31 ~ 2^31-1（约 ±21.47 亿）', '`int n = 42;`'],
                ['`long`', '64 位', '-2^63 ~ 2^63-1（超大整数 / 时间戳 / 金额分）', '`long x = 3000000000L;`'],
                ['`float`', '32 位', 'IEEE 754 单精度浮点', '`float f = 1.5f;`'],
                ['`double`', '64 位', 'IEEE 754 双精度浮点（小数默认选它）', '`double d = 1.5;`'],
                ['`char`', '16 位', '0 ~ 65535，单个 UTF-16 码元', "`char c = 'A';`"],
                ['`boolean`', 'JVM 实现相关', '仅 `true` 或 `false`，不能和 0/1 混用', '`boolean ok = true;`'],
              ],
            },
            note: '小心溢出不报警：Java 整数加减乘超出了类型上限时**不会抛异常**，而是像汽车里程表转满一圈那样静默回绕成负数（比如 `Integer.MAX_VALUE + 1` 直接变成 `-2147483648`）！',
          },
        },
        {
          id: 'c1l1-s3',
          type: 'concept',
          content: {
            title: '从 Go / Python 切过来的对照表',
            paragraphs: [
              '如果你常写 Go，请重点标红两条差异：第一，Go 的 `int` 在 64 位服务器上能存下几百亿，而 Java 的 `int` 永远只有 32 位，存毫秒时间戳、数据库自增雪花 ID、较大金额（分）一律得用 `long`；第二，Go 的 `byte` 是 `uint8`（0~255），而 **Java 没有无符号基本整数类型，`byte` 是 -128~127**！',
              '另外，Go 的 `rune` 是完整的 32 位 Unicode 码点，而 Java 的 `char` 只有 16 位——装普通汉字够用，但遇到 Emoji（如 `😀`）一个 `char` 装不下，得拆成两个 `char`（代理对）。',
            ],
            table: {
              headers: ['Go 类型', 'Java 对应类型', '最容易踩坑的差异'],
              rows: [
                ['`int32`', '`int`', '完全对应，都是 32 位有符号整数'],
                ['`int64` / 64 位机上的 `int`', '`long`', 'Java 的 `int` 不会随 64 位系统变宽，大数必须用 `long`'],
                ['`byte`（即 `uint8`）', '`byte`（有符号）', 'Java `byte` 超过 127 会变负数，处理二进制字节流时要留心'],
                ['`rune`（32 位码点）', '`char`（16 位码元）', 'Emoji 等增补字符在 Java 里占 2 个 `char`'],
                ['`bool`', '`boolean`', '完全对应，只认 `true` / `false`'],
                ['`string`（值类型）', '`String`（对象引用类型）', '注意首字母大写！`String` 不是基本类型，是类'],
              ],
            },
          },
        },
        {
          id: 'c1l1-s4',
          type: 'example',
          content: {
            intro: '一个例子看混合运算里的浮点提升，另一个例子看涉及钱和数量时怎么防 `int` 溢出。',
            scenarios: [
              {
                name: '场景 1：摄氏度转华氏度（浮点提升 vs 整数截断）',
                code: `public class Temperature {
    public static void main(String[] args) {
        int celsius = 37;
        double fahrenheit = celsius * 9.0 / 5 + 32;
        System.out.println(celsius + "C = " + fahrenheit + "F");
    }
}`,
                output: '37C = 98.6F',
                lineNotes: {
                  3: 'Java 变量声明必须先写明确类型；整数字面量 `37` 默认是 `int`。',
                  4: '关键在 `9.0`：只要算式里混进了一个 `double`，旁边的 `celsius` 和 `5` 都会自动跟着升格成 `double`，算出精确的 `98.6`；要是全写成整数 `celsius * 9 / 5`，小数部分会被当场砍掉！',
                  5: '用 `+` 把数值和单位字符串拼成一行可读文本。',
                },
                takeaway:
                  '**算式类型跟着宽的走**：两个整数相除永远只留整数部分；想保住小数，算式开头就得让至少一个操作数是 `double`（如写 `9.0`）。',
              },
              {
                name: '场景 2：用“分”记账时提前上 long',
                code: `public class Money {
    public static void main(String[] args) {
        long priceCents = 1999L;
        int quantity = 3;
        long total = priceCents * quantity;
        System.out.println("总价: " + total + " 分");
    }
}`,
                output: '总价: 5997 分',
                lineNotes: {
                  3: '二进制浮点存 `19.99` 元会有精度尾巴，工程里常把金额换算成“分”用 `long` 存；末尾加 `L` 明确它是 `long` 字面量。',
                  4: '购买件数用 32 位 `int`。',
                  5: '`long * int` 时，`quantity` 会先自动提升成 `long` 再相乘——就算买几百万件总价破了 21 亿分，也不会在半路按 `int` 溢出！',
                },
                takeaway:
                  '**防溢出要趁早**：只要业务量级（时间戳、累计金额、大批量乘积）有可能摸到 21 亿边缘，源头变量直接定义为 `long`，别等两个 `int` 乘爆了再拿 `long` 去接尸体。',
              },
            ],
          },
        },
        {
          id: 'c1l1-s5',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '下面四句变量声明里，哪一句在 JDK 1.8 下能顺利通过 `javac` 编译？',
            options: [
              '`long n = 3000000000;`',
              '`long n = 3000000000L;`',
              '`int n = 3000000000L;`',
              '`float f = 1.5;`',
            ],
            answerIndex: 1,
            explanation:
              'A 没加 `L`，编译器先按 `int` 解析 30 亿直接报“整数过大”；C 把 64 位 `long` 硬塞给 32 位 `int` 会报精度丢失；D 里 `1.5` 默认是 `double`，赋给 `float` 必须写 `1.5f`。只有 B 完全合法。',
          },
        },
        {
          id: 'c1l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在 64 位 Linux 服务器上运行 Java 程序时，`int` 类型会自动变成 64 位，因此可以直接存下 30 亿。',
            answer: false,
            explanation:
              '这是典型的 Go 思维惯性！Go 的 `int` 会随 64 位平台变成 64 位，但 Java 的 `int` 在任何平台上永远固定为 32 位（最大值 `2147483647`），超过就必须用 `long`。',
          },
        },
        {
          id: 'c1l1-s6',
          type: 'coding',
          content: {
            exerciseId: 'c1l1-sum',
            task: '读入两个在 `int` 范围内的整数，输出它们的和。注意两数相加的结果可能冲破 `int` 上下限，请确保不会溢出。',
            io: `输入：两个整数，以空格或换行分隔
输出：它们的精确和
样例：输入 "2000000000 2000000000" → 输出 4000000000
约束：单个输入在 int 范围内，但两数之和可能超过 int。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // 读取两个数并用 long 安全求和
    }
}`,
            hints: [
              '如果先读成 `int a, b;`，直接算 `a + b` 会先按 32 位 `int` 溢出成负数，再赋给 `long` 也救不回来了！',
              '最省心的做法：直接用 `scanner.nextLong()` 把两个输入一开始就读进 `long` 变量里。',
              '或者读成 `int` 后，相加前先强转其中一个：`(long) a + b`。',
            ],
            tests: [
              {
                label: '普通相加',
                kind: 'normal',
                stdin: '3 5\n',
                expectedStdout: '8\n',
              },
              {
                label: '冲破 int 上限',
                kind: 'edge',
                stdin: '2000000000 2000000000\n',
                expectedStdout: '4000000000\n',
              },
              {
                label: '跌破 int 下限',
                kind: 'tricky',
                stdin: '-2147483648 -1\n',
                expectedStdout: '-2147483649\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        long a = scanner.nextLong();
        long b = scanner.nextLong();
        System.out.println(a + b);
    }
}`,
            answerWhy:
              '直接用 `nextLong()` 把操作数装进 64 位的 `long`，加法全程在 64 位宽度下完成，不管是两个 20 亿相加还是 `Integer.MIN_VALUE - 1` 都能稳稳接住。',
          },
        },
        {
          id: 'c1l1-s7',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**位宽铁打不动**：`int` 永远 32 位（±21 亿），`long` 永远 64 位，`byte` 永远有符号（-128~127），换什么操作系统都不变。',
              },
              {
                kind: 'general',
                text: '**字面量默认身份**：不带后缀的整数默认是 `int`（超范围必加 `L`），不带后缀的小数默认是 `double`（赋给 `float` 必加 `f`）。',
              },
              {
                kind: 'general',
                text: '**先算右边再看左边**：`long sum = a + b;` 如果 `a` 和 `b` 都是 `int`，右边已经先溢出完了，左边用 `long` 接也没用。',
              },
              {
                kind: 'scenario',
                text: '**选型直觉**：普通循环下标和计数用 `int`；时间戳、分布式 ID、以“分”为单位的金额无脑上 `long`。',
              },
            ],
          },
        },
        {
          id: 'c1l1-s8',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'int a = 2000000000;\nint b = 2000000000;\nlong total = a + b;',
                why: '`a + b` 两个操作数都是 `int`，CPU 先按 32 位加法算出溢出的负数 `-294967296`，然后再把这个错的负数拓宽成 `long`！',
                right: 'long total = (long) a + b; // 先把其中一个转成 long，逼整个加法按 64 位算',
              },
              {
                wrong: 'float rate = 0.85;',
                why: '`0.85` 默认是 64 位 `double`，Java 不允许静默把高精度塞进低精度 `float`，编译直接报错。',
                right: 'double rate = 0.85; // 日常首选 double，真要用 float 就写 0.85f',
              },
              {
                wrong: 'long oneDayMillis = 24 * 60 * 60 * 1000 * 1000; // 微秒数',
                why: '五个没有 `L` 的 `int` 连乘，算到最后一步爆了 `int` 上限，存进去的是截断后的错值！',
                right: 'long oneDayMicros = 24L * 60 * 60 * 1000 * 1000; // 第一个数加 L，全程按 long 乘',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c1l2',
      chapter: 1,
      title: '运算符、类型转换与流程控制',
      summary: '小类型向大类型自动提升，反过来必须显式强转；掌握 JDK 1.8 标准 switch-case 的 break 防穿透与多分支合并。',
      steps: [
        {
          id: 'c1l2-s1',
          type: 'goal',
          content: {
            text: '搞定自动提升与强转的边界，熟练写出 JDK 1.8 标准的 `if/else`、`switch-case` 和循环，不再踩整数除法和 `case` 忘写 `break` 的坑。',
            checklist: [
              '分清自动类型提升（安全拓宽）和强制类型转换（可能丢小数或回绕）',
              '吃透 JDK 1.8 `switch-case` 的穿透机制：既能用 `break` 挡住误穿透，也会故意叠放 `case` 合并逻辑',
              '记住 JDK 1.8 `switch` 支持的类型清单（含 Java 7+ 的 `String`，严禁传 `long`）',
            ],
          },
        },
        {
          id: 'c1l2-s2',
          type: 'concept',
          content: {
            title: '运算符与类型转换：什么时候自动升，什么时候得强转？',
            paragraphs: [
              'Java 的算术（`+ - * / %`）、比较（`> < == !=`）、短路逻辑（`&& || !`）和 C / Go 基本一致。最常绊倒人的还是**整数除法**：`7 / 2` 两边都是 `int`，结果直接砍掉小数得 `3`；想得 `3.5`，必须在除之前让至少一边变成浮点（比如 `(double) 7 / 2` 或 `7 / 2.0`）。',
              '**自动类型提升（小杯倒进大杯）**：按 `byte → short → int → long → float → double`（以及 `char → int`）的方向，容量小的类型赋给容量大的变量，或者跟大类型一起运算，编译器自动帮你升级，无需额外语法。',
              '**强制类型转换（大杯硬倒进小杯）**：反过来把 `double` 塞进 `int`，或者把 `long` 塞进 `int`，编译器怕你不小心丢数据，要求你显式写 `(目标类型)` 签字画押——比如 `(int) 3.9` 会**直接砍掉小数（不是四舍五入！）**变成 `3`，`(byte) 130` 会因为装不下直接回绕成 `-126`。',
              '顺带提前埋个警钟：`==` 用在 8 种基本类型上是比数值大小；但用在 `String` 等对象类型上，比的是**两个变量是不是指着内存里同一个对象**！比字符串内容一律用 `.equals()`，第 2 章细拆。',
            ],
            table: {
              headers: ['表达式', '结果', '背后发生了什么'],
              rows: [
                ['`7 / 2`', '`3`', '两个 `int` 相除，小数部分直接抹零'],
                ['`(double) 7 / 2`', '`3.5`', '`7` 先强转成 `7.0`，带动 `/ 2` 变成浮点除法'],
                ['`(double) (7 / 2)`', '`3.0`', '括号里 `7 / 2` 已经先算出整数 `3` 了，再转 `double` 晚了！'],
                ['`(int) 3.9`', '`3`', '强转浮点的规矩是向零截断，不是四舍五入'],
                ['`(byte) 130`', '`-126`', '超出 `byte` 上限 127，高位被截断回绕（130 - 256）'],
                ['`"ok".equals(s)`', '`true / false`', '比较字符串文本内容的正确姿势（防 `s` 为 `null`）'],
              ],
            },
          },
        },
        {
          id: 'c1l2-s3',
          type: 'concept',
          content: {
            title: '流程控制与 JDK 1.8 标准 switch-case',
            paragraphs: [
              'Java 的 `if (条件)` 和 `while (条件)` 比 C / Python 严格得多：**括号里只认 `boolean` 类型**！C 语言里 `if (1)`、Python 里 `if count:` 或 `if name:` 在 Java 里统统编译报错，必须老老实实写成 `if (count != 0)`。循环除了经典三段式 `for`，遍历数组或集合最常用增强 `for`（`for (int x : scores)`，类似 Go 的 `for _, x := range scores`）。',
              '**重点留神 `switch-case` 的“穿透（Fall-through）”**：如果你写惯了 Go——**Go 的 `switch` 默认自带 `break`，而 Java 完全相反**！在 JDK 1.8 的 `switch` 里，`case` 只是贴在代码行上的“入口路标”：一旦匹配跳进某个 `case`，只要没遇到 `break;`（或 `return;`），执行流就会**无视后面所有 `case` 的条件，一路顺着往下滑到底**！',
              '**怎么利用穿透合并分支**：独立分支末尾千万记得写 `break;`；但当多个值要走同一套逻辑时（比如周六 `case 6:` 和周日 `case 7:` 都算周末，或者 `case 10:` 和 `case 9:` 都评为 `A`），把这几个 `case` 竖着叠在一起共用一段代码和一个 `break;`，既清爽又不重复。',
              '**JDK 1.8 `switch` 支持装什么类型**：支持 `byte`、`short`、`char`、`int` 及对应四个包装类、枚举 `enum`，以及从 Java 7 起支持的 **`String`**（底层靠 `hashCode()` + `equals()` 匹配，所以传入的 `String` 变量**绝不能是 `null`**，否则当场炸 `NullPointerException`）。**切记：`long`、`float`、`double`、`boolean` 一律不能放进 `switch`！**',
            ],
            table: {
              headers: ['控制结构', '适用场景', 'JDK 1.8 避坑要点'],
              rows: [
                ['`if / else if / else`', '区间判断（如 `score >= 90`）、复杂布尔组合', '条件表达式结果必须是 `boolean`'],
                ['`for (int i = 0; i < n; i++)`', '需要用到下标 `i` 或原地修改数组元素', '注意边界是 `< n` 而不是 `<= n`'],
                ['`for (int x : arr)`（增强 for）', '从头到尾只读遍历数组或集合', '拿不到下标；给循环变量 `x` 赋值改不了原数组'],
                ['`switch-case` 独立分支', '固定离散值（状态码、命令词 String、枚举）', '每个分支末尾别漏写 `break;`，否则往下穿透'],
                ['`switch-case` 多值合并', '多个离散值共用同一处理逻辑（如 `case 6: case 7:`）', '前面几个 `case` 留空叠放，在共用代码末尾统一 `break;`'],
              ],
            },
          },
        },
        {
          id: 'c1l2-s4',
          type: 'example',
          content: {
            intro: '一个例子把 JDK 1.8 `switch-case` 的多分支合并与 `break` 防穿透看透，另一个例子看增强 `for` 与强转顺序。',
            scenarios: [
              {
                name: '场景 1：工作日与周末排班（JDK 1.8 switch-case 合并与 break）',
                code: `public class DaySchedule {
    public static void main(String[] args) {
        int day = 6;
        String plan;
        switch (day) {
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
                plan = "工作日：专心写代码";
                break;
            case 6:
            case 7:
                plan = "周末：好好休息";
                break;
            default:
                plan = "无效的星期编号";
                break;
        }
        System.out.println(plan);
    }
}`,
                output: '周末：好好休息',
                lineNotes: {
                  3: '`day` 是 `int` 类型（JDK 1.8 `switch` 支持整型四兄弟、包装类、`enum` 和 `String`，但不支持 `long`）。',
                  6: '`case 1:` 到 `case 5:` 故意不写代码也不写 `break`，让星期一到星期五全部顺着滑到第 11 行共用同一套赋值。',
                  12: '工作日分支结束处**必须写 `break;` 踩刹车**！一旦漏掉，星期五也会一路穿透进 `case 6:` 被改写成“周末：好好休息”。',
                  13: '`day = 6` 从 `case 6:` 进场，穿过空的 `case 7:` 执行第 15 行，再由第 16 行 `break;` 干净跳出 `switch`。',
                  17: '`default:` 兜底所有不在 1~7 之间的非法输入；末尾顺手也加上 `break;` 是好习惯。',
                },
                takeaway:
                  '**switch 口诀**：想合并就把 `case` 叠罗汉，想收尾就用 `break` 踩死刹车；如果是区间判断（比如 80~89 分），别硬凑 `switch`，老实用 `if / else if` 最直观。',
              },
              {
                name: '场景 2：增强 for 求平均分（强转早一步 vs 晚一步）',
                code: `public class Average {
    public static void main(String[] args) {
        int[] scores = {80, 90, 75};
        int sum = 0;
        for (int score : scores) {
            sum += score;
        }
        double average = (double) sum / scores.length;
        System.out.println(average);
    }
}`,
                output: '81.66666666666667',
                lineNotes: {
                  3: '用花括号 `{80, 90, 75}` 直接造一个长度为 3 的 `int` 数组（总分 245，不能被 3 整除，正好检验小数）。',
                  5: '增强 `for` 循环：每轮自动把数组里的下一个分数赋给 `score`，省去手写下标 `i`。',
                  6: '累加得到 `sum = 245`。',
                  8: '`(double) sum` 优先级高于除法 `/`，先把 `245` 变成 `245.0`，再除以 `3` 才算得出精确小数；要是写成 `(double) (sum / scores.length)` 就只剩 `81.0` 了！',
                },
                takeaway:
                  '**强转要赶在除号前**：`(double) sum / n` 是先把被除数变浮点再真除；`(double) (sum / n)` 是整数除完丢光小数后才套个 `.0` 外壳。',
              },
            ],
          },
        },
        {
          id: 'c1l2-s5',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在 Java 中，像 C 语言那样写 `int count = 3; if (count) { ... }` 是合法的条件判断。',
            answer: false,
            explanation: 'Java 彻底废除了“非零即真”的隐式转换，`if` 括号里只能放结果为 `boolean` 的表达式（必须明确写成 `if (count != 0)` 或 `if (count > 0)`）。',
          },
        },
        {
          id: 'c1l2-s6',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '执行 `int a = 7; int b = 2; double result = a / b;` 之后，`result` 的值是多少？',
            options: ['3.5', '3.0', '4.0', '编译报错'],
            answerIndex: 1,
            explanation:
              '赋值号右边的 `a / b` 两个操作数都是 `int`，已经先按整数除法算出了 `3`；随后把 `3` 自动拓宽赋给 `double` 变量，结果只是 `3.0`。想拿到 `3.5` 必须写 `(double) a / b`。',
          },
        },
        {
          id: 'c1l2-quiz3',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '下面这段 `switch` 漏写了一个 `break`，推算最终打印出来的整数是多少：\n`int cmd = 1; int res = 0; switch (cmd) { case 1: res += 10; case 2: res += 20; break; default: res += 100; }`',
            before: '最终 res = ',
            answers: ['30'],
            placeholder: '填入整数结果',
            explanation:
              '`cmd = 1` 命中 `case 1` 执行 `res += 10`；因为没写 `break`，执行流直接往下穿透进 `case 2` 又执行了 `res += 20`，直到撞上 `case 2` 末尾的 `break` 才跳出 `switch`，所以 `res` 是 `30`。',
          },
        },
        {
          id: 'c1l2-s7',
          type: 'coding',
          content: {
            exerciseId: 'c1l2-grade',
            task: '读入一个 0~100 的整数分数，按区间输出对应等级：90~100 → `A`，80~89 → `B`，70~79 → `C`，60~69 → `D`，0~59 → `E`。',
            io: `输入：一个整数 score
输出：一个大写等级字母
样例：输入 87 → 输出 B
约束：0 ≤ score ≤ 100。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int score = scanner.nextInt();
        // 按分数区间输出对应等级（可用 if/else if 或 switch (score / 10)）
    }
}`,
            hints: [
              '留心压线分：90 归 A、80 归 B、70 归 C、60 归 D、59 归 E。',
              '写法一（最推荐）：从高到低用 `if (score >= 90) ... else if (score >= 80) ...` 阶梯判断，前面筛掉了高分，后面只需写下界。',
              '写法二：也可以在 JDK 1.8 下用 `switch (score / 10)`，把 `case 10:` 和 `case 9:` 叠在一起输出 `A`（别忘写 `break;`）！',
            ],
            tests: [
              {
                label: '中间分数',
                kind: 'normal',
                stdin: '87\n',
                expectedStdout: 'B\n',
              },
              {
                label: '及格压线分',
                kind: 'edge',
                stdin: '60\n',
                expectedStdout: 'D\n',
              },
              {
                label: '满分边界',
                kind: 'tricky',
                stdin: '100\n',
                expectedStdout: 'A\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int score = scanner.nextInt();
        if (score >= 90) {
            System.out.println("A");
        } else if (score >= 80) {
            System.out.println("B");
        } else if (score >= 70) {
            System.out.println("C");
        } else if (score >= 60) {
            System.out.println("D");
        } else {
            System.out.println("E");
        }
    }
}`,
            answerWhy:
              '连续区间判断用从高到低的 `if / else if / else` 最清晰、最不容易漏掉 `100` 满分边界；每下一层都天然隐含了上一层条件不成立，代码既短又稳。',
          },
        },
        {
          id: 'c1l2-s8',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**类型转换方向**：小转大自动升；大转小必须写 `(类型)` 强转，小数直接抹零截断、超范围整数高位回绕。',
              },
              {
                kind: 'general',
                text: '**JDK 1.8 switch 规矩**：只收 `byte/short/char/int`（及包装类）、`enum`、`String`，**不收 `long`**；不写 `break` 必定往下穿透。',
              },
              {
                kind: 'general',
                text: '**条件只认 boolean**：`if` / `while` 里绝不能拿整数或对象引用直接充当真假条件。',
              },
              {
                kind: 'scenario',
                text: '**分支怎么选**：范围区间（`score >= 90`）用 `if / else if`；固定枚举值或命令词（`"START"` / `"STOP"`）用 `switch-case`（记得先判非 `null`）。',
              },
            ],
          },
        },
        {
          id: 'c1l2-s9',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'switch (type) {\n    case "VIP": discount = 80;\n    default: discount = 100;\n}',
                why: '`case "VIP":` 后面漏写了 `break;`！好不容易命中了 VIP 打八折，结果紧接着滑进 `default` 又被改回 100 原价了。',
                right: '每个独立分支末尾都加上 `break;`；另外如果 `type` 可能为 `null`，进 `switch (type)` 前必须先判空。',
              },
              {
                wrong: 'double avg = sum / count; // sum 和 count 都是 int',
                why: '等号右边两个 `int` 已经把小数砍光了，左边用 `double` 接也只是给截断后的整数补了个 `.0`。',
                right: 'double avg = (double) sum / count;',
              },
              {
                wrong: 'long userId = 10001L;\nswitch (userId) { ... }',
                why: 'Java 的 `switch` 底层跳转表基于 32 位 `int` 设计，不支持 64 位的 `long`（也不支持 `float` / `double`），会直接编译失败。',
                right: '`long` 类型的分支判断请改用 `if / else if`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c1l3',
      chapter: 1,
      title: '数组与方法',
      summary: '数组是定长对象，查长度用 .length 字段、打印用 Arrays.toString；方法靠“重载”和“可变参数”弥补没有默认参数的遗憾。',
      steps: [
        {
          id: 'c1l3-s1',
          type: 'goal',
          content: {
            text: '习惯 Java 定长数组的操作套路，学会用 `java.util.Arrays` 偷懒，并搞懂方法重载（Overloading）和可变参数是怎么工作的。',
            checklist: [
              '彻底分清数组的 `arr.length`（字段）与字符串的 `str.length()`（方法）',
              '知道直接打印数组变量只会吐出 `[I@xxx`，看内容得用 `Arrays.toString(arr)`',
              '明白方法重载看的是“方法名 + 参数类型列表”，在编译期就拍板定案了',
            ],
          },
        },
        {
          id: 'c1l3-s2',
          type: 'concept',
          content: {
            title: '数组：一旦造出来，长度就焊死的对象',
            paragraphs: [
              '如果你习惯了 Python 的 `list.append()` 或 Go 的切片 `append(s, x)`，初写 Java 数组最容易不适应的一点是：**Java 原生数组长度一旦确定就再也不能伸缩了**（想动态扩容后面我们会学 `ArrayList`）。',
              '写 `int[] numbers = new int[5];` 时，JVM 会在堆内存里开辟一块能装 5 个 `int` 的连续空间，并且很贴心地**自动把每个格子清零**（数值填 `0`、`boolean` 填 `false`、对象引用填 `null`，不像 C 语言局部变量数组里全是脏内存垃圾）。',
              '记住三个每天都会用到的细节：第一，拿长度写 `numbers.length`（**没有括号**）；第二，下标 `0 ~ length - 1` 一旦越界当场抛 `ArrayIndexOutOfBoundsException`；第三，直接 `System.out.println(numbers)` 只会打出类似 `[I@1b6d3586` 的类型哈希串，想看里面的元素一定要调标准库工具 `Arrays.toString(numbers)`！',
            ],
            table: {
              headers: ['常见需求', '地道写法', '备注说明'],
              rows: [
                ['指定长度创建', '`int[] a = new int[3];`', '自动初始化为 `[0, 0, 0]`'],
                ['带初始值创建', '`int[] a = {80, 90, 70};`', '编译器自动数出长度为 3'],
                ['查长度', '`a.length`', '是属性字段，千万别加 `()`'],
                ['扩容 / 拷贝一份', '`int[] b = Arrays.copyOf(a, 6);`', '造一个长度 6 的新数组并把旧数据拷过去'],
                ['原地升序排序', '`Arrays.sort(a);`', '直接修改原数组顺序'],
                ['转成可读文本打印', '`Arrays.toString(a)`', '输出漂亮的 `"[80, 90, 70]"`'],
              ],
            },
          },
        },
        {
          id: 'c1l3-s3',
          type: 'concept',
          content: {
            title: '方法重载与可变参数：没有默认参数怎么办？',
            paragraphs: [
              '写 Python 的同学很喜欢默认参数，比如 `def connect(host, port=3306):`；但 **Java 语言里没有默认参数语法**！那标准库怎么做到让你既能调 `substring(2)` 又能调 `substring(2, 5)` 呢？答案就是**方法重载（Overloading）**。',
              '**方法重载**：在同一个类里，只要**参数的类型、个数或顺序不同**，就可以起一模一样的方法名！比如你可以同时写 `connect(String host)` 和 `connect(String host, int port)`，让前者内部直接调 `connect(host, 3306)`。注意：**光改返回值类型或参数变量名不算重载**，编译器不认。',
              '**可变参数 `int... values`**：当你不确定调用方要传几个同类型参数（0 个、2 个还是 10 个，或者干脆直接丢一个 `int[]` 数组进来），把最后一个参数写成 `int... values`。进到方法肚子里一看，`values` 其实就是个地地道道的 `int[]` 数组！规矩只有一条：一个方法最多只能有一个可变参数，且**必须排在参数列表的最后一位**。',
            ],
            table: {
              headers: ['特性', 'Java', 'Go', 'Python'],
              rows: [
                ['同名方法重载', '支持（按参数类型列表区分）', '不支持（同名必报错）', '不支持（后写的直接覆盖前写的）'],
                ['参数默认值', '不支持（靠方法重载代替）', '不支持（靠结构体配置或 Functional Options）', '原生支持 `def f(x=1):`'],
                ['可变参数语法', '`int... values`（放末尾）', '`values ...int`（放末尾）', '`*args`'],
              ],
            },
          },
        },
        {
          id: 'c1l3-s4',
          type: 'example',
          content: {
            intro: '一个例子看数组传给方法做统计与格式化打印，另一个例子看固定参数与可变参数同台重载时编译器听谁的。',
            scenarios: [
              {
                name: '场景 1：数组求和与 Arrays.toString 打印',
                code: `import java.util.Arrays;

public class Stats {
    static int sum(int[] values) {
        int total = 0;
        for (int value : values) {
            total += value;
        }
        return total;
    }

    public static void main(String[] args) {
        int[] scores = {80, 90, 70};
        System.out.println(Arrays.toString(scores));
        System.out.println(sum(scores));
    }
}`,
                output: '[80, 90, 70]\n240',
                lineNotes: {
                  1: '导入 `java.util.Arrays` 工具类，打印、排序、拷贝数组全靠它。',
                  4: '因为要被静态方法 `main` 直接调用，辅助方法 `sum` 也标上 `static`；接收一个 `int[]` 数组，返回 `int`。',
                  6: '只读累加不需要下标，用增强 `for` 最清爽。',
                  14: '`Arrays.toString(scores)` 把数组拼成 `"[80, 90, 70]"`；如果直接 `println(scores)` 只会看到乱码般的 `[I@...`。',
                  15: '把数组传给 `sum` 计算总和。',
                },
                takeaway:
                  '**数组日常标配**：只要手头拿到的是原生数组，打印调试立刻想到 `Arrays.toString(arr)`（二维数组用 `Arrays.deepToString`）。',
              },
              {
                name: '场景 2：固定参数与可变参数构成重载',
                code: `public class OverloadDemo {
    static int add(int a, int b) {
        return a + b;
    }

    static int add(int... values) {
        int total = 0;
        for (int value : values) {
            total += value;
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println(add(1, 2));
        System.out.println(add(1, 2, 3, 4));
    }
}`,
                output: '3\n10',
                lineNotes: {
                  2: '第一个 `add`：精确接收两个 `int` 参数。',
                  6: '第二个 `add`：可变参数重载版本，方法体里直接把 `values` 当 `int[]` 数组遍历。',
                  15: '传 2 个整数时，虽然两个方法都装得下，但 `javac` 在编译期遵循**“谁更精确选谁”**原则，优先走双参版本（省去临时建数组的开销）。',
                  16: '传 4 个整数时，双参版本装不下，编译器自动帮你把 `1, 2, 3, 4` 打包成 `new int[]{1, 2, 3, 4}` 送进可变参数版本。',
                },
                takeaway:
                  '**重载拍板在编译期**：调哪个重载版本是 `javac` 看实参类型和个数当场定死的；固定参数永远比可变参数优先级更高。',
              },
            ],
          },
        },
        {
          id: 'c1l3-s5',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在同一个 Java 类里判断两个方法是否构成合法的“重载（Overloading）”，唯一有效的条件是什么？',
            options: [
              '方法名相同，且参数类型列表（个数、类型或顺序）不同',
              '方法名相同、参数列表也相同，只要返回类型不同就行',
              '方法名相同、参数类型相同，只要给参数换个不同的变量名就行',
              '必须一个写在父类里、一个写在子类里',
            ],
            answerIndex: 0,
            explanation:
              '编译器认重载只看“方法名 + 参数类型列表”（合称方法签名）。如果只有返回类型不同（如 `int f()` 和 `double f()`），调用方只写一句 `f();` 时编译器根本没法分辨你要调哪个，所以直接编译报错。',
          },
        },
        {
          id: 'c1l3-s6',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '把下面被打乱的代码行排成一个完整合法的可变参数求和方法：',
            lines: [
              'static int sum(int... values) {',
              '    int total = 0;',
              '    for (int value : values) {',
              '        total += value;',
              '    }',
              '    return total;',
              '}',
            ],
            explanation:
              '先声明带 `int... values` 的方法头，在循环外初始化累加变量 `total = 0`，用增强 `for` 把数组里的每个值加上去，最后在循环外 `return total;`。',
          },
        },
        {
          id: 'c1l3-s7',
          type: 'coding',
          content: {
            exerciseId: 'c1l3-sumvarargs',
            task: '实现可变参数方法 `static int sum(int... values)`。在 `main` 中读入一行数量不定的整数（可能为空行），解析后传给 `sum` 并输出总和。',
            io: `输入：一行整数，以一个或多个空格分隔；也可能是空行
输出：所有整数的和；若输入为空行则输出 0
样例：输入 "1 2 3 4" → 输出 10
约束：通过调用可变参数方法 sum 完成求和。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static int sum(int... values) {
        // 把 values 当作 int[] 数组完成累加
        return 0;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String line = scanner.nextLine().trim();
        // 处理空行，或切分解析为 int[] 后调用 sum
    }
}`,
            hints: [
              '在 `sum` 方法内部，`values` 就是 `int[]`，直接用 `for (int v : values)` 累加即可；甚至不传参数调 `sum()` 时它也是长度为 0 的数组，直接返回 0！',
              '空行经过 `trim()` 后 `line.isEmpty()` 为 `true`，这时可以直接输出 `sum()`（即 `0`）并返回；否则 `"".split(...)` 会切出一个 `[""]` 导致 `parseInt` 报错。',
              '非空行用 `line.split("\\\\s+")` 按任意空白切分，再用 `Integer.parseInt(parts[i])` 转成 `int[]` 数组整个传给 `sum(numbers)`。',
            ],
            tests: [
              {
                label: '多个整数',
                kind: 'normal',
                stdin: '1 2 3 4\n',
                expectedStdout: '10\n',
              },
              {
                label: '空行输入',
                kind: 'edge',
                stdin: '\n',
                expectedStdout: '0\n',
              },
              {
                label: '首尾及中间连续多空格',
                kind: 'tricky',
                stdin: ' 5   5 \n',
                expectedStdout: '10\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static int sum(int... values) {
        int total = 0;
        for (int value : values) {
            total += value;
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String line = scanner.nextLine().trim();
        if (line.isEmpty()) {
            System.out.println(sum());
            return;
        }
        String[] parts = line.split("\\\\s+");
        int[] numbers = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            numbers[i] = Integer.parseInt(parts[i]);
        }
        System.out.println(sum(numbers));
    }
}`,
            answerWhy:
              '可变参数既能接零散参数（如空行时调 `sum()` 返回 0），也能直接吞下一整个现成的 `int[]` 数组（`sum(numbers)`）；提前拦住 `line.isEmpty()` 则避开了空字符串切分转数字抛 `NumberFormatException` 的经典坑。',
          },
        },
        {
          id: 'c1l3-s8',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**数组三要素**：创建即定长、元素自动赋零值、查长度用 `.length` 字段（不带括号）。',
              },
              {
                kind: 'general',
                text: '**可变参数本质是数组**：`Type... args` 底层就是 `Type[]`，既能传 `f(1, 2, 3)` 也能直接传数组 `f(arr)`，但必须放在参数表最后。',
              },
              {
                kind: 'general',
                text: '**重载只认参数表**：同名不同参叫重载，编译器按实参静态类型在编译期选最匹配的一个；光改返回值类型会编译报错。',
              },
              {
                kind: 'scenario',
                text: '**设计 API 的惯用法**：当你想给方法某个参数提供“默认值”时，在 Java 里就是多写一个少传该参数的重载方法，内部转调全参方法。',
              },
            ],
          },
        },
        {
          id: 'c1l3-s9',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'int[] a = {1, 2, 3};\nSystem.out.println(a);',
                why: '数组没有重写可读的 `toString()`，直接打印只能看到 `[I@1b6d3586` 这种类型加哈希码，根本看不到里面的 `1, 2, 3`。',
                right: 'System.out.println(Arrays.toString(a));',
              },
              {
                wrong: 'for (int i = 0; i <= a.length; i++) { ... a[i] ... }',
                why: '把 `<` 写成了 `<=`！长度为 3 的数组最大合法下标是 `2`，访问 `a[3]` 当场炸 `ArrayIndexOutOfBoundsException`。',
                right: 'for (int i = 0; i < a.length; i++) { ... }',
              },
              {
                wrong: 'static void log(String... tags, int level)',
                why: '如果可变参数放在前面，传参时编译器根本分不清最后一个参数到底属于 `tags` 还是后面的参数，因此语法强制规定可变参数只能垫底。',
                right: 'static void log(int level, String... tags)',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c1l4',
      chapter: 1,
      title: '参数传递专题',
      summary: '撕掉“对象是引用传递”的错误标签：用“房子与复印门牌号纸条”彻底看懂为什么 Java 从头到尾只有值传递。',
      steps: [
        {
          id: 'c1l4-s1',
          type: 'goal',
          content: {
            text: '建立一套一辈子不会绕晕的内存画面：能一眼断定任何方法调用结束后，外面的变量到底变没变、堆里的对象变没变。',
            checklist: [
              '能用一句话驳倒“Java 基本类型是值传递、对象是引用传递”的流传谬误',
              '彻底分清“拿着复印门牌号去房子里刷墙”和“把自己的复印纸条涂改成新地址”',
              '明白 Java 引用和 C / Go 指针在安全性与能力边界上的区别',
            ],
          },
        },
        {
          id: 'c1l4-s2',
          type: 'concept',
          content: {
            title: '记住这幅画：房子在堆里，变量装的只是“门牌号纸条”',
            paragraphs: [
              '网上很多文章喜欢背口诀：“Java 基本类型传值，对象传引用”——这句话害了无数初学者！一旦你信了“对象是引用传递”，看到方法里写一句 `user = new User("李四");` 却改不动外面的 `user` 时，整个人就会陷入怀疑人生。',
              '真相只有一句话：**Java 里根本没有引用传递，所有参数一律都是值传递（Pass-by-Value）**——也就是在调用方法时，把实参变量口袋里装的东西**原样复印一份**递给方法的形参。',
              '那为什么传 `int` 改不动外面，传对象却能改掉对象里面的数据？用下面这幅画面一秒就能想通：\n- **基本类型（如 `int n = 1`）**：变量口袋里装的就是**数字 `1` 本身**。复印一份 `1` 递给方法，方法把复印件改成 `100`，你兜里的原件当然还是 `1`。\n- **对象类型（如 `new StringBuilder("订单")`）**：真正造出来的对象就像**盖在堆内存里的一栋大房子**，变量口袋里根本装不下整栋房子，装的只是一张**写着门牌号的纸条（专业名叫“引用 Reference”）**！',
              '调用方法传对象时，Java 把你这张**门牌号纸条复印了一份**递给方法（看，依然是把纸条上的值复印一份，所以叫**值传递**！）。接下来就只有两种可能：\n1. **进屋刷墙（改对象内部状态）**：方法拿着复印纸条，顺着门牌号找进同一栋房子里改内容（比如 `builder.append("已付")` 或 `arr[0] = 99`）。房子自始至终只有那一栋，你回家一看，墙确实变了！\n2. **涂改复印纸条（给形参重新 `= new ...`）**：方法自己去别处新盖了一栋房子，把**它手里那张复印纸条**上的门牌号涂改成了新房子的地址（`builder = new StringBuilder("新单")`）。你兜里那张原件门牌号一根汗毛都没动，指的还是原来那栋老房子！',
            ],
            table: {
              headers: ['方法里干了什么', '外面调用方能看到变化吗？', '用“房子与门牌号纸条”怎么解释'],
              rows: [
                ['`number = 100;`（改基本类型形参）', '看不到', '只改了数字复印件，原件没动'],
                ['`builder.append("!");`（调方法改对象内容）', '**能看到！**', '顺着复印门牌号进了同一栋老房子刷墙'],
                ['`arr[0] = 99;`（改数组元素）', '**能看到！**', '数组也是堆里的房子，改的是屋里的 0 号房间'],
                ['`builder = new StringBuilder("新");`（重赋形参）', '看不到', '只把方法手里那张复印纸条改成了新房地址，原件纸条没变'],
              ],
            },
          },
        },
        {
          id: 'c1l4-s3',
          type: 'concept',
          content: {
            title: '和 C / Go 的指针放在一起比一比',
            paragraphs: [
              '如果你以前学过一点 C 指针但已经模糊了，或者熟悉 Go 的 `*User`：Java 的“引用（门牌号纸条）”在作用上很像一个**被没收了危险武器的安全指针**。',
              '在 C 语言里，指针就是一个裸露的内存地址整数，你可以 `p++` 往后瞎跳两格，一不小心踩进别人的内存把程序搞崩溃（段错误）；而在 Java 里，你拿到的门牌号纸条**既不能做加减算术，也不能查看真实物理地址**，唯一合法的操作就是用点号 `.` 去敲门访问字段或方法。如果纸条是空白的（`null`，没写任何门牌号），你非要去敲门（`ref.doSomething()`），JVM 会立刻干净利落地抛出 `NullPointerException` 告诉你第几行出事了，绝不会像 C 那样静默写坏内存。',
              '另外在 C 或 Go 里，你可以传“指针的指针”（`**T`）让函数直接把你兜里的原件指针改指向新对象；Java 没有 `**T` 语法，想让方法替你换一个新对象，最地道的做法就是**直接 `return` 新对象的引用**，在外面用 `x = createNew(x);` 接住！',
            ],
            table: {
              headers: ['对比维度', 'Java 对象引用', 'Go 指针 (`*T`)', 'C 指针 (`T*`)'],
              rows: [
                ['底层传参机制', '一律值传递（复印引用纸条）', '一律值传递（复印指针地址）', '一律值传递（复印指针地址）'],
                ['能否改原对象内部字段', '能（`ref.field = ...`）', '能（`p.Field = ...`）', '能（`p->field = ...`）'],
                ['能否在函数内换掉调用方变量指向', '不能（需靠 `return` 返回新引用）', '传二级指针 `**T` 才能', '传二级指针 `T**` 才能'],
                ['指针加减算术（`p++`）', '严令禁止', '禁止（`unsafe` 包除外）', '允许（极易越界踩内存）'],
              ],
            },
          },
        },
        {
          id: 'c1l4-s4',
          type: 'example',
          content: {
            intro: '两组对比实验当场对质：先看“涂改复印纸条”为什么白忙活，再看“顺着门牌号进屋刷墙”为什么真生效。',
            scenarios: [
              {
                name: '场景 1：给形参重新赋值（涂改复印纸条，外部纹丝不动）',
                code: `public class PassByValue {
    static void reassign(int number) {
        number = 100;
    }

    static void reassign(StringBuilder builder) {
        builder = new StringBuilder("新房子");
    }

    public static void main(String[] args) {
        int value = 1;
        reassign(value);
        System.out.println(value);

        StringBuilder text = new StringBuilder("老房子");
        reassign(text);
        System.out.println(text);
    }
}`,
                output: '1\n老房子',
                lineNotes: {
                  2: '`number` 拿到的是 `value` 数字 `1` 的复印件。',
                  3: '把复印件改成 `100`，方法一结束 `number` 就随栈帧销毁了，`main` 里的 `value` 毫发无损。',
                  6: '重载的第二个 `reassign`：`builder` 拿到的是 `text` 那张门牌号纸条的**复印件**，刚进来时也指着“老房子”。',
                  7: '关键一步：`new` 了一栋“新房子”，然后用 `=` 把局部变量 `builder` 这张**复印纸条**涂改成了新房子的门牌号！',
                  15: '`main` 里的 `text` 造了一栋“老房子”，兜里揣着原件门牌号纸条。',
                  16: '把门牌号复印一份传进去。',
                  17: '`text` 手里的原件纸条从来没变过，打开门一看，当然还是“老房子”！',
                },
                takeaway:
                  '**一眼看穿无效修改**：只要在方法里看到对参数本身做 `参数名 = ...` 直接赋值，不管它是 `int` 还是对象，出了这个方法大门对外部变量统统零影响！',
              },
              {
                name: '场景 2：通过形参调用修改方法（进同一栋老房子刷墙，外部可见）',
                code: `public class MutateObject {
    static void appendSuffix(StringBuilder builder) {
        builder.append("，已发货");
    }

    public static void main(String[] args) {
        StringBuilder text = new StringBuilder("订单#101");
        appendSuffix(text);
        System.out.println(text);
    }
}`,
                output: '订单#101，已发货',
                lineNotes: {
                  2: '`builder` 依然只是一张门牌号复印件，但它上面写的地址和 `main` 里 `text` 指的是堆里**同一个** `StringBuilder` 对象。',
                  3: '注意这里用的是点号 `.append(...)` 而不是 `=`！它顺着门牌号走进那栋房子，往屋里的字符缓冲区追加了 `，已发货`。',
                  7: '在堆上盖好房子 `"订单#101"`，`text` 拿着原件门牌号。',
                  8: '把门牌号复印给 `appendSuffix` 进屋干活。',
                  9: '`main` 顺着自己的原件门牌号再去看同一栋房子，屋里的字确实已经变成 `"订单#101，已发货"` 了！',
                },
                takeaway:
                  '**判断口诀**：在方法里对参数用 **`=`** 是换自己的复印纸条（外面看不见）；对参数用 **`.`**（或数组的 **`[i] =`**）是进屋改家具（外面看得见，前提是该对象本身可变）。',
              },
            ],
          },
        },
        {
          id: 'c1l4-lab',
          type: 'lab',
          content: {
            labId: 'stack-heap-pass',
            title: '内存步进实验：亲眼看清为什么 Java 只有值传递',
            intro: '依次切换三种传参实验并点击「下一步」，观察栈帧里的变量和堆里的对象是怎么变化的——尤其注意实验 C 里重新 new 对象时谁变了、谁没变。',
          },
        },
        {
          id: 'c1l4-s5',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: 'Java 传递对象参数时使用的是“引用传递”，所以在方法里写 `param = new OtherObject();` 可以直接改变调用方变量指向的对象。',
            answer: false,
            explanation:
              'Java 只有值传递！传对象时复制的是“引用（门牌号纸条）的副本”。`param = new ...` 只涂改了方法局部变量手里的那张复印纸条，调用方手里的原件纸条指向丝毫未变。',
          },
        },
        {
          id: 'c1l4-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '先刷墙、再换纸条、再刷墙——请推算最终打印的字符串：\n`static void work(StringBuilder sb) { sb.append("-B"); sb = new StringBuilder("C"); sb.append("-D"); }`\n在 `main` 中执行：`StringBuilder s = new StringBuilder("A"); work(s); System.out.println(s);`',
            before: '最终打印：',
            answers: ['A-B'],
            placeholder: '填入输出结果',
            explanation:
              '第一句 `sb.append("-B")` 拿着复印门牌号进了 `s` 指向的老房子，把内容刷成了 `"A-B"`；第二句 `sb = new StringBuilder("C")` 把复印纸条改指向了新房子 `"C"`；第三句刷的是新房子（变成 `"C-D"`）。`main` 里的 `s` 一直指着老房子，所以打印 `A-B`！',
          },
        },
        {
          id: 'c1l4-s6',
          type: 'coding',
          content: {
            exerciseId: 'c1l4-swap',
            task: '实现 `static void swap(int[] arr)`：原地交换数组的前两个元素（下标 0 和 1）；若数组长度不足 2 则什么都不做。在 `main` 中读入一行整数，调用 `swap` 后按空格分隔输出。',
            io: `输入：一行整数，以空格分隔（至少含 1 个整数）
输出：交换前两个元素后的数组，元素之间用单个空格分隔
样例：输入 "1 2 3" → 输出 "2 1 3"
约束：长度小于 2 时原样输出。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static void swap(int[] arr) {
        // 原地交换 arr[0] 与 arr[1]
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String line = scanner.nextLine().trim();
        // 解析为 int[]，调用 swap，并按格式输出
    }
}`,
            hints: [
              'Java 写不出 `swap(int a, int b)`，但数组是堆里的“房子”！把 `int[] arr` 的门牌号复印一份传进 `swap`，直接改屋里的 `arr[0]` 和 `arr[1]`，外面就能看到交换结果。',
              '先判 `if (arr.length < 2) return;`，再用一个临时变量 `int temp = arr[0];` 完成三步交换。',
              '输出时当 `i > 0` 先打印一个空格 `" "` 再打数字，避免行尾多出多余空格。',
            ],
            tests: [
              {
                label: '三个元素',
                kind: 'normal',
                stdin: '1 2 3\n',
                expectedStdout: '2 1 3\n',
              },
              {
                label: '单元素边界',
                kind: 'edge',
                stdin: '7\n',
                expectedStdout: '7\n',
              },
              {
                label: '两个相同元素',
                kind: 'tricky',
                stdin: '4 4\n',
                expectedStdout: '4 4\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static void swap(int[] arr) {
        if (arr.length < 2) {
            return;
        }
        int temp = arr[0];
        arr[0] = arr[1];
        arr[1] = temp;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String line = scanner.nextLine().trim();
        String[] parts = line.split("\\\\s+");
        int[] numbers = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            numbers[i] = Integer.parseInt(parts[i]);
        }
        swap(numbers);
        for (int i = 0; i < numbers.length; i++) {
            if (i > 0) System.out.print(" ");
            System.out.print(numbers[i]);
        }
        System.out.println();
    }
}`,
            answerWhy:
              '`swap` 收到的是数组引用的复印件，和 `main` 里的 `numbers` 指向堆里同一个数组对象；通过 `arr[0]`、`arr[1]` 直接对换屋里的元素，调用结束后修改依然保留。',
          },
        },
        {
          id: 'c1l4-s7',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**死磕一句话**：Java **只有值传递**——基本类型复印数值本身，对象类型复印“门牌号纸条（引用）”。',
              },
              {
                kind: 'general',
                text: '**秒判变没变的法则**：方法里写 `形参 = ...` 只换复印纸条，外面绝不会变；写 `形参.xxx()` 或 `形参[i] = ...` 是进老房子改东西，外面跟着变。',
              },
              {
                kind: 'general',
                text: '**安全引用非裸指针**：Java 引用不支持指针加减算术，遇到空纸条 `null` 去调用成员会立即抛 `NullPointerException`，不会踩坏内存。',
              },
              {
                kind: 'scenario',
                text: '**面试必考防坑**：被问“Java 对象是不是引用传递”时，直接画栈帧和堆：“不是，传的是引用的值拷贝；如果在方法里把形参 `= new` 一个新对象，实参指向根本不会变。”',
              },
            ],
          },
        },
        {
          id: 'c1l4-s8',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'static void swap(int a, int b) {\n    int t = a; a = b; b = t;\n}',
                why: '`a` 和 `b` 只是两份数字复印件，方法里换得再热闹，一出门就销毁了，调用方的两个 `int` 变量动都没动。',
                right: '直接写内联三步交换，或传 `int[]` 数组进去交换 `arr[0]` 与 `arr[1]`。',
              },
              {
                wrong: 'static void reset(int[] arr) {\n    arr = new int[]{0, 0, 0}; // 以为能把外面的数组清零\n}',
                why: '`arr = new ...` 只是把局部复印纸条指到了新造的全零数组上，外面的原数组原封未动！',
                right: '想原地清零原数组，应该进老房子操作：`Arrays.fill(arr, 0);`。',
              },
              {
                wrong: 'static void shout(String s) {\n    s = s + "!"; // 以为外面的 String 末尾会多一个感叹号\n}',
                why: '双重无效：`String` 对象本身是不可变的（没法进屋刷墙），而 `s = ...` 又只是把局部复印纸条换成了新字符串的地址。',
                right: '改成返回新字符串 `static String shout(String s) { return s + "!"; }`，外面用 `msg = shout(msg);` 接收。',
              },
            ],
          },
        },
      ],
    },
  ],
}

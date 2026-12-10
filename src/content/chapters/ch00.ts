import type { Chapter } from '../../types/content'

export const chapter00: Chapter = {
  id: 'chapter-0',
  number: 0,
  title: 'Java 运行机制',
  subtitle: '先搞明白一份 .java 代码是怎么变成 CPU 指令跑起来的，再动手写代码。',
  lessons: [
    {
      id: 'c0l1',
      chapter: 0,
      title: '从 .java 到 .class，再交给 JVM',
      summary: 'javac 先把源码译成平台无关的字节码，JVM 在运行时负责加载、解释与 JIT 热点编译。',
      steps: [
        {
          id: 'c0l1-s1',
          type: 'goal',
          content: {
            text: '搞清楚一个 `.java` 文件从写好到真正跑起来经历了哪四步，以及为什么 Java 非要在中间隔一层 `.class` 字节码。',
            checklist: [
              '分清编译期（javac 干活）与运行期（JVM 干活）',
              '明白 `.class` 里装的是字节码，不是某台机器的原生机器码',
              '说得出解释器与 JIT 热点编译是怎么配合的',
            ],
          },
        },
        {
          id: 'c0l1-s2',
          type: 'concept',
          content: {
            title: '从源码到跑起来的四个阶段',
            paragraphs: [
              '写 Go 时，`go build` 直接吐出一个二进制可执行文件；写 Python 时，`python app.py` 直接读源码运行。Java 走的是一条折中路线：先用 `javac` 把 `Hello.java` 编译成 `Hello.class`。',
              '`.class` 文件不能双击运行，它里面装的不是 x86 或 ARM 机器码，而是 **JVM 字节码（Bytecode）**——你可以把它想象成“专门给一台虚拟 CPU 设计的通用汇编指令”。',
              '执行 `java Hello` 时，操作系统先拉起对应平台的 **JVM（Java 虚拟机）**：类加载器把 `Hello.class` 读进内存，刚启动时由**解释器**逐条翻译执行；等跑了一会儿，JVM 发现某段循环或方法被高频调用（热点代码），后台的 **JIT（即时编译器）** 就会把它直接编译成当前 CPU 的原生机器码，越跑越快。',
            ],
            table: {
              headers: ['阶段', '谁来干活', '产出什么'],
              rows: [
                ['1. 写源码', '开发者 / IDE', '`Hello.java`（纯文本源码）'],
                ['2. 编译', '`javac` 编译器', '`Hello.class`（平台无关的字节码）'],
                ['3. 类加载', 'JVM 类加载器', '内存中的类结构信息'],
                ['4. 执行', 'JVM 解释器 + JIT', '当前 CPU 可执行的原生机器指令'],
              ],
            },
            note: '记住一个分界线：`javac` 是独立的编译工具，不属于 JVM；`java` 命令才是用来启动 JVM 并指定入口类名的。',
          },
        },
        {
          id: 'c0l1-s3',
          type: 'concept',
          content: {
            title: '和 Go / Python 放在一起对比',
            paragraphs: [
              'Go 在编译期就把源码针对目标系统（如 Linux amd64）直接编成原生机器码，部署很轻便，但换个平台就得重新交叉编译；Java 只编译一次得到 `.class`，拷到 Windows、Linux 或 macOS 上，只要当地装了 JVM 就能原样运行。',
              '很多人听见“虚拟机”就觉得慢，这是老黄历了：因为有 JIT 在运行期根据真实流量做激进优化，长时间运行的服务端 Java 程序吞吐量完全是原生机器码级别的。',
              '相比 Python 这类直接把 `.py` 源码丢上线跑的动态语言，Java 多了 `javac` 这道编译安检门——类型写错、方法名拼错，在打包前就会被直接拦下来。',
            ],
            table: {
              headers: ['维度', 'Java (JDK 1.8)', 'Go', 'Python'],
              rows: [
                ['编译产物', '`.class` 字节码（或打成 `.jar`）', '平台相关的原生可执行文件', '无显式独立编译产物'],
                ['部署机器依赖', '需要装 JRE / JDK', '几乎零依赖（静态链接）', '需要装 Python 解释器与依赖包'],
                ['跨平台套路', '同一份字节码 + 各平台专属 JVM', '换目标平台重新 `GOOS/GOARCH` 编译', '同一份源码 + 各平台解释器'],
                ['编译命令', '`javac Hello.java`', '`go build`', '通常无需手动编译'],
              ],
            },
          },
        },
        {
          id: 'c0l1-s4',
          type: 'example',
          content: {
            intro: '先看最小的可运行骨架，再看同一个文件里两个类怎么配合工作。',
            scenarios: [
              {
                name: '场景 1：最小可运行程序',
                code: `public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Java");
    }
}`,
                output: 'Hello, Java',
                lineNotes: {
                  1: '`public class Hello`：声明一个公开类。Java 强制要求 `public` 类名必须与文件名一字不差（大小写敏感），所以文件必须叫 `Hello.java`。',
                  2: '`public static void main(String[] args)`：JVM 启动后认准的标准入口，少写一个词都进不去；每个词的来由在第 3 节详细拆解。',
                  3: '`System.out.println`：往标准输出打印一行并在末尾换行，相当于 Go 的 `fmt.Println` 或 Python 的 `print`。',
                  4: '内层 `}` 闭合 `main` 方法，第 5 行外层 `}` 闭合 `Hello` 类。',
                },
                takeaway:
                  '**起手骨架**：Java 里不允许任何函数游离在类外面——哪怕只打印一行字，也得先建一个 `class`，再把 `main` 方法放进去。',
              },
              {
                name: '场景 2：两个类协作（放在同一个文件）',
                code: `class Greeter {
    void greet(String name) {
        System.out.println("Hello, " + name);
    }
}

public class Main {
    public static void main(String[] args) {
        new Greeter().greet("Java");
    }
}`,
                output: 'Hello, Java',
                lineNotes: {
                  1: '`class Greeter`：没加 `public` 的类可以和 `public class Main` 写在同一个 `Main.java` 里；编译后会各自生成 `Greeter.class` 和 `Main.class`。',
                  2: '`void greet(String name)`：定义一个接收字符串 `name`、没有返回值（`void`）的方法。',
                  3: '字符串 `+` 拼接：只要有一侧是字符串，另一侧就会自动转成文本拼在一起。',
                  8: 'JVM 从 `Main` 类的 `main` 方法进场；`Greeter` 没有 `main`，只作为帮手被调用。',
                  9: '`new Greeter()` 在内存里造出一个对象，紧接着用 `.greet("Java")` 调它的方法。',
                },
                takeaway:
                  '**单文件多类铁律**：一个 `.java` 文件里可以写好几个类（编译后按类生成多个 `.class`），但**最多只能有一个 `public` 类**，且文件名必须和它同名。',
              },
            ],
          },
        },
        {
          id: 'c0l1-lab',
          type: 'lab',
          content: {
            labId: 'jvm-pipeline',
            title: '动手透视：从 .java 到机器码的 4 个阶段',
            intro: '点选不同阶段或切换 Go / Python，直观对比字节码、类加载与 JIT 热点编译分别在什么时候发生。',
            tip: '试着切到第 4 阶段并点击「模拟高频调用」，看看 JVM 为什么刚启动靠解释器、跑热了靠 JIT。',
          },
        },
        {
          id: 'c0l1-s5',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在终端执行 `javac Hello.java` 编译成功后，默认会在当前目录生成什么？',
            options: [
              '`Hello.class`，里面装的是平台无关的 JVM 字节码',
              '`Hello.exe`，里面装的是当前 CPU 的原生机器码',
              '`Hello.jar`，里面打包了源码与所有第三方依赖',
              '不生成任何文件，`javac` 只做静态语法检查',
            ],
            answerIndex: 0,
            explanation:
              '`javac` 的职责是把源码编译成 `.class` 字节码文件。原生机器码要等 `java` 启动 JVM 后由解释器 / JIT 在运行期生成；`.jar` 则是后续打包步骤的产物。',
          },
        },
        {
          id: 'c0l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '把一个 Java 程序从写下源码到真正变成 CPU 指令执行的完整链路按先后顺序排好：',
            lines: [
              '编写并保存源码文件 Hello.java（确保与 public 类同名）',
              '执行 javac Hello.java，编译生成字节码文件 Hello.class',
              '执行 java Hello 启动 JVM，类加载器把 Hello.class 读入内存',
              '解释器立即逐条执行字节码，高频热点代码由 JIT 编译为原生机器码',
            ],
            explanation:
              '先有 `.java` 源码，再由 `javac` 离线编译出 `.class` 字节码；运行时 `java Hello`（注意不带 `.class` 后缀）拉起 JVM 完成类加载，最后由解释器与 JIT 协同执行。',
          },
        },
        {
          id: 'c0l1-s6',
          type: 'coding',
          content: {
            exerciseId: 'c0l1-print',
            task: '从标准输入读入一行名字，输出 `Hello, <名字>!`。名字中间可能包含空格，请使用 `nextLine()`。',
            io: `输入：一行字符串（可能含空格）
输出：Hello, <名字>!
样例：输入 "Java Learner" → 输出 "Hello, Java Learner!"
约束：只读一行；使用 java.util.Scanner。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // 在这里读取整行名字并按格式输出
    }
}`,
            hints: [
              '`Scanner.next()` 遇到空格就会截断，而 `Scanner.nextLine()` 会一口气读完一整行。',
              '先用 `String name = scanner.nextLine();` 接住整行输入，再用 `+` 把前后固定文本拼起来。',
              '打印用 `System.out.println("Hello, " + name + "!");`，它会自动补上末尾换行。',
            ],
            tests: [
              {
                label: '普通名字',
                kind: 'normal',
                stdin: 'Java Learner\n',
                expectedStdout: 'Hello, Java Learner!\n',
              },
              {
                label: '空行',
                kind: 'edge',
                stdin: '\n',
                expectedStdout: 'Hello, !\n',
              },
              {
                label: '首尾空格',
                kind: 'tricky',
                stdin: '  Ada  \n',
                expectedStdout: 'Hello,   Ada  !\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String name = scanner.nextLine();
        System.out.println("Hello, " + name + "!");
    }
}`,
            answerWhy:
              '`nextLine()` 会原封不动保留行内的所有空格，只吃掉末尾的换行符；配合 `println` 输出一行即可通过所有边界用例。',
          },
        },
        {
          id: 'c0l1-s7',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**两步走机制**：`javac` 把 `.java` 编译成 `.class` 字节码，`java` 启动 JVM 加载并执行字节码；编译和运行是完全分开的两步。',
              },
              {
                kind: 'general',
                text: '**为什么不慢**：JVM 启动靠解释器省去等待，跑热了靠 JIT 把高频字节码编译成原生机器码。',
              },
              {
                kind: 'general',
                text: '**文件命名死规矩**：一个文件最多一个 `public` 类，且文件名必须与该 `public` 类名完全一致（含大小写）。',
              },
              {
                kind: 'scenario',
                text: '**排错直觉**：`javac` 阶段报错说明语法或类型没过安检；`java` 阶段报错说明程序已经跑进 JVM 了（比如找不到入口类或运行时异常）。',
              },
            ],
          },
        },
        {
          id: 'c0l1-s8',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'javac Hello.java\njava Hello.class',
                why: '`java` 命令要的是**类名**而不是文件名！写成 `Hello.class` 会让 JVM 去找一个名叫 `class`（在 `Hello` 包下）的类，当场报 `ClassNotFoundException`。',
                right: 'javac Hello.java\njava Hello',
              },
              {
                wrong: '把 public class Hello 保存在 Main.java 文件里',
                why: '`public` 类的名字必须和 `.java` 文件名一模一样，否则 `javac` 第一步就拒绝编译。',
                right: '把文件改名为 Hello.java，或者去掉 `public` 改成 `class Hello`。',
              },
              {
                wrong: '以为 .class 文件就是 Windows / Linux 的二进制机器码',
                why: '`.class` 是给 JVM 看的字节码，操作系统内核并不认识它，必须交给对应平台的 JVM 翻译执行。',
                right: '把 `.class` 当成“跨平台的中间指令集”，JVM 才是真正落地到硬件的翻译官。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c0l2',
      chapter: 0,
      title: 'JDK、JRE、JVM 的关系',
      summary: '打开 JDK 1.8 安装目录就能亲眼看到三层套娃：JDK 包含开发工具与 JRE，JRE 包含核心类库与 JVM。',
      steps: [
        {
          id: 'c0l2-s1',
          type: 'goal',
          content: {
            text: '分清 JDK、JRE、JVM 这三层“俄罗斯套娃”各自装了什么，明白写代码装什么、线上服务器跑程序最低装什么。',
            checklist: [
              '能在脑子里画出 JDK ⊃ JRE ⊃ JVM 的包含关系',
              '知道 `javac` 和核心类库 `rt.jar` 分别住在哪个目录层级',
              '分清哪些报错发生在 `javac` 编译期，哪些信息来自 JVM 运行期',
            ],
          },
        },
        {
          id: 'c0l2-s2',
          type: 'concept',
          content: {
            title: '去 JDK 1.8 安装目录里看一眼“三层套娃”',
            paragraphs: [
              '刚学 Java 最容易被三个缩写绕晕。其实只要打开 **JDK 1.8** 的安装目录（比如 `jdk1.8.0_412/`），这三层关系在硬盘上摆得明明白白：',
              '最里面的一层是 **JVM（Java Virtual Machine，虚拟机）**：它是真正干活的执行引擎，负责把 `.class` 字节码读进内存、管理堆栈内存和垃圾回收（GC）、做 JIT 编译。但光有一个裸 JVM 连 `"Hello"` 都打不出来——因为 `String` 和 `System` 这些基础类不在引擎里。',
              '往外包一层就是安装目录里的 `jre/` 子文件夹，即 **JRE（Java Runtime Environment，运行环境）** = **JVM + Java SE 核心类库**（在 JDK 1.8 里就是大名鼎鼎的 `jre/lib/rt.jar`，里面塞满了 `String`、`Scanner`、`ArrayList` 等官方基础类）。一台服务器只要只跑编好的 `.jar` 包、不写代码，装个 JRE 就够了。',
              '最外层整个大目录就是 **JDK（Java Development Kit，开发工具包）** = **JRE + 开发与排障工具**（最外层 `bin/` 目录下的编译器 `javac`、打包工具 `jar`、文档工具 `javadoc`，以及排查线上故障必用的 `jstack`、`jmap`）。我们写代码开发，装的就是 JDK 1.8。',
            ],
            table: {
              headers: ['层级', '在 JDK 1.8 目录里能看到什么', '什么时候需要它'],
              rows: [
                ['JVM', '字节码执行引擎、GC 与内存管理（如 `server/jvm.dll` 或 `libjvm.so`）', '任何 Java 程序跑起来的底层心脏'],
                ['JRE', '`jre/` 子目录：JVM + 核心标准类库（`jre/lib/rt.jar` 等）', '只运行别人编译好的 `.class` / `.jar`'],
                ['JDK', '整个根目录：内含 `jre/` + `bin/javac`、`jar`、`jstack` 等工具', '写代码、编译项目、线上性能排障'],
              ],
            },
            note: '本课程全程以工业界应用最广的 **JDK 1.8（Java 8）** 为教学主线。顺带提一句：后来的高版本 Java 不再单独打独立的 JRE 安装包，但“JDK ⊃ JRE ⊃ JVM”的三层职责关系一点没变。',
          },
        },
        {
          id: 'c0l2-s3',
          type: 'concept',
          content: {
            title: '和 Go / Python 的工具链对照',
            paragraphs: [
              '写 Go 的同学习惯一个 `go` 命令包办一切，而且 `go build` 会把 Go runtime（调度器、GC）直接静态打包进生成的二进制文件里，所以扔到裸机上就能跑。',
              'Java 没有把几十兆的 JVM 和 `rt.jar` 塞进你的 `.class` 文件里，所以你的产物非常小巧（往往只有几 KB），代价是目标机器上必须预先装好 JRE 或 JDK。',
              '这和 Python 的部署体感更接近：目标机器上得先装好 CPython 解释器和标准库，你的业务代码才能跑起来。',
            ],
            table: {
              headers: ['角色', 'Java (JDK 1.8)', 'Go', 'Python'],
              rows: [
                ['编译器', 'JDK 里的 `javac`', '`go build`', '无独立显式编译器'],
                ['运行时引擎', 'JVM', 'Go runtime（直接打进二进制产物）', 'Python 解释器（如 CPython）'],
                ['官方标准库', 'JRE 里的 `rt.jar` 等核心类库', 'Go 标准库', 'Python 标准库'],
                ['服务器部署前提', '目标机需装有 JRE（或 JDK）', '通常无需安装 Go 环境', '目标机需装有对应版本解释器'],
              ],
            },
          },
        },
        {
          id: 'c0l2-s4',
          type: 'example',
          content: {
            intro: '一个例子看运行时怎么向 JVM 打听当前环境版本，另一个例子看 `javac` 在编译期会替你拦住什么错误。',
            scenarios: [
              {
                name: '场景 1：在运行期读取 JDK 1.8 / JVM 环境属性',
                code: `public class RuntimeInfo {
    public static void main(String[] args) {
        System.out.println(System.getProperty("java.version"));
        System.out.println(System.getProperty("java.vm.name"));
    }
}`,
                output: '1.8.0_412\nOpenJDK 64-Bit Server VM',
                lineNotes: {
                  1: '`public class RuntimeInfo`：公开类名与文件名 `RuntimeInfo.java` 保持一致。',
                  2: '标准入口方法。',
                  3: '`System.getProperty("java.version")`：向当前正在运行的 JVM 查询 Java 版本号，在 JDK 1.8 下会打印形如 `1.8.0_xxx`。',
                  4: '查询虚拟机具体实现名称（比如 HotSpot / OpenJDK 64-Bit Server VM），换一台机器跑可能会看到不同厂商的 JVM。',
                },
                takeaway: '**运行时感知**：字节码本身不绑定机器，程序跑起来后读到的系统属性，完全取决于当下承载它的那套 JRE / JVM。',
              },
              {
                name: '场景 2：编译期就会被 javac 拦住的类型错误',
                runnable: false,
                code: `public class CompileVsRun {
    public static void main(String[] args) {
        int number = "42";          // 编译错误：String 不能赋给 int
        System.out.println(number);
    }
}`,
                lineNotes: {
                  1: '演示编译期拦截的反例代码（无法通过编译）。',
                  2: '标准入口方法。',
                  3: '把字符串 `"42"` 直接塞给整数变量 `int`，`javac` 编译器当场报错拒绝生成 `.class`，压根到不了启动 JVM 那一步。',
                  4: '因为连 `.class` 都没造出来，这行代码永远没有机会被执行。',
                },
                takeaway: '**安检前置**：静态类型检查是 JDK 里 `javac` 的活；只有顺利通过语法与类型安检的代码，才拿得到进入 JVM 的门票。',
              },
            ],
          },
        },
        {
          id: 'c0l2-s5',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '一台服务器只安装了 JDK 1.8 的独立 JRE（没有安装完整 JDK），也能直接在上面用 `javac` 编译 `.java` 源码。',
            answer: false,
            explanation: '`javac` 是开发编译器，只存在于完整 JDK 的 `bin/` 目录里；纯 JRE 只有运行程序所需的 `java` 启动器、JVM 和核心类库，没法编译源码。',
          },
        },
        {
          id: 'c0l2-s6',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '把已经编译好的 `.class` 或 `.jar` 部署到机器上跑起来，最低需要安装 ___（填 JRE、JVM、JDK 之一）。',
            before: '最低需要：',
            after: '。',
            answers: ['JRE', 'JDK'],
            placeholder: 'JRE / JVM / JDK',
            explanation:
              '光有裸 JVM 缺了 `String`、`System` 等标准类库（`rt.jar`）是跑不起来的，最低得有 JRE（JVM + 标准类库）。如果装了更大的 JDK 当然也能跑，因为 JDK 里本来就自带了一整套 JRE。',
          },
        },
        {
          id: 'c0l2-s7',
          type: 'coding',
          content: {
            exerciseId: 'c0l2-component',
            task: '读入一个整数 code（1、2、3），输出对应层级的职责：1 → `JDK: development kit`，2 → `JRE: runtime environment`，3 → `JVM: virtual machine`，其他值统一输出 `unknown`。',
            io: `输入：一个整数
输出：对应的一行说明
样例：输入 2 → 输出 JRE: runtime environment
约束：只处理 1、2、3；其他值输出 unknown。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int code = scanner.nextInt();
        // 根据 code 输出对应说明
    }
}`,
            hints: [
              '从外到内三层套娃：1 是开发工具包 JDK，2 是运行环境 JRE，3 是虚拟机 JVM。',
              '用 `if (code == 1) ... else if (code == 2) ... else if (code == 3) ... else ...` 把分支写清楚。',
              '注意冒号后面的空格和大小写要与题目要求完全一致，最后用 `else` 兜底输出 `unknown`。',
            ],
            tests: [
              {
                label: 'JRE',
                kind: 'normal',
                stdin: '2\n',
                expectedStdout: 'JRE: runtime environment\n',
              },
              {
                label: '未知编号',
                kind: 'edge',
                stdin: '4\n',
                expectedStdout: 'unknown\n',
              },
              {
                label: 'JVM',
                kind: 'tricky',
                stdin: '3\n',
                expectedStdout: 'JVM: virtual machine\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int code = scanner.nextInt();
        if (code == 1) {
            System.out.println("JDK: development kit");
        } else if (code == 2) {
            System.out.println("JRE: runtime environment");
        } else if (code == 3) {
            System.out.println("JVM: virtual machine");
        } else {
            System.out.println("unknown");
        }
    }
}`,
            answerWhy:
              '用互斥的 `if / else if / else` 把 1、2、3 三个确定分支挨个匹配，所有不在预期内的数字统一掉进最后的 `else` 输出 `unknown`，干净且不漏边界。',
          },
        },
        {
          id: 'c0l2-s8',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**记住套娃公式**：`JDK = JRE + 开发排障工具（javac / jar / jstack）`，`JRE = JVM + 核心标准类库（rt.jar）`。',
              },
              {
                kind: 'general',
                text: '**编译归 javac，运行归 JVM**：类型写错在编译期就被 `javac` 拍死；空指针、数组越界则要等跑进 JVM 才会触发。',
              },
              {
                kind: 'scenario',
                text: '**装环境怎么选**：自己写代码和需要线上 `jstack` 查问题的机器直接装 JDK 1.8；纯粹跑程序的极简运行环境最低需要 JRE。',
              },
            ],
          },
        },
        {
          id: 'c0l2-s9',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '配环境变量时只装了独立 JRE，然后在终端敲 javac 报“找不到命令”',
                why: 'JRE 只管“运行”不管“编译”，里面只有 `java` 没有 `javac`。',
                right: '开发机请安装完整的 JDK 1.8，并把 `JAVA_HOME` 指到 JDK 根目录（而不是里面的 `jre` 子目录）。',
              },
              {
                wrong: '以为只要有裸 JVM 就能跑 Java 程序，不需要标准类库',
                why: '你写的每一句 `String`、`System.out`、`ArrayList` 全都住在 JRE 的核心类库（`rt.jar`）里，离开类库 JVM 寸步难行。',
                right: '运行 Java 程序的最小完整单元是 JRE（JVM + 核心类库）。',
              },
              {
                wrong: '以为 javac 是 JVM 肚子里的一个模块',
                why: '`javac` 是离线编译工具，把 `.class` 造出来之后它的使命就结束了；线上跑程序时 `javac` 完全不参与。',
                right: '开发构建阶段用 JDK 的 `javac` 产出字节码，线上运行阶段由 JVM 加载执行。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c0l3',
      chapter: 0,
      title: 'main 方法签名',
      summary: '拆解 public static void main(String[] args) 每一个词的来历，掌握启动参数 args 的正确读法。',
      steps: [
        {
          id: 'c0l3-s1',
          type: 'goal',
          content: {
            text: '不再死记硬背 `public static void main(String[] args)`，能讲明白为什么少写任何一个词 JVM 都进不去，也能安全读取 `args`。',
            checklist: [
              '说清楚 `public`、`static`、`void` 各自解决了 JVM 启动时的什么痛点',
              '记住 Java 的 `args[0]` 不包含程序名（别被 Go / Python 习惯带沟里）',
              '养成读 `args` 元素前先查 `args.length` 的肌肉记忆',
            ],
          },
        },
        {
          id: 'c0l3-s2',
          type: 'concept',
          content: {
            title: '为什么 Java 的入口方法要写这么长一串？',
            paragraphs: [
              '刚从 Go 的 `func main()` 或 Python 转过来时，看到 `public static void main(String[] args)` 往往觉得啰嗦。其实这四个部分每一个都是为了配合 JVM 的启动机制专门定下的规矩：',
              '1. **`public`（公开可见）**：JVM 在你的类外部去调用这个入口方法，如果藏起来不公开，JVM 就没权限敲门。',
              '2. **`static`（无需先造对象）**：程序刚启动那一下，内存里还没有创建任何对象。如果 `main` 不是 `static`，JVM 就得先帮你 `new` 一个对象出来——可万一你的类需要传参才能 `new` 呢？JVM 根本没法猜！标成 `static` 后，JVM 不用造对象就能直接按类名调用 `Main.main(...)`。',
              '3. **`void`（无返回值）**：跟 C 语言 `int main()` 用返回值当退出码不同，Java 的 `main` 跑完正常结束默认退出码就是 0；真要主动返回非零错误码给操作系统，调 `System.exit(1)`。',
              '4. **`String[] args`（命令行启动参数）**：跟在类名后面的启动参数会被 JVM 打包成一个字符串数组塞进来；哪怕一个参数都没传，JVM 也会给你一个长度为 `0` 的空数组（`new String[0]`），**绝对不会传 `null`**。',
            ],
            table: {
              headers: ['签名碎片', '给 JVM 解决什么问题', '漏写或改错会发生什么'],
              rows: [
                ['`public`', '允许 JVM 从类外部跨边界调用', '编译能过，但运行时报 `Main method not found`'],
                ['`static`', '无需先 `new` 实例就能直接进场', '运行时报 `Main method is not static`'],
                ['`void`', '约定不向 JVM 返回任何业务值', '签名对不上，JVM 拒认它是启动入口'],
                ['`String[] args`', '接收命令行传入的字符串数组', '参数类型改成别的就变成了普通重载方法，不是入口'],
              ],
            },
            note: '小贴士：参数写成可变参数 `String... args` 也能跑，因为在字节码层面 `String...` 和 `String[]` 完全是一回事；而变量名 `args` 只是习惯叫法，写成 `String[] argv` 也合法，但全行业都约定俗成写 `args`。',
          },
        },
        {
          id: 'c0l3-s3',
          type: 'concept',
          content: {
            title: '小心脚下：args 下标和 Go / Python 差了一位！',
            paragraphs: [
              '假设你在终端敲下 `java Main Java 1.8`：这里的 `Main` 是告诉 JVM“去加载哪个类”，它本身**不会**被塞进 `args` 数组里；真正进 `args` 的只有后面的 `"Java"` 和 `"1.8"`。',
              '写惯 Go 或 Python 的同学最容易在这里栽跟头：Go 的 `os.Args[0]` 是可执行文件路径，Python 的 `sys.argv[0]` 是脚本文件名，它们的业务参数都从下标 `1` 开始拿；而在 Java 里，**`args[0]` 上来就是第一个业务参数**！',
            ],
            table: {
              headers: ['对比项', 'Java', 'Go', 'Python'],
              rows: [
                ['第一个用户参数在哪', '`args[0]`', '`os.Args[1]`', '`sys.argv[1]`'],
                ['下标 0 是不是程序名', '不是（不含类名）', '是（`os.Args[0]`）', '是（`sys.argv[0]`）'],
                ['没传任何参数时的长度', '`args.length == 0`', '`len(os.Args) == 1`', '`len(sys.argv) == 1`'],
              ],
            },
          },
        },
        {
          id: 'c0l3-s4',
          type: 'example',
          content: {
            intro: '一个例子直接运行看看 `Java 1.8` 两个参数怎么进数组，另一个例子看没传参数时怎么安全兜底。',
            scenarios: [
              {
                name: '场景 1：遍历打印启动参数',
                args: ['Java', '1.8'],
                code: `public class ArgsDemo {
    public static void main(String[] args) {
        System.out.println("参数个数: " + args.length);
        for (int i = 0; i < args.length; i++) {
            System.out.println("args[" + i + "] = " + args[i]);
        }
    }
}`,
                output: '参数个数: 2\nargs[0] = Java\nargs[1] = 1.8',
                lineNotes: {
                  2: '本示例已预置启动参数 `Java 1.8`（等价于执行 `java ArgsDemo Java 1.8`），直接点运行就能看到输出。',
                  3: '`args.length` 拿数组长度——切记数组的 `length` 是字段，后面**没有括号 `()`**！',
                  4: '标准 `for` 循环从下标 `0` 扫到 `args.length - 1`；可以看到 `args[0]` 直接就是 `"Java"`。',
                  5: '按下标取出每个参数拼成字符串打印。',
                },
                takeaway:
                  '**下标从 0 起步**：Java 的 `args` 干干净净只装用户参数，第一个参数就是 `args[0]`，不用像 Go / Python 那样跳过下标 0。',
              },
              {
                name: '场景 2：没传参数时的防御式拦截',
                args: [],
                code: `public class NeedName {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println("请提供一个名字");
            return;
        }
        System.out.println("Hello, " + args[0]);
    }
}`,
                output: '请提供一个名字',
                lineNotes: {
                  3: '本示例默认不传启动参数（`args` 为空数组），`args.length == 0` 立刻把请求拦住，避免下面读 `args[0]` 触发数组越界异常。',
                  5: '在 `void` 方法里写 `return;` 表示当场结束 `main` 方法返回。',
                  7: '只有真的传了至少一个参数（例如 `java NeedName Ada`）才会走到这一行输出 `Hello, Ada`。',
                },
                takeaway: '**先验长度再取值**：读 `args[0]` 之前先看 `args.length`；空数组不是 `null`，写 `if (args != null)` 根本防不住越界！',
              },
            ],
          },
        },
        {
          id: 'c0l3-s5',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '补全 JVM 唯一认准的标准入口方法返回类型：',
            before: 'public static ',
            after: ' main(String[] args)',
            answers: ['void'],
            placeholder: '返回类型',
            explanation: 'Java 的入口 `main` 方法返回类型固定是 `void`；如果写成 `int main(...)`，编译虽不报错，但 JVM 启动时会直接报找不到入口方法。',
          },
        },
        {
          id: 'c0l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在命令行执行 `java Main Java 1.8` 时，`args[0]` 的值是 `"Main"`，`args.length` 的值是 `3`。',
            answer: false,
            explanation:
              '`Main` 是传给 `java` 命令的入口类名，不会进入 `args` 数组。实际传入 `args` 的只有 `"Java"` 和 `"1.8"`，因此 `args[0]` 是 `"Java"`，`args.length` 是 `2`。',
          },
        },
        {
          id: 'c0l3-s6',
          type: 'coding',
          content: {
            exerciseId: 'c0l3-args',
            task: '打印所有命令行参数的序号与值：每行格式为 `i=参数值`，`i` 从 0 开始。当没有传入任何参数时，输出一行 `no args`。',
            io: `输入：命令行参数（通过 args 传入，不是 Scanner 标准输入）
输出：每个参数一行 i=值；无参数时输出一行 no args
样例：参数 Java 1.8 → 两行：0=Java、1=1.8
约束：使用 args.length 判断是否为空。`,
            skeleton: `public class Main {
    public static void main(String[] args) {
        // 在这里判断并遍历输出 args
    }
}`,
            hints: [
              '查数组长度写 `args.length`（字段，不带括号），别写成字符串的 `length()`。',
              '先用 `if (args.length == 0)` 处理空参数情况：打印 `no args` 并 `return;`。',
              '再用 `for (int i = 0; i < args.length; i++)` 循环打印 `i + "=" + args[i]`。',
            ],
            tests: [
              {
                label: '两个参数',
                kind: 'normal',
                args: ['Java', '1.8'],
                expectedStdout: '0=Java\n1=1.8\n',
              },
              {
                label: '没有参数',
                kind: 'edge',
                args: [],
                expectedStdout: 'no args\n',
              },
              {
                label: '含空格与空字符串参数',
                kind: 'tricky',
                args: ['a b', ''],
                expectedStdout: '0=a b\n1=\n',
              },
            ],
            answer: `public class Main {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println("no args");
            return;
        }
        for (int i = 0; i < args.length; i++) {
            System.out.println(i + "=" + args[i]);
        }
    }
}`,
            answerWhy:
              '先用卫语句 `if (args.length == 0)` 兜住无参边界；非空时按下标循环，`i + "=" + args[i]` 会自动把整数 `i` 转成文本拼接，遇到空字符串 `""` 也能照常输出 `1=`。',
          },
        },
        {
          id: 'c0l3-s7',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**四个词各司其职**：`public` 给外部调用权限，`static` 免去实例化，返回 `void`，`String[] args` 接启动参数。',
              },
              {
                kind: 'general',
                text: '**args 两不沾**：既不包含类名（`args[0]` 就是第一个实参），也不会是 `null`（没传参时是长度为 0 的空数组）。',
              },
              {
                kind: 'general',
                text: '**别加冤枉括号**：数组查长度写 `args.length`（字段）；字符串查长度才写 `str.length()`（方法）。',
              },
              {
                kind: 'scenario',
                text: '**从 Go / Python 切过来的口诀**：拿第一个命令行参数，Go/Python 从 `[1]` 拿，Java 直接从 `[0]` 拿，拿之前先看 `.length > 0`。',
              },
            ],
          },
        },
        {
          id: 'c0l3-s8',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'public static void main(String args)',
                why: '少写了一对方括号 `[]`！这样写只是你自己定义的一个普通单字符串参数方法，JVM 启动时根本不认它。',
                right: 'public static void main(String[] args)',
              },
              {
                wrong: 'if (args != null) {\n    System.out.println(args[0]);\n}',
                why: '没传命令行参数时，JVM 传进来的是长度为 0 的空数组 `new String[0]`，`args != null` 永远为 true，下一行读 `args[0]` 照样炸 `ArrayIndexOutOfBoundsException`！',
                right: 'if (args.length > 0) {\n    System.out.println(args[0]);\n}',
              },
              {
                wrong: 'int count = args.length();',
                why: '把字符串的 `.length()` 方法套到数组头上了，`javac` 会直接报找不到 `length()` 方法。',
                right: 'int count = args.length;',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c0l4',
      chapter: 0,
      title: 'package 与 import',
      summary: 'package 用目录给类划定命名空间防止撞名；import 只是编译期的“省字别名”，既不拷贝代码也不拖慢运行。',
      steps: [
        {
          id: 'c0l4-s1',
          type: 'goal',
          content: {
            text: '弄明白项目大了以后 Java 怎么靠 `package` 管住成百上千个类不撞名，以及 `import` 在背后到底干了多简单的一件事。',
            checklist: [
              '看懂“全限定名 = 包名 + 类名”（如 `java.util.Scanner`）',
              '明白 `import` 只是让编译器认出简写类名，不会像 Python `import` 那样在导入时执行模块代码',
              '遇到两个同名类（如两个 `Date`）撞车时，知道怎么用全限定名化解',
            ],
          },
        },
        {
          id: 'c0l4-s2',
          type: 'concept',
          content: {
            title: 'package：给每个类办一张“带目录地址的身份证”',
            paragraphs: [
              '写小脚本时所有类扔一个文件夹没问题，但真实工程动辄几百个类——订单组写了个 `User`，权限组也写了个 `User`，标准库里既有 `java.util.Date` 又有 `java.sql.Date`，不划地盘肯定撞车。',
              'Java 用 `package` 划定命名空间，惯例是把公司域名倒过来写，比如文件开头第一行写 `package com.example.app;`。同时 Java 有个硬规矩：**包名必须跟磁盘目录层级严格对应**，这个 `Hello.java` 就得放在 `com/example/app/Hello.java` 路径下。',
              '加上包名之后，类的完整身份证号叫**全限定名（Fully Qualified Name）**，比如 `java.util.Scanner`。平时做单文件算法题或本课程在线练习时，不写 `package` 声明，类就待在**默认包（无名包）**里；但正式工程里一律要建包。',
            ],
            table: {
              headers: ['对比项', 'Java', 'Go', 'Python'],
              rows: [
                ['命名空间单位', '`package`（反向域名层级）', '`package`', '模块（`.py` 文件）与包（目录）'],
                ['目录绑定关系', '强绑定：包名每层点号对应一层目录', '同一目录下的文件归属同一个包', '文件路径直接决定模块导入路径'],
                ['不声明包名行不行', '语法允许（归入默认包，仅限小练习）', '不行，第一行必须写 `package xxx`', '天然以当前文件作为模块'],
              ],
            },
            note: '千万别把 Java 的 `import` 想复杂了：它既不像 C 语言的 `#include` 那样把别人源码文本复制进来，也不像 Python 的 `import` 那样在运行时去加载执行模块——它纯粹是给 `javac` 编译器看的一张“简写对照表”，告诉你代码里写 `Scanner` 时其实指的是 `java.util.Scanner`。',
          },
        },
        {
          id: 'c0l4-s3',
          type: 'concept',
          content: {
            title: 'import 的写法与撞名解法',
            paragraphs: [
              '**按类精确导入（最推荐）**：`import java.util.Scanner;`，写清楚用到了谁，读代码的人一眼就能看明白依赖来源。',
              '**按需通配导入**：`import java.util.*;`，把 `java.util` 这一层包里的类按需引入。注意两点：第一，因为只是编译期查名字，写 `*` **完全不会拖慢运行时速度，也不会多占内存**；第二，这个 `*` **不递归子包**——`java.util.concurrent` 子包里的类还是得单独 `import`。',
              '**免导入特权包**：`java.lang` 包里的核心家当（`String`、`System`、`Math`、`Integer` 等）编译器默认自动帮你导好了，不用手动写 `import java.lang.String;`。',
              '**同名类撞车怎么办**：如果同一个文件里同时要用 `java.util.Date` 和 `java.sql.Date`，只能 `import` 其中一个，另一个在代码里老老实实写出全限定名 `java.sql.Date`。',
            ],
            table: {
              headers: ['写法', '效果', '工程建议'],
              rows: [
                ['`import java.util.Scanner;`', '精确引入单个类的简写名', '首选写法，来源一目了然'],
                ['`import java.util.*;`', '引入当前包下所有类（不含子包）', '少用，导入多个 `*` 容易引发同名类冲突'],
                ['`java.sql.Date d = ...;`', '不靠 import，直接写全限定名', '专门用来破解两个同名类撞车的场面'],
              ],
            },
          },
        },
        {
          id: 'c0l4-s4',
          type: 'example',
          content: {
            intro: '一个例子看日常用 `import` 省掉包名前缀，另一个例子看两个 `Date` 撞名时怎么靠全限定名全身而退。',
            scenarios: [
              {
                name: '场景 1：用 import 简化标准库类名',
                stdin: 'hello\n',
                code: `import java.util.Scanner;

public class ImportDemo {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String line = scanner.nextLine();
        System.out.println(line.toUpperCase());
    }
}`,
                output: 'HELLO',
                lineNotes: {
                  1: '告诉编译器：本文件里凡是写 `Scanner` 的地方，指的都是 `java.util.Scanner`。位置必须在 `package`（若有）之后、`class` 之前。',
                  3: '本示例已预置标准输入 `hello`，直接点运行就能看到转大写后的结果。',
                  5: '有了第 1 行的 `import`，这里就不用啰嗦地写 `java.util.Scanner scanner = new java.util.Scanner(...)` 了。',
                  6: '`String` 来自 `java.lang` 包，天然免 `import`。',
                  7: '`System` 同样来自 `java.lang`；`toUpperCase()` 生成全大写的新字符串。',
                },
                takeaway: '**编译期语法糖**：`import` 只帮你在源码里少敲包名前缀，编出来的 `.class` 字节码里记录的统统都是完整的全限定名。',
              },
              {
                name: '场景 2：两个同名 Date 类同台时用全限定名破局',
                code: `import java.util.Date;

public class DateConflict {
    public static void main(String[] args) {
        Date utilDate = new Date();
        java.sql.Date sqlDate = new java.sql.Date(0L);
        System.out.println(utilDate.getClass().getName());
        System.out.println(sqlDate.getClass().getName());
    }
}`,
                output: 'java.util.Date\njava.sql.Date',
                lineNotes: {
                  1: '把简写名 `Date` 的名额分配给了 `java.util.Date`；此时就不能再写 `import java.sql.Date;` 了，否则编译器不知道 `Date` 指谁。',
                  5: '直接写 `Date`，编译器按第 1 行的约定解析为 `java.util.Date`。',
                  6: '第二个 `Date` 直接亮出全限定名 `java.sql.Date`，彻底绕开名字冲突；`0L` 表示长整型毫秒时间戳 0。',
                  7: '`getClass().getName()` 在运行期打印对象真实的完整身份证号（全限定名）。',
                },
                takeaway:
                  '**撞名不慌**：一个文件里只能有一个类独占简写名，剩下的同名类直接写全限定名就能和平共处。',
              },
            ],
          },
        },
        {
          id: 'c0l4-s5',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '关于 `import java.util.*;`，下面哪种说法是对的？',
            options: [
              '按需引入 `java.util` 包下的类，但不会连带引入 `java.util.concurrent` 等子包',
              '会把 `java.util` 包下所有类的字节码打包复制进当前 `.class` 文件，导致体积暴涨',
              '会在程序刚启动时一口气把 `java.util` 里的几百个类全部加载进 JVM 内存',
              '写了这句之后，`java.lang` 包里的 `String` 就必须手动 `import` 才能用了',
            ],
            answerIndex: 0,
            explanation:
              '`import xxx.*;` 只对编译器查表生效：既不复制字节码，也不提前加载未用到的类，同时它只管 `java.util` 这一层目录，子包 `java.util.concurrent` 不在覆盖范围内。',
          },
        },
        {
          id: 'c0l4-quiz2',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '把一个同时带有包声明、类导入和入口方法的 Java 源文件按从顶到底的合法语法顺序排好：',
            lines: [
              'package com.example.demo;',
              'import java.util.Scanner;',
              'public class App {',
              '    public static void main(String[] args) { }',
              '} // App 类结束',
            ],
            explanation:
              'Java 源文件的铁律顺序是：`package` 声明必须在最顶上第一条（注释除外）→ 紧接着写所有的 `import` → 最后才是 `class` 类定义与里面的方法。把 `import` 写到 `package` 前面会直接编译报错。',
          },
        },
        {
          id: 'c0l4-s6',
          type: 'coding',
          content: {
            exerciseId: 'c0l4-scanner',
            task: '使用 `java.util.Scanner` 读入两个整数（它们可能在同一行用空格隔开，也可能分在两行），输出它们的和。',
            io: `输入：两个整数，以空格或换行分隔
输出：一个整数（两数之和）
样例：输入 "3 5" → 输出 8
约束：使用 java.util.Scanner；不要假设输入一定分两行。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // 读取两个整数并输出它们的和
    }
}`,
            hints: [
              '`Scanner.nextInt()` 会自动跳过空格、Tab 和换行符去抓下一个整数，所以同行或分行输入都能通吃。',
              '连续调用两次 `scanner.nextInt()` 分别存进 `int a` 和 `int b`。',
              '直接用 `System.out.println(a + b);` 打印结果。',
            ],
            tests: [
              {
                label: '同一行输入',
                kind: 'normal',
                stdin: '3 5\n',
                expectedStdout: '8\n',
              },
              {
                label: 'int 极值相加',
                kind: 'edge',
                stdin: '-2147483648 2147483647\n',
                expectedStdout: '-1\n',
              },
              {
                label: '分两行输入',
                kind: 'tricky',
                stdin: '3\n5\n',
                expectedStdout: '8\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        System.out.println(a + b);
    }
}`,
            answerWhy:
              '`nextInt()` 按空白字符（空格、换行都算）切词读整数，天然兼容单行和多行输入；因为开头已经 `import java.util.Scanner;`，代码里直接用简写名 `Scanner` 即可。',
          },
        },
        {
          id: 'c0l4-s7',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**package 定户口，import 起外号**：`package` 决定类的全限定名与磁盘目录结构；`import` 只帮你在源码里省掉包名前缀。',
              },
              {
                kind: 'general',
                text: '**三个省心常识**：`java.lang` 自动免导；同包下的类互相访问免导；`import xxx.*;` 不递归子包也不拖慢运行。',
              },
              {
                kind: 'general',
                text: '**文件顶部排版顺序**：先 `package`（最多一句且居首）→ 再 `import`（可多句）→ 最后 `class` 声明。',
              },
              {
                kind: 'scenario',
                text: '**刷题 vs 做项目的切换**：在线评测和单文件小练习不写 `package`（直接用默认包 `class Main`）；一进真实工程，先把反向域名包结构建好。',
              },
            ],
          },
        },
        {
          id: 'c0l4-s8',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'import java.util.Scanner;\npackage com.example;',
                why: '把顺序写反了！`package` 必须是文件里除注释外的第一条语句，写在 `import` 下面会直接编译失败。',
                right: 'package com.example;\nimport java.util.Scanner;',
              },
              {
                wrong: '写了 import java.util.*; 就以为能直接用 CountDownLatch',
                why: '`CountDownLatch` 住在子包 `java.util.concurrent` 里，而 `*` 通配符只管 `java.util` 本层，绝不往下递归。',
                right: '需要子包里的类时单独写：import java.util.concurrent.CountDownLatch;',
              },
              {
                wrong: '在线练习题开头手滑加上了 package com.test;',
                why: '加上 `package` 后类的全限定名就不再是 `Main` 而是 `com.test.Main`，而且目录层级对不上会导致评测环境拒绝或找不到主类。',
                right: '单文件在线练习一律省略 `package`，直接从 `import` 或 `public class Main` 开始写。',
              },
            ],
          },
        },
      ],
    },
  ],
}

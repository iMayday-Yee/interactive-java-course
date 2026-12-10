import type { Chapter } from '../../types/content'

export const chapter14: Chapter = {
  id: 'chapter-14',
  number: 14,
  title: 'JVM 与内存（JDK 1.8）',
  subtitle: '方法跑在各自私有的栈帧办公桌上，new 出来的对象住在全员共享的堆仓库里，类的图纸存在 JDK 1.8 的元空间（Metaspace）中。',
  lessons: [
    {
      id: 'c14l1',
      chapter: 14,
      title: '栈、堆与 JDK 1.8 元空间（Metaspace）',
      summary: '判断一个变量住在哪，别看它是 int 还是对象，要看它声明在“方法里面（栈帧）”还是“对象肚子里面（随对象住堆）”。',
      steps: [
        {
          id: 'c14l1-s1',
          type: 'goal',
          content: {
            text: '在脑子里画清 **JDK 1.8** 运行时的三大核心内存分区（虚拟机栈、堆、元空间），准确判断任何变量与对象的落脚点，看懂垃圾回收（GC）按“有没有人牵着线”回收的原理。',
            checklist: [
              '分清线程私有的栈（Stack）与全线程共享的堆（Heap）',
              '知道 JDK 1.8 用本地内存实现的“元空间（Metaspace）”取代了老版本的永久代',
              '明白 GC 看的是“可达性”而不是“方法一结束对象就立刻消失”',
            ],
          },
        },
        {
          id: 'c14l1-s2',
          type: 'concept',
          content: {
            title: '办公桌（栈帧）、大仓库（堆）与图纸档案室（元空间）',
            paragraphs: [
              '把前面 13 章的知识串起来，现在来看 **JDK 1.8** 运行起来时内存里到底是怎么分工的——你只需要记住三个地方：',
              '① **虚拟机栈（Stack · 每个线程各自私有一摞办公桌）**：每调用一个方法，JVM 就在当前线程的栈顶压上一张新办公桌（叫**栈帧 Stack Frame**），专门放这个方法里的**局部变量**（如果是局部基本类型 `int a = 7`，数字 `7` 直接写在桌面上；如果是局部引用变量 `Point p`，桌面上只放一张写着堆地址的门牌号纸条）。方法一旦 `return` 结束，这张办公桌连同桌面上的局部变量**当场撤走清空**！因为每个线程各用各的栈，所以局部变量天生没有多线程争抢问题。',
              '② **堆（Heap · 所有线程共用的中央大仓库）**：凡是用 **`new` 造出来的所有对象和所有数组**（哪怕是基本类型数组 `new int[10]`！），统统住进堆仓库里；对象肚子里的**实例字段**（哪怕是 `int x`）也跟着对象一起住在堆里！注意在 **JDK 1.8** 中，**字符串常量池和类的静态变量引用也都住在堆里**。堆里的东西不用你像 C 语言那样手动 `free`，后台的**垃圾回收器（GC）**会定期巡逻：从栈和静态变量这些起点（`GC Roots`）顺藤摸瓜，发现哪件货物再也没有任何纸条牵着它了（不可达），就自动扫走腾地方！',
              '③ **元空间（Metaspace · JDK 1.8 的图纸档案室）**：类的字节码结构、方法定义等“类元数据”放在哪？在老旧的 JDK 1.7 及以前叫“永久代（PermGen）”，挤在固定小空间里动不动就撑爆；**从 JDK 1.8 开始，官方彻底移除了永久代，改用直接挂在操作系统本地内存（Native Memory）上的「元空间（Metaspace）」**！后面学 Spring / CGLIB 动态生成大量代理类时，正是元空间在装这些动态类的图纸。',
            ],
            table: {
              headers: ['代码里的东西', '在 JDK 1.8 里住哪儿', '什么时候生、什么时候灭'],
              rows: [
                ['方法内的局部基本类型 `int local = 7;`', '**虚拟机栈**（当前栈帧）', '调方法时入栈，方法结束瞬间销毁'],
                ['方法内的局部引用变量 `Point p` 本身', '**虚拟机栈**（存门牌号地址）', '方法结束纸条销毁（它指的堆对象未必立刻销毁）'],
                ['`new Point(42)` 对象 & 它的字段 `p.x`', '**堆（Heap）**', '`new` 时分配，没有任何引用可达后由 **GC** 回收'],
                ['任何数组 `new int[3]` / `new String[5]`', '**堆（Heap）**（数组也是对象！）', '同上，归堆与 GC 管理'],
                ['字符串常量池 `"hello"`', '**堆（Heap）**（JDK 7/8 早已迁入堆）', '随堆统一管理，可被 GC 清理无用字符串'],
                ['类的定义结构、方法字节码信息', '**元空间（Metaspace，本地内存）**', '类加载时登记，类加载器卸载时才释放'],
              ],
            },
            note: '区分一个 `int` 在栈还是在堆，别背“基本类型在栈”这种半截错话！只看**声明在哪**：写在方法体里的局部变量 `int a` 在**栈帧**；写在 `class Point { int x; }` 里的成员变量 `x` 跟着 `Point` 对象住在**堆**里！',
          },
        },
        {
          id: 'c14l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：方法退栈了，为什么 return 出来的堆对象还活得好好的？',
                code: `class Point {
    int x;

    Point(int x) {
        this.x = x;
    }
}

public class EscapeStackDemo {
    static Point createPoint() {
        int temp = 40 + 2;
        Point p = new Point(temp);
        return p;
    }

    public static void main(String[] args) {
        Point mainRef = createPoint();
        System.out.println(mainRef.x);
    }
}`,
                output: '42',
                lineNotes: {
                  11: '局部变量 `temp` 和纸条 `p` 在 `createPoint` 的栈帧上。',
                  12: '`new Point(42)` 把真对象盖在了共享的**堆**里。',
                  13: '`return p;` 把门牌号复印了一份交回给 `main` 的 `mainRef`，随后 `createPoint` 栈帧立即销毁！',
                  18: '虽然 `createPoint` 的栈帧没了，但堆里的 `Point` 对象被 `mainRef` 稳稳牵着（可达），GC 绝不会收走它，安全读出 `42`！（对比 C 语言返回局部栈变量地址会变成悬垂野指针，Java 内存模型安全太多了！）',
                },
                takeaway: '**理解 GC 可达性**：堆对象的寿命跟“造它的那个方法退没退出”无关，只看**现在还有没有活着的引用牵着它**。',
              },
              {
                name: '场景 2：二维数组在堆里其实是“一串一维数组对象”',
                code: `public class GridHeapDemo {
    public static void main(String[] args) {
        int[][] grid = new int[2][3];
        grid[0][1] = 99;
        System.out.println("外层行数=" + grid.length);
        System.out.println("第0行长度=" + grid[0].length + ", 值=" + grid[0][1]);
    }
}`,
                output: '外层行数=2\n第0行长度=3, 值=99',
                lineNotes: {
                  3: '`new int[2][3]` 在堆上其实造了 **3 个数组对象**：1 个长度为 2 的外层 `int[][]` 数组，里面装着 2 张门牌号，分别指向堆上 2 个长度为 3 的 `int[]` 子数组！',
                  6: '栈上的 `grid` 先找到外层数组第 0 格，再顺着引用找到子数组第 1 格读出 `99`。',
                },
                takeaway: '**Java 没有C那种连续二维扁平块**：Java 的 `int[][]` 是“数组的数组”，甚至每一行的子数组长度都可以不一样（锯齿数组）。',
              },
            ],
          },
        },
        {
          id: 'c14l1-lab',
          type: 'lab',
          content: {
            labId: 'stack-heap-pass',
            title: '栈帧与堆对象生命周期步进器',
            intro: '单步执行方法压栈与弹栈过程，直观观察栈帧上的局部变量何时诞生销毁、堆上的对象何时变成无人引用的待回收垃圾。',
          },
        },
        {
          id: 'c14l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在 `class Order { int amount = 100; }` 中，执行 `Order o = new Order();` 后，引用变量 `o`、对象 `new Order()` 以及字段 `amount` 分别存在哪里？',
            options: [
              '全都在栈上',
              '`o` 和 `amount` 在栈上（因为 `amount` 是 `int`），`Order` 空壳在堆上',
              '局部变量 `o` 在栈帧上；`Order` 对象连同它内部的 `int amount` 字段一起住在**堆**上',
              '全都在元空间（Metaspace）',
            ],
            answerIndex: 2,
            explanation: '破除“只要是 `int` 就在栈上”的死记硬背！`amount` 是对象的实例字段，随对象一起分配在堆内存中；只有方法内声明的局部变量 `o` 在当前栈帧中。',
          },
        },
        {
          id: 'c14l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '从 JDK 1.8 开始，HotSpot JVM 彻底移除了老版本的永久代（PermGen），改用基于本地内存的什么区域来存放类的元数据信息（填中文名或英文名均可）？',
            answers: ['元空间', 'Metaspace', 'metaspace'],
            placeholder: '例如：元空间 或 Metaspace',
            explanation: 'JDK 1.8 标志性变革之一就是用 **元空间（Metaspace）** 替代了永久代（PermGen），默认不再受狭小的固定 `-XX:MaxPermSize` 限制（生产环境仍建议配 `-XX:MaxMetaspaceSize` 做安全兜底）。',
          },
        },
        {
          id: 'c14l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c14l1-arrays',
            task: '读入行数 `n` 与列数 `m`，在堆上创建 `new int[n][m]` 二维数组，计算总元素个数与这些 `int` 元素本身占用的字节数（每个 `int` 固定 4 字节，注意用 `long` 防溢出），按格式输出。',
            io: `输入：两个非负整数 n、m
输出：elements:<总元素数> bytes:<总元素数*4>
样例：输入 2 3 → 输出 elements:6 bytes:24
约束：实际创建 int[n][m]；乘法用 long 防止大数溢出。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int m = scanner.nextInt();
        int[][] grid = new int[n][m];
        // 计算总元素数与字节数（每个 int 4 字节）并按格式输出
    }
}`,
            hints: [
              '概念回顾：Java 的 `int` 在任何 32/64 位平台上永远固定占 **4 字节**。',
              '解题方向：先把 `n` 强转为 `(long) n * m` 得到 `elements`，再乘 `4L` 得到字节数。',
              '输出格式：`"elements:" + elements + " bytes:" + (elements * 4)`。',
            ],
            tests: [
              {
                label: '两行三列',
                kind: 'normal',
                stdin: '2 3\n',
                expectedStdout: 'elements:6 bytes:24\n',
              },
              {
                label: '单元素网格',
                kind: 'edge',
                stdin: '1 1\n',
                expectedStdout: 'elements:1 bytes:4\n',
              },
              {
                label: '0 行空数组',
                kind: 'tricky',
                stdin: '0 5\n',
                expectedStdout: 'elements:0 bytes:0\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int m = scanner.nextInt();
        int[][] grid = new int[n][m];
        long elements = (long) grid.length * m;
        System.out.println("elements:" + elements + " bytes:" + (elements * 4));
    }
}`,
            answerWhy:
              '`new int[n][m]` 在堆上分配数组结构，每个 `int` 元素占 4 字节；先强转 `(long)` 再相乘是避免两个 `int` 相乘溢出的标准好习惯。',
          },
        },
        {
          id: 'c14l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**三区定位口诀**：线程调用与局部变量看**栈帧**，`new` 出来的对象与数组看**堆**，类的字节码图纸看 **JDK 1.8 元空间（Metaspace）**。',
              },
              {
                kind: 'general',
                text: '**字段跟着宿主走**：基本类型写方法里就在栈上，写类里面当成员字段就跟着对象住在堆上。',
              },
              {
                kind: 'general',
                text: '**GC 认链不认栈**：方法退出只销毁栈帧上的局部引用纸条；堆对象只要还被任何活引用链牵着就继续存活，断链后等待 GC 异步回收。',
              },
              {
                kind: 'scenario',
                text: '`createPoint` 证明了堆对象可以安全跨方法返回；二维数组揭示了引用层层指向堆内子数组的真实结构。',
              },
            ],
          },
        },
        {
          id: 'c14l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '// 面试/学习背错老黄历：\n“在 JDK 1.8 里，字符串常量池还在永久代（PermGen）里。”',
                why: '永久代在 JDK 1.8 已经被彻底砍掉了！类元数据去了**元空间（Metaspace）**，而字符串常量池早在 JDK 1.7 就搬进**堆（Heap）**里了！',
                right: '准确表述：JDK 1.8 类元数据在元空间，字符串常量池在堆中。',
              },
              {
                wrong: 'private static final Map<String, Object> CACHE = new HashMap<>();\n// 往静态 Map 里不停 put 几百万条会话数据却从不清理！',
                why: '`static` 变量是 GC Roots 常驻起点，被它一直拽着的对象 GC 永远不敢收，迟早把整个堆撑死（**内存泄漏 Memory Leak**）！',
                right: '本地缓存必须设容量上限或过期淘汰策略（如 Caffeine / Guava Cache）。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c14l2',
      chapter: 14,
      title: 'OutOfMemoryError 与 StackOverflowError',
      summary: '仓库塞满了叫 OutOfMemoryError（堆爆了），办公桌叠太高塌了叫 StackOverflowError（递归没刹车把栈撑爆了）。',
      steps: [
        {
          id: 'c14l2-s1',
          type: 'goal',
          content: {
            text: '看到线上报 `OutOfMemoryError`（OOM）或 `StackOverflowError`（SOE）时不再慌张，三秒锁定是堆出了问题还是调用栈出了问题，掌握正确的排查与预防手段。',
            checklist: [
              '一眼区分堆内存耗尽（OOM）与线程调用栈溢出（StackOverflowError）',
              '认识 JVM 常用内存参数 -Xmx（最大堆）与 -Xss（单线程栈大小）',
              '写出带严密终止条件的安全递归，或将深层递归改写为循环迭代',
            ],
          },
        },
        {
          id: 'c14l2-s2',
          type: 'concept',
          content: {
            title: '仓库爆仓 vs 办公桌叠塌：两大内存崩溃现场',
            paragraphs: [
              '上一节认识了堆仓库和栈办公桌，当这两块地方不够用时，JVM 就会分别抛出两个继承自 `Error` 的致命错误：',
              '① **`StackOverflowError`（栈溢出 · 办公桌叠到了天花板）**：每次方法调方法，线程栈上就多叠一张栈帧办公桌。默认一个线程栈大约 `1MB`（能叠几千到一万多层）。如果你写了个**忘了写出口（或出口条件永远凑不上）的递归**，或者**A 调 B、B 又调 A**（比如两个对象在 `toString()` 里互相打印对方！），眨眼间叠出上万层栈帧，立刻炸出 `StackOverflowError`！报错堆栈非常明显：同一行代码密密麻麻重复刷屏。',
              '② **`OutOfMemoryError: Java heap space`（堆内存溢出，简称 OOM · 仓库彻底塞满了）**：当你想 `new` 新对象时，GC 拼命把仓库里没用的垃圾全扫了一遍，腾出来的地儿还是装不下，就报 OOM！常见元凶就三类：**一口气吞大象**（比如 `SELECT *` 一次从数据库查出 200 万行进 `List`，或 `Files.readAllBytes` 读 4GB 文件）、**只进不出的内存泄漏**（静态 `Map` 无限攒数据、流/连接没关）、或者单纯是启动时给的堆上限太小（用 `-Xmx512m` / `-Xmx2g` 设定最大堆）。',
            ],
            table: {
              headers: ['崩溃类型', '哪块内存炸了', '关联 JVM 参数', '90% 的真实祸首与解法'],
              rows: [
                ['`StackOverflowError`', '**虚拟机栈**（单线程调用深度超限）', '`-Xss`（默认约 `1m`）', '无限递归、`toString`/JSON 双向循环引用 → **修终止条件或改 `while` 循环**'],
                ['`OutOfMemoryError: Java heap space`', '**堆（Heap）**（存活对象占满）', '`-Xms`（初始堆）/ `-Xmx`（最大堆）', '不分页全表拉取、大文件全量读入、静态集合只塞不删 → **分页/流式处理 + 查引用泄漏**'],
                ['`OutOfMemoryError: Metaspace`', '**元空间**（JDK 1.8 类元数据区）', '`-XX:MaxMetaspaceSize`', '运行时无限动态生成新类且不卸载'],
              ],
            },
            note: '线上运维黄金参数：启动 JDK 1.8 服务时加上 **`-XX:+HeapDumpOnOutOfMemoryError`**，万一真发生 OOM，JVM 会自动把临死前的堆内存快照（`.hprof` 文件）存下来，拿 MAT / VisualVM 打开一眼就能看到是谁占了 90% 的内存！',
          },
        },
        {
          id: 'c14l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：复现无限递归触发 StackOverflowError（用计数看清栈极限）',
                code: `public class StackLimitDemo {
    static int depth = 0;

    static void dive() {
        depth++;
        dive();
    }

    public static void main(String[] args) {
        try {
            dive();
        } catch (StackOverflowError e) {
            System.out.println("栈在深度约 " + depth + " 层时溢出");
        }
    }
}`,
                output: '栈在深度约 10000+ 层时溢出',
                lineNotes: {
                  6: '没有任何 `if` 刹车条件，`dive()` 死循环调自己，每调一次压入一张新栈帧。',
                  12: '注：**这里 `catch (StackOverflowError)` 纯属为了教学演示打印层数**！真实业务代码里绝不要去 `catch` 并吞掉 `Error`！',
                },
                takeaway: '**识别特征**：日志里只要看到 `StackOverflowError` 紧跟着同一两行代码循环重复几百行，直接去查那一行的递归出口或双向互相调用！',
              },
              {
                name: '场景 2：把深层递归改写成稳如磐石的循环迭代（永不爆栈）',
                code: `public class SafeIterationDemo {
    static long sumUpTo(long n) {
        long total = 0;
        for (long i = 1; i <= n; i++) {
            total += i;
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println(sumUpTo(100_000L));
    }
}`,
                output: '5000050000',
                lineNotes: {
                  2: '如果用递归算 `sumUpTo(100_000)`，要压 10 万层栈帧，在默认 `-Xss1m` 下早就炸 `StackOverflowError` 了！',
                  4: '改成普通 `for` 循环后，全程都在 `sumUpTo` **同一张栈帧**里原地更新两个局部变量，哪怕循环 10 亿次也只占几十个字节栈空间！',
                },
                takeaway: '**工程铁律**：Java 编译器**没有**尾递归自动消除优化！只要输入规模 `n` 可能上万，一律写 `for / while` 循环（或自建 `ArrayDeque` 显式栈），别用方法递归。',
              },
            ],
          },
        },
        {
          id: 'c14l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '线上订单导出接口一被调用就报 `java.lang.OutOfMemoryError: Java heap space`，查看代码发现写了 `List<Order> all = orderDao.findAll();` 一次性查出了 300 万条订单对象。最治本的改法是？',
            options: [
              '在代码外层包一个 `try { ... } catch (Exception e) {}` 忽略它',
              '把线程栈参数 `-Xss` 从 `1m` 调大到 `64m`',
              '改为**分页分批查询（如每次查 1000 条写出到输出流后立刻释放）或流式游标读取**，让堆里同时只驻留一小批对象',
              '把方法改成 `synchronized`',
            ],
            answerIndex: 2,
            explanation: '首先 `OOM` 是 `Error`，`catch (Exception)` 根本抓不住；其次 `-Xss` 管的是线程栈不是堆；一味调大 `-Xmx` 也扛不住数据继续涨或两个人同时点导出。分批/流式处理把内存占用从 `O(N)` 降为固定常数级才是治本之道！',
          },
        },
        {
          id: 'c14l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '实体类 `Order` 的 `toString()` 里打印了关联的 `user`，而 `User` 的 `toString()` 里又打印了该用户的 `orders` 列表——这种双向互相调用一旦触发 `toString()` 就会导致 `StackOverflowError`。',
            answer: true,
            explanation: '这是后面写 Spring / ORM 双向关联实体（包括 Lombok `@Data/@ToString` 或 Jackson JSON 双向序列化）时**最高频的生产事故之一**！`Order.toString -> User.toString -> Order.toString ...` 瞬间无线套娃爆栈！双向关联时一定要在其中一侧排除循环字段。',
          },
        },
        {
          id: 'c14l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c14l2-recursion',
            task: '读入整数 `n`（`1 ≤ n ≤ 1000`），编写带明确基准终止条件的递归方法 `sum(int n)` 计算 `1 + 2 + ... + n`，输出 `sum:<结果> depth:<n>`。',
            io: `输入：一个正整数 n（1 ≤ n ≤ 1000）
输出：sum:<求和结果> depth:<n>
样例：输入 10 → 输出 sum:55 depth:10
约束：使用递归实现 sum(int n)，确保终止条件严密不会爆栈。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static int sum(int n) {
        // 1. 基准终止条件（例如 n <= 0 时返回 0）
        // 2. 向终止条件推进：n + sum(n - 1)
        return 0;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        System.out.println("sum:" + sum(n) + " depth:" + n);
    }
}`,
            hints: [
              '概念回顾：安全递归必须具备两要素——**明确的停止出口** + **每一步参数都离出口更近**。',
              '解题方向：当 `n <= 0` 时直接 `return 0;`（写 `<= 0` 比只写 `== 0` 更抗意外负数输入！）；否则 `return n + sum(n - 1);`。',
              '关键检查：本题 `n ≤ 1000`，1000 层栈帧在 `-Xss1m` 内完全安全。',
            ],
            tests: [
              {
                label: '10 层递归',
                kind: 'normal',
                stdin: '10\n',
                expectedStdout: 'sum:55 depth:10\n',
              },
              {
                label: '最小边界 1 层',
                kind: 'edge',
                stdin: '1\n',
                expectedStdout: 'sum:1 depth:1\n',
              },
              {
                label: '1000 层深度',
                kind: 'tricky',
                stdin: '1000\n',
                expectedStdout: 'sum:500500 depth:1000\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static int sum(int n) {
        if (n <= 0) {
            return 0;
        }
        return n + sum(n - 1);
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        System.out.println("sum:" + sum(n) + " depth:" + n);
    }
}`,
            answerWhy:
              '`if (n <= 0) return 0;` 稳稳托住递归底部，每次 `n - 1` 严格收敛；压栈到最底端后逐层返回累加，栈帧随之依次弹出释放。',
          },
        },
        {
          id: 'c14l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**对症查根因**：报 `StackOverflowError` 去查无线递归和双向 `toString`/序列化死循环；报 `OutOfMemoryError: Java heap space` 去查全表不分页查询、大文件全量读入和静态缓存泄漏。',
              },
              {
                kind: 'general',
                text: '**Java 无尾递归优化**：层数可控的树结构（如目录树、AST 几十层）适合用递归；层数随用户数据线性增长（可能上万层）必须改写为循环迭代。',
              },
              {
                kind: 'general',
                text: '**记住两对核心 JVM 参数**：`-Xms / -Xmx` 控堆大小，`-Xss` 控单线程栈大小，外加 `-XX:+HeapDumpOnOutOfMemoryError` 留存 OOM 案发现场。',
              },
              {
                kind: 'scenario',
                text: '至此，Java 1.8 语言核心与 JVM 底层地基已全部打牢——下一章起，我们正式迈进企业级开发的灵魂领地：**反射、动态代理、Spring 与 Spring Boot 实战**！',
              },
            ],
          },
        },
        {
          id: 'c14l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'static int sum(int n) {\n    if (n == 1) return 1;\n    return n + sum(n - 1);\n}\n// 一旦有人传入 sum(0) 或 sum(-1)，瞬间绕过 == 1 无限往负数钻直到爆栈！',
                why: '终止条件只拦了单点 `== 1`，边界值 `0` 直接穿透防线一路减到爆栈。',
                right: '边界防守用范围判断：`if (n <= 1) return Math.max(0, n);`。',
              },
              {
                wrong: '遇到 OOM 啥也不查，只是一味把 -Xmx 从 2G 改到 8G、16G。',
                why: '如果是静态 `Map` 内存泄漏，调大 4 倍堆内存只是把崩溃时间从“每周二崩”推迟到“每月底崩”，而且 Full GC 停顿时间会更长！',
                right: '导出 Heap Dump 分析到底是什么类的实例占满了堆，切断无用引用链或改流式分页。',
              },
            ],
          },
        },
      ],
    },
  ],
}

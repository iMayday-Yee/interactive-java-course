import type { Chapter } from '../../types/content'

export const chapter02: Chapter = {
  id: 'chapter-2',
  number: 2,
  title: 'String 与包装类',
  subtitle: '字符串为什么改不动、== 和 equals 到底比什么、Integer 超过 127 为什么突然翻车——这些都是写 Java 天天会撞上的细节。',
  lessons: [
    {
      id: 'c2l1',
      chapter: 2,
      title: 'String 不可变性与常用操作',
      summary: 'String 一旦造出来就改不了内容；所有看似“修改”的方法其实都在给你造新字符串。',
      steps: [
        {
          id: 'c2l1-s1',
          type: 'goal',
          content: {
            text: '搞懂为什么调用了字符串方法却“没生效”，熟练用好 trim、substring、indexOf，并弄清 length() 数的到底是什么。',
            checklist: [
              '分清“生成新字符串”和“原地修改”',
              '记住 substring(begin, end) 左闭右开的截取规则',
              '知道 length() 在 JDK 1.8 里按 UTF-16 字符单元计数',
            ],
          },
        },
        {
          id: 'c2l1-s2',
          type: 'concept',
          content: {
            title: '刻在钢板上的字：String 为什么不可变',
            paragraphs: [
              '在 Java 里，`String` 不是基本类型，而是一个正儿八经的对象（JDK 1.8 底层用 `private final char[]` 存字符）。它最核心的脾气叫**不可变（Immutable）**：字符串一旦创建，里面的每一个字符就彻底焊死了，谁也改不动。',
              '那平时调的 `s.trim()`、`s.toUpperCase()`、`s.substring(...)` 在干嘛？它们全都是**另外造了一个新字符串返回给你**，原来的那个字符串连一根毫毛都没动。如果你只调用却不拿变量接住返回值，结果就当场扔掉了。',
              '为什么要设计成这样？好处很实在：第一，多个变量指着同一个 `"admin"` 也不用担心谁偷偷把它改坏；第二，拿 `String` 当 `HashMap` 的钥匙（Key）最放心，哈希值算过一次就能缓存起来，永远不会变。唯一要注意的代价是：在循环里频繁拿 `+` 拼字符串会造出一堆短命的中间对象（第 3 节我们就用 `StringBuilder` 解决它）。',
              '如果你常写 Go：`Go` 的 `string` 同样不可变，但 Go `len(s)` 数的是 **UTF-8 字节数**（一个汉字占 3 字节）；而 Java 的 `s.length()` 数的是 **UTF-16 码元（`char`）个数**——绝大多数常见汉字和英文字母一样都算 `1`，只有极少数生僻字或 Emoji 表情才会占 `2` 个 `char`。',
            ],
            table: {
              headers: ['常用调用', '返回什么', '原变量 s 本身变了吗'],
              rows: [
                ['`s.toUpperCase()`', '全大写的新字符串', '没变'],
                ['`s.trim()`', '砍掉首尾空格/换行的新字符串', '没变'],
                ['`s.substring(1, 3)`', '取下标 1、2 拼成的新字符串（不含 3）', '没变'],
                ['`s + "!"`', '拼接后的新字符串', '没变'],
                ['`s.length()`', '`int`（UTF-16 `char` 数量）', '只读查询'],
              ],
            },
            note: '写字符串代码只要养成一个条件反射：**调方法必接返回值**（比如 `name = name.trim();`），就能避开一半新手 Bug。',
          },
        },
        {
          id: 'c2l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：清洗用户输入的账号名',
                stdin: '  Alice  \n',
                code: `import java.util.Scanner;

public class NormalizeName {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String raw = scanner.nextLine();
        String name = raw.trim().toLowerCase();
        System.out.println(name + ":" + name.length());
    }
}`,
                output: 'alice:5',
                lineNotes: {
                  6: '`nextLine()` 把整行读进来，保留用户手滑多敲的前后空格。',
                  7: '`trim()` 产出一个去掉首尾空白的新字符串，紧接着 `.toLowerCase()` 再产出一个全小写的新字符串赋给 `name`；原变量 `raw` 里依然留着空格。',
                  8: '用清洗后的 `name` 算长度，得到真实的 5 个字符。',
                },
                takeaway: '**链式处理的窍门**：因为每一步都返回新 `String`，可以把 `trim().toLowerCase()` 串起来写，最后统一用变量接住结果。',
              },
              {
                name: '场景 2：从一行日志里切出日期和级别',
                code: `public class LogField {
    public static void main(String[] args) {
        String log = "2026-11-09 ERROR disk full";
        int firstSpace = log.indexOf(' ');
        int secondSpace = log.indexOf(' ', firstSpace + 1);
        String date = log.substring(0, firstSpace);
        String level = log.substring(firstSpace + 1, secondSpace);
        System.out.println(date + " / " + level);
    }
}`,
                output: '2026-11-09 / ERROR',
                lineNotes: {
                  3: '原始日志行，日期、级别和正文之间用空格隔开。',
                  4: '`indexOf(\' \')` 从头找第一个空格的位置（下标 10）；找不到会返回 `-1`。',
                  5: '第二个参数 `firstSpace + 1` 表示“从第一个空格后面接着往后找”，定位第二个空格。',
                  6: '`substring(0, firstSpace)` **含头不含尾**（左闭右开），刚好停在空格前，不会把空格带进来。',
                  7: '起点 `firstSpace + 1` 跳过第一个空格，终点 `secondSpace` 停在第二个空格前，切出 `"ERROR"`。',
                  8: '输出切出来的两段新字符串。',
                },
                takeaway: '**左闭右开的好处**：`substring(a, b)` 的长度永远等于 `b - a`，和 Go 切片 `s[a:b]`、Python 切片 `s[a:b]` 的脾气完全一致。',
              },
            ],
          },
        },
        {
          id: 'c2l1-s4',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '执行 `String s = "abc"; s.toUpperCase();` 之后，打印 `s` 会输出 `"ABC"`。',
            answer: false,
            explanation: '`toUpperCase()` 不会原地改 `s`，它造出的 `"ABC"` 因为没用 `s = ...` 接住就直接丢了，所以 `s` 还是 `"abc"`。',
          },
        },
        {
          id: 'c2l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '已知 `String code = "JDK-1.8";`，执行 `code.substring(4, 7)` 得到的字符串内容是什么（不用写双引号）？',
            answers: ['1.8'],
            placeholder: '填写截取出的字符',
            explanation: '下标从 0 开始：`0:J, 1:D, 2:K, 3:-, 4:1, 5:., 6:8`。`substring(4, 7)` 取下标 4、5、6（不含 7），结果就是 `1.8`。',
          },
        },
        {
          id: 'c2l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c2l1-normalize',
            task: '读入一行用户名，去掉首尾空白并转成小写，输出 `规范名:长度`。',
            io: `输入：一行文本（可能带首尾空格）
输出：规范化后的名字 + ":" + 字符数
样例：输入 "  Alice  " → 输出 alice:5
约束：只处理单行；名字可以为空。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // 读取一行，规范化并输出 name:length
    }
}`,
            hints: [
              '概念回顾：`trim()` 和 `toLowerCase()` 都返回新字符串，不会原地改动旧变量。',
              '解题方向：先用 `nextLine()` 读整行，链式去首尾空白并转小写，再用新字符串算 `length()`。',
              '关键 API：`String.trim()`、`String.toLowerCase()`、`String.length()`。',
            ],
            tests: [
              {
                label: '首尾带空格',
                kind: 'normal',
                stdin: '  Alice  \n',
                expectedStdout: 'alice:5\n',
              },
              {
                label: '本来就是大写无空格',
                kind: 'edge',
                stdin: 'BOB\n',
                expectedStdout: 'bob:3\n',
              },
              {
                label: '空行',
                kind: 'tricky',
                stdin: '\n',
                expectedStdout: ':0\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String name = scanner.nextLine().trim().toLowerCase();
        System.out.println(name + ":" + name.length());
    }
}`,
            answerWhy:
              '`trim()` 先砍掉首尾空白，`toLowerCase()` 再转成小写新字符串。注意必须对处理完的 `name` 调 `length()`，否则会把原本的空格也算进去。',
          },
        },
        {
          id: 'c2l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**记住不可变铁律**：`String` 的任何替换、裁剪、大小写转换都会产出新对象，一定要用变量接住返回值。',
              },
              {
                kind: 'general',
                text: '**截取区间左闭右开**：`substring(begin, end)` 包含 `begin`、不包含 `end`，一旦下标越界会直接抛 `StringIndexOutOfBoundsException`。',
              },
              {
                kind: 'general',
                text: '**长度口径看 UTF-16**：`length()` 返回的是 `char` 单元个数（不是 UTF-8 字节数）；遇到含 Emoji 的严谨字符计数再查 `codePointCount`。',
              },
              {
                kind: 'scenario',
                text: '清洗账号名靠链式接收新返回值；切日志字段靠 `indexOf` 找空格位置再配合 `substring` 精确落刀。',
              },
            ],
          },
        },
        {
          id: 'c2l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'String s = "abc";\ns.toUpperCase();\nSystem.out.println(s);',
                why: '把 `String` 当成了原地修改的可变对象，没接返回值，打印出来还是 `"abc"`。',
                right: 's = s.toUpperCase();\nSystem.out.println(s);',
              },
              {
                wrong: 'String name = scanner.nextLine();\nif (name == "admin") { ... }',
                why: '从输入流读进来的字符串在堆上新建，`==` 比的是内存地址不是字面内容，哪怕输入 `admin` 也会判成 `false`。',
                right: 'if ("admin".equals(name)) { ... }',
              },
              {
                wrong: 'String s = "abc";\nSystem.out.println(s.substring(1, 9));',
                why: 'Java 不会像 Python 切片 `s[1:9]` 那样自动截断到末尾，超出 `s.length()` 会当场报错崩溃。',
                right: 'int end = Math.min(9, s.length());\nSystem.out.println(s.substring(1, end));',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c2l2',
      chapter: 2,
      title: '== 与 equals：常量池与 intern',
      summary: '== 比的是“是不是内存里同一个对象”，equals 比的才是“里面的字一不一样”。',
      steps: [
        {
          id: 'c2l2-s1',
          type: 'goal',
          content: {
            text: '彻底分清 `==` 和 `equals()`，明白为什么有时候 `"a" == "a"` 碰巧是 true、换个写法又变成 false，并养成防空指针的字符串比较习惯。',
            checklist: [
              '能用一句话说清 == 和 equals 的区别',
              '知道 JDK 1.8 字符串常量池（在堆中）与 new String 的关系',
              '掌握常量前置 "yes".equals(x) 或 Objects.equals 的防空指针写法',
            ],
          },
        },
        {
          id: 'c2l2-s2',
          type: 'concept',
          content: {
            title: '比门牌号，还是进屋比家具？',
            paragraphs: [
              '从 Go 或 Python 转过来的同学，最容易在 Java 里栽的第一个跟头就是拿 `==` 比字符串。在 Go 和 Python 里，`a == b` 就是老老实实比两个字符串内容相不相等；但在 Java 里，只要两边是对象引用，**`==` 永远只比“两张纸条上的内存门牌号是不是同一处”**！要比里面的字符内容，必须调 **`a.equals(b)`**（忽略大小写用 `a.equalsIgnoreCase(b)`）。',
              '最迷惑新手的地方在于：你在本地随手写 `"admin" == "admin"`，发现它居然是 `true`！这是因为 JVM 为了省内存，在堆里专门划了一块**字符串常量池（String Pool）**：只要你用双引号直接写死字面量 `"admin"`，JVM 就去池子里找，有现成的就直接复用同一个地址。',
              '可一旦字符串是用户从网页传过来的、从数据库查出来的、用变量 `+` 拼出来的，或者显式写了 `new String("admin")`，JVM 就会在普通堆内存里**另起炉灶新建对象**。这时两个对象内容一模一样，门牌号却不同，`==` 立刻翻脸变成 `false`！（调用 `.intern()` 虽然能主动去常量池认亲拿回池内地址，但日常业务判等千万别靠它，老老实实用 `equals`。）',
            ],
            table: {
              headers: ['语言', '比较字符串字面内容', '比较是否为内存中同一对象'],
              rows: [
                ['Java (JDK 1.8)', '`a.equals(b)` 或 `Objects.equals(a, b)`', '`a == b`'],
                ['Go', '`a == b`', '字符串值语义，一般不比底层身份'],
                ['Python', '`a == b`', '`a is b`（Java 的 `==` 其实相当于 Python 的 `is`！）'],
              ],
            },
            note: '把“Java 对引用用 `==` 就等于 Python 的 `is`”印在脑子里，以后手就绝对不会滑去写 `str == "ok"` 了。',
          },
        },
        {
          id: 'c2l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：为什么本地字面量测试对，上线接请求就挂',
                code: `public class LoginCheck {
    public static void main(String[] args) {
        String stored = "admin";
        String fromRequest = new String("admin");
        System.out.println(fromRequest == stored);
        System.out.println(fromRequest.equals(stored));
    }
}`,
                output: 'false\ntrue',
                lineNotes: {
                  3: '双引号字面量 `"admin"` 住在字符串常量池里。',
                  4: '模拟从网络或输入流新构造出来的 `"admin"`：只要走了 `new`，就在堆上单独分了一套新房。',
                  5: '`==` 看门牌号：一个在池里，一个是新造的堆对象，门牌号不同，输出 `false`。',
                  6: '`equals` 挨个核对里面的 5 个字母 `a-d-m-i-n`，完全一致，输出 `true`。',
                },
                takeaway: '**排雷经验**：`==` 偶尔因为常量池撞上 `true` 反而是最危险的假象；只要比字符串内容，无脑写 `equals`。',
              },
              {
                name: '场景 2：HashMap 找 Key 认的是内容还是地址？',
                code: `import java.util.HashMap;
import java.util.Map;

public class CouponCache {
    public static void main(String[] args) {
        Map<String, String> cache = new HashMap<>();
        cache.put("WELCOME", "10 元新人券");
        String queryKey = new String("WELCOME");
        System.out.println(queryKey == "WELCOME");
        System.out.println(cache.get(queryKey));
    }
}`,
                output: 'false\n10 元新人券',
                lineNotes: {
                  6: '建一个 `HashMap` 存优惠券码。',
                  7: '存进去的 Key 是常量池里的 `"WELCOME"`。',
                  8: '查询时故意 `new` 一个地址不同的 `"WELCOME"` 对象（就像收到前端传来的参数一样）。',
                  9: '确认两者确实不是同一个对象（`false`）。',
                  10: '依然成功取出了 `"10 元新人券"`！因为 `HashMap` 内部靠的是 `hashCode()` 找桶 + `equals()` 比内容，不认内存地址。',
                },
                takeaway: '**容器工作原理**：`HashMap`、`HashSet`、`ArrayList.contains` 判断元素相不相等，底层统统调的是 `equals()`。',
              },
            ],
          },
        },
        {
          id: 'c2l2-lab',
          type: 'lab',
          content: {
            labId: 'pool-cache-explorer',
            title: '常量池与 Integer 缓存探测器',
            intro: '先在「实验 1」里切换字面量、new String、intern() 和变量拼接，看看它们的内存地址与 == / equals() 结果；也可以提前点开「实验 2」把 Integer 从 127 拖到 128 预热第 4 节的彩蛋！',
          },
        },
        {
          id: 'c2l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '当变量 `String role` 有可能为 `null` 时，下面哪种判断它等于 `"VIP"` 的写法既正确又绝对不会报空指针异常（NPE）？',
            options: [
              '`role == "VIP"`',
              '`role.equals("VIP")`',
              '`"VIP".equals(role)`',
              '`role.intern() == "VIP"`',
            ],
            answerIndex: 2,
            explanation:
              '`"VIP"` 是非空字符串常量，在它身上调 `.equals(role)`，就算 `role` 是 `null`，`equals` 内部看到参数为空也会安安静静返回 `false`；反过来写 `role.equals("VIP")` 一旦 `role` 为 `null` 当场就会炸 `NullPointerException`！（用 JDK 1.7+ 的 `Objects.equals(role, "VIP")` 同样安全。）',
          },
        },
        {
          id: 'c2l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '已知 `String p = "ja"; String a = "java"; String b = p + "va";`，请问 `System.out.println(a == b);` 会输出什么？',
            answers: ['false'],
            placeholder: 'true 或 false',
            explanation: '因为 `p` 是普通变量（不是 `final` 常量），`p + "va"` 在运行期通过 `StringBuilder` 在堆上造出了一个新 `String` 对象，与常量池里的 `a` 地址不同，所以 `a == b` 输出 `false`。',
          },
        },
        {
          id: 'c2l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c2l2-samename',
            task: '读入两行名字，忽略大小写判断它们是否相同，输出 `same` 或 `different`。',
            io: `输入：两行文本
输出：same 或 different
样例：输入 "Alice" 和 "alice" → 输出 same
约束：只比较内容，忽略大小写；不要去掉空白。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String first = scanner.nextLine();
        String second = scanner.nextLine();
        // 比较两个名字（忽略大小写）
    }
}`,
            hints: [
              '概念回顾：千万别用 `==` 比字符串，它只比内存地址。',
              '解题方向：`String` 自带了一个专门用来忽略大小写比内容的方法。',
              '关键 API：`first.equalsIgnoreCase(second)`。',
            ],
            tests: [
              {
                label: '只有大小写不同',
                kind: 'normal',
                stdin: 'Alice\nalice\n',
                expectedStdout: 'same\n',
              },
              {
                label: '两行都为空字符串',
                kind: 'edge',
                stdin: '\n\n',
                expectedStdout: 'same\n',
              },
              {
                label: '内容不同',
                kind: 'tricky',
                stdin: 'A\nB\n',
                expectedStdout: 'different\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String first = scanner.nextLine();
        String second = scanner.nextLine();
        System.out.println(first.equalsIgnoreCase(second) ? "same" : "different");
    }
}`,
            answerWhy:
              '`equalsIgnoreCase` 按字符内容逐个比对且自动忽略英文字母大小写；如果误用 `==`，两行从 `Scanner` 分别读入的新字符串对象永远不会指向同一块内存。',
          },
        },
        {
          id: 'c2l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**一句话分家**：对所有对象引用，`==` 问的是“你俩是同一个内存实例吗”，`equals` 问的才是“你俩装的内容一样吗”。',
              },
              {
                kind: 'general',
                text: '**别赌常量池巧合**：双引号字面量会复用堆内字符串常量池，但凡涉及运行期拼接、网络反序列化或 `new String`，都会产生新对象。',
              },
              {
                kind: 'general',
                text: '**防空指针顺手习惯**：和已知常量比相等时写成 `"ok".equals(input)`，两个变量都可能为空时写成 `Objects.equals(a, b)`。',
              },
              {
                kind: 'scenario',
                text: '登录名校验和 `HashMap` 查优惠券都印证了同一件事：业务逻辑认的是字符内容，而不是对象住在哪间内存格子里。',
              },
            ],
          },
        },
        {
          id: 'c2l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'String a = new String("java");\nString b = "java";\nif (a == b) { ... }',
                why: '`new String` 强制在堆上新建了对象，`==` 比较地址直接返回 `false`。',
                right: 'if (a.equals(b)) { ... }',
              },
              {
                wrong: 'String input = null;\nif (input.equals("yes")) { ... }',
                why: '拿 `null` 变量打头阵调方法，必炸 `NullPointerException`。',
                right: 'if ("yes".equals(input)) { ... } // 或 Objects.equals(input, "yes")',
              },
              {
                wrong: 'if (a.hashCode() == b.hashCode()) { /* 当成两个字符串相等 */ }',
                why: '不同字符串完全可能撞上同一个整数哈希值（比如 `"Aa"` 和 `"BB"` 的 `hashCode` 都是 `2112`！）。',
                right: '判断相等只能信 `a.equals(b)`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c2l3',
      chapter: 2,
      title: 'StringBuilder 与 StringBuffer',
      summary: '循环里用 + 拼字符串相当于每写一个字就换一张新纸；用 StringBuilder 才是在同一块草稿板上接着写。',
      steps: [
        {
          id: 'c2l3-s1',
          type: 'goal',
          content: {
            text: '理解为什么不能在循环里写 `s += ...`，熟练用 `StringBuilder` 高效组装文本，并清楚它和 `StringBuffer` 唯一的区别。',
            checklist: [
              '看懂循环 `+=` 产生大量临时对象的浪费过程',
              '掌握 StringBuilder 的 append 与 toString',
              '知道单线程选 StringBuilder、多线程共享缓冲才考虑 StringBuffer',
            ],
          },
        },
        {
          id: 'c2l3-s2',
          type: 'concept',
          content: {
            title: '可擦写的草稿板：StringBuilder',
            paragraphs: [
              '前面学过 `String` 是一块刻死了改不动的钢板。如果你在循环 1 万次里写 `s = s + i`，相当于每轮都要搬来一块更大的新钢板，把旧钢板上的字全抄一遍、添上新字，再把旧钢板当垃圾扔掉——循环越长越卡，内存垃圾成堆。',
              '**`StringBuilder`** 就是专门解决这事的**可变草稿板**（JDK 1.8 内部维护一个自动扩容的 `char[]` 数组）：每次调 `.append(...)` 都是直接在数组末尾接着填字符，不造新字符串；等全部拼完了，最后调一次 `.toString()` 刻成成品 `String` 即可。',
              '那老教材里常提的 **`StringBuffer`** 又是谁？它俩功能 API 几乎一模一样，唯一区别是 `StringBuffer` 给每个方法都加了 `synchronized` 锁（线程安全，但单线程下白白多出加锁开销）。日常写业务 99% 的拼接都是在方法局部变量里单线程完成，**直接无脑选 `StringBuilder`** 就对了。',
              '对照你熟悉的语言：Java 的 `StringBuilder` 就相当于 Go 里的 `strings.Builder`，或者 Python 里先 `parts.append(...)` 最后 `"".join(parts)`。',
            ],
            table: {
              headers: ['类型', '内容能否原地改', '是否加了线程锁', '什么时候用'],
              rows: [
                ['`String`', '不能（不可变）', '天生只读，多线程共享安全', '存成品文本、传参、当 Map 的 Key'],
                ['`StringBuilder`', '能（原地追加/删除）', '不加锁（速度最快）', '方法内部循环拼接、组装 SQL/日志/JSON（首选！）'],
                ['`StringBuffer`', '能', '每个方法带 `synchronized` 锁', '极少用：仅当多个线程同时往同一个实例里 append 时'],
              ],
            },
            note: '如果只是一行代码里简单拼两三个变量（如 `"Hello, " + name + "!"`），直接写 `+` 就行，`javac` 编译时会自动帮你转成一次 `StringBuilder`；只有**跨循环迭代拼接**时才必须手动把 `StringBuilder` 建在循环外面！',
          },
        },
        {
          id: 'c2l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：把 1 到 5 用逗号连起来（且末尾不留多余逗号）',
                code: `public class JoinNumbers {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 5; i++) {
            if (i > 1) {
                sb.append(',');
            }
            sb.append(i);
        }
        System.out.println(sb.toString());
    }
}`,
                output: '1,2,3,4,5',
                lineNotes: {
                  3: '**关键位置**：`StringBuilder` 一定要在 `for` 循环**外面**创建，整轮循环共用这一块草稿板。',
                  5: '经典小技巧：“从第 2 项开始，先补分隔符再填内容”，这样永远不用操心最后多出一个尾巴逗号。',
                  8: '`append(int)` 会直接把整数转成字符写进缓冲区。',
                  10: '全部拼完后调一次 `toString()` 产出最终的 `String`。',
                },
                takeaway: '**分隔符惯用法**：`if (i > 0) sb.append(",");` 比拼完再去删最后一个字符干净得多，遇到空列表也不会越界报错。',
              },
              {
                name: '场景 2：链式 append 组装结构化文本',
                code: `public class JsonFragment {
    public static void main(String[] args) {
        StringBuilder json = new StringBuilder(64);
        json.append('{')
            .append("\\"name\\":\\"").append("Ada").append("\\",")
            .append("\\"javaVersion\\":\\"").append("1.8").append("\\"")
            .append('}');
        System.out.println(json.toString());
    }
}`,
                output: '{"name":"Ada","javaVersion":"1.8"}',
                lineNotes: {
                  3: '大致知道文本不长时，传初始容量 `64` 可以省掉中途数组扩容拷贝。',
                  4: '`append` 返回的正是 `this`（当前 `StringBuilder` 自己），所以能一路 `.append(...)` 链式写下去。',
                  8: '转成最终的 JSON 字符串打印。',
                },
                takeaway: '**预估容量小优化**：拼大文本（比如导出几千行 CSV）时写成 `new StringBuilder(4096)`，能明显减少底层数组反复翻倍扩容的次数。',
              },
            ],
          },
        },
        {
          id: 'c2l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在一个普通业务方法内部（局部变量，没有多线程共享），需要循环拼接 5 万条记录，应该选谁？',
            options: ['`String` 配合 `+=`', '`StringBuilder`', '`StringBuffer`', '每轮循环里 `new StringBuilder()`'],
            answerIndex: 1,
            explanation:
              '方法内的局部变量只有当前线程能碰到，完全不需要 `StringBuffer` 的同步锁开销；在循环外建一个 `StringBuilder` 最快。注意如果把 `new StringBuilder()` 写进循环里面，就又退化成每轮造新对象了！',
          },
        },
        {
          id: 'c2l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '执行 `StringBuilder sb = new StringBuilder("Java"); sb.append("8").reverse();` 后，`sb.toString()` 的结果是什么？',
            answers: ['8avaJ'],
            placeholder: '写出反转后的字符串',
            explanation: '先追加 `"8"` 变成 `"Java8"`，再原地反转整个字符序列，得到 `"8avaJ"`。注意 `StringBuilder` 是可变的，`append` 和 `reverse` 都会直接改动 `sb` 本身！',
          },
        },
        {
          id: 'c2l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c2l3-join',
            task: '读入一个整数 n（n ≥ 1），输出 1 到 n，用逗号连接，末尾不能多出逗号。',
            io: `输入：一个整数 n
输出：1,2,...,n
样例：输入 5 → 输出 1,2,3,4,5
约束：n ≥ 1；用 StringBuilder 构建结果。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        // 用 StringBuilder 拼接 1..n
    }
}`,
            hints: [
              '概念回顾：把 `StringBuilder` 创建在循环外面，循环里只调 `append`。',
              '解题方向：从 `1` 循环到 `n`；当 `i > 1` 时先 `append(\',\')`，再 `append(i)`。',
              '关键 API：`StringBuilder.append`、`StringBuilder.toString`。',
            ],
            tests: [
              {
                label: '五个数字',
                kind: 'normal',
                stdin: '5\n',
                expectedStdout: '1,2,3,4,5\n',
              },
              {
                label: '只有一个数字',
                kind: 'edge',
                stdin: '1\n',
                expectedStdout: '1\n',
              },
              {
                label: '两位数边界',
                kind: 'tricky',
                stdin: '10\n',
                expectedStdout: '1,2,3,4,5,6,7,8,9,10\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        StringBuilder builder = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            if (i > 1) {
                builder.append(',');
            }
            builder.append(i);
        }
        System.out.println(builder.toString());
    }
}`,
            answerWhy:
              '只在 `i > 1` 时补逗号，`n = 1` 时也不会多出逗号；全程只用一块 `StringBuilder` 缓冲区，最后 `toString()` 一次性生成字符串。',
          },
        },
        {
          id: 'c2l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**看场合选拼法**：一行里简单拼两三个变量直接写 `+` 最清爽；一旦进了循环迭代累积文本，必须在循环外建 `StringBuilder`。',
              },
              {
                kind: 'general',
                text: '**默认选 Builder 不选 Buffer**：局部拼接不涉及跨线程共享，用不带锁的 `StringBuilder` 更快。',
              },
              {
                kind: 'general',
                text: '**注意 StringBuilder 没重写 equals**：两个 `StringBuilder` 不能直接 `.equals()` 比内容，要先各自 `.toString()` 转成 `String` 再比！',
              },
              {
                kind: 'scenario',
                text: '无论是拼 `1,2,3,4,5` 还是组装 JSON 字符串，核心套路都是“循环外建板 → 分段 append → 最后一次 toString”。',
              },
            ],
          },
        },
        {
          id: 'c2l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'String s = "";\nfor (int i = 0; i < 100000; i++) {\n    s += i;\n}',
                why: '每轮循环都会新建 `StringBuilder` + 复制全部旧字符 + 新建 `String`，10 万次下来耗时从几毫秒暴涨到好几秒。',
                right: 'StringBuilder sb = new StringBuilder();\nfor (int i = 0; i < 100000; i++) {\n    sb.append(i);\n}\nString s = sb.toString();',
              },
              {
                wrong: 'StringBuilder a = new StringBuilder("hi");\nStringBuilder b = new StringBuilder("hi");\nSystem.out.println(a.equals(b)); // 以为是 true，其实是 false！',
                why: '`StringBuilder` **没有**重写 `Object.equals()`，调 `equals` 等同于 `==` 比地址！这是非常隐蔽的面试与实战坑。',
                right: 'System.out.println(a.toString().equals(b.toString()));',
              },
              {
                wrong: 'for (int i = 0; i < n; i++) {\n    StringBuilder sb = new StringBuilder();\n    ...\n}',
                why: '如果想把多轮循环的结果拼到一起，却把 `new StringBuilder()` 写进了循环体里，每轮都被清空重来了。',
                right: '把累积用的 `StringBuilder` 声明在循环外部。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c2l4',
      chapter: 2,
      title: '包装类、装箱拆箱与 Integer 缓存',
      summary: '集合里装不下基本类型，所以有了包装类；但自动装箱藏着 -128~127 缓存和 null 拆箱两大暗礁。',
      steps: [
        {
          id: 'c2l4-s1',
          type: 'goal',
          content: {
            text: '明白为什么有了 `int` 还要有 `Integer`，避开 `127 == 127` 为真、`128 == 128` 却为假的著名大坑，并掌握 JDK 1.8 的字符串解析与 `String.format` 格式化。',
            checklist: [
              '认全 8 个基本类型对应的包装类（重点记 Integer 与 Character）',
              '说清自动装箱/拆箱背后编译器帮你补了什么代码',
              '掌握 parseXxx 解析、String.format 与 String.join 多行格式化',
            ],
          },
        },
        {
          id: 'c2l4-s2',
          type: 'concept',
          content: {
            title: '给基本类型套个对象外壳：包装类',
            paragraphs: [
              '既然 `int` 又快又省内存，Java 为什么还要再搞一套首字母大写的 `Integer`、`Long`、`Double`、`Boolean`？原因有两个：第一，后面要学的泛型集合（比如 `List<Integer>`、`Map<String, Integer>`）规定**尖括号里只能放对象引用，装不下基本类型**；第二，数据库查出来的“年龄”字段可能是未填写的空值（`null`），`int` 没法表示空（默认值 `0` 和“没填”不是一回事），而对象引用 `Integer` 可以是 `null`。',
              '为了让你少敲字，编译器提供了语法糖：**自动装箱（Autoboxing）**——你写 `Integer a = 100;`，`javac` 自动帮你翻译成 `Integer.valueOf(100)`；**自动拆箱（Unboxing）**——你写 `int b = a;`，`javac` 自动翻译成 `a.intValue()`。',
              '**高能预警 1（缓存陷阱）**：`Integer.valueOf(x)` 为了省内存，预先把 **`-128` 到 `127`** 这 256 个高频小整数造好缓存起来了。所以 `127` 装箱两次拿到的是缓存里同一个对象（`==` 碰巧为 `true`）；一旦变成 `128`，超出了缓存区，每次都 `new Integer(128)`，`==` 当场变 `false`！结论极其简单：**只要有包装类比相等，一律用 `.equals()`**。',
              '**高能预警 2（空指针陷阱）**：如果数据库查回来的 `Integer score = null;`，你顺手赋给 `int s = score;` 或是参与算术 `score + 1`，编译器偷偷调 `score.intValue()` 时就会直接炸 `NullPointerException`！',
            ],
            table: {
              headers: ['基本类型', '包装类（引用类型，可为 null）', '字符串转数值（JDK 1.8 常用）'],
              rows: [
                ['`int`', '`Integer`（全拼！）', '`Integer.parseInt("42")` → 返回 `int`'],
                ['`long`', '`Long`', '`Long.parseLong("10000")` → 返回 `long`'],
                ['`double`', '`Double`', '`Double.parseDouble("3.14")` → 返回 `double`'],
                ['`boolean`', '`Boolean`', '`Boolean.parseBoolean("true")` → 返回 `boolean`'],
                ['`char`', '`Character`（全拼！）', '无 parse 方法，通常取 `str.charAt(0)`'],
              ],
            },
            note: '在 JDK 1.8 中组装格式化多行文本（如小票、通知模板），推荐用 `String.format("金额：%.2f 元", price)` 搭配 Java 8 新增的 `String.join("\\n", ...)`，既清晰又完全兼容 1.8。',
          },
        },
        {
          id: 'c2l4-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：127 和 128 的冰火两重天',
                code: `public class IntegerCacheDemo {
    public static void main(String[] args) {
        Integer a = 127;
        Integer b = 127;
        Integer c = 128;
        Integer d = 128;
        System.out.println(a == b);
        System.out.println(c == d);
        System.out.println(c.equals(d));
    }
}`,
                output: 'true\nfalse\ntrue',
                lineNotes: {
                  3: '自动装箱成 `Integer.valueOf(127)`，从 `-128~127` 缓存池里取出现成实例。',
                  4: '第二次拿 `127`，取到的是池子里一模一样的那个实例。',
                  5: '`128` 越过了缓存上限，`valueOf` 在堆上 `new` 了一个新 `Integer`。',
                  6: '又在堆上 `new` 了第二个独立的 `Integer(128)`。',
                  7: '同一个缓存实例，门牌号相同，输出 `true`（最具迷惑性的假象！）。',
                  8: '两个不同的堆实例，门牌号不同，输出 `false`！',
                  9: '`equals` 拆开比里面的 `int` 值 `128 == 128`，稳稳输出 `true`。',
                },
                takeaway: '**线上血泪教训**：测试环境用订单金额 `10` 元测 `priceA == priceB` 全绿，上线遇到 `200` 元大单全挂——包装类判等永远写 `equals` 或 `Objects.equals`！',
              },
              {
                name: '场景 2：JDK 1.8 用 String.format + String.join 生成多行账单',
                code: `public class PriceReport {
    public static void main(String[] args) {
        String item = "JDK 1.8 实战手册";
        int qty = Integer.parseInt("2");
        double unitPrice = Double.parseDouble("39.9");
        String report = String.join("\\n",
                String.format("商品：%s (x%d)", item, qty),
                String.format("合计：%.2f 元", qty * unitPrice)
        );
        System.out.println(report);
    }
}`,
                output: '商品：JDK 1.8 实战手册 (x2)\n合计：79.80 元',
                lineNotes: {
                  4: '`Integer.parseInt` 把字符串 `"2"` 解析成基本类型 `int`（格式不合法会抛 `NumberFormatException`）。',
                  5: '`Double.parseDouble` 解析出单价 `39.9`。',
                  6: '`String.join("\\n", ...)` 是 **Java 8 新增**的实用方法，用换行符把多行干净地拼成一段文本。',
                  7: '`%s` 填字符串，`%d` 填十进制整数，跟 Go 的 `fmt.Sprintf` 几乎一个味。',
                  8: '`%.2f` 四舍五入保留两位小数，`79.8` 会规范补齐成 `79.80`。',
                },
                takeaway: '**JDK 1.8 多行排版利器**：`String.join("\\n", ...)` + `String.format` 比满屏手写 `+ "\\n" +` 清爽得多。',
              },
            ],
          },
        },
        {
          id: 'c2l4-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '`Integer a = 128; Integer b = 128;` 时，`a == b` 和 `a == 128` 的结果分别是？',
            options: [
              '`true` 和 `true`',
              '`false` 和 `false`',
              '`false` 和 `true`',
              '`true` 和 `false`',
            ],
            answerIndex: 2,
            explanation:
              '这道题特别锻炼眼力！两个都是包装类 `a == b` 时比的是对象地址，128 超出缓存所以是 **`false`**；但 `a == 128` 一边是包装类、一边是基本类型 `int`，Java 会触发 `a` **自动拆箱**变成 `int` 数值比较，所以 `a == 128` 反而是 **`true`**！当然日常写代码千万别秀这种微妙语法，统一用 `a.equals(b)` 最稳。',
          },
        },
        {
          id: 'c2l4-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '如果数据库映射对象的字段 `Integer age = null;`，执行 `if (age > 18)` 时不会报错，只会当作 `false`。',
            answer: false,
            explanation: '`age > 18` 需要拿基本类型做大小比较，编译器会自动生成 `age.intValue() > 18`，对 `null` 调 `intValue()` 会当场抛出 `NullPointerException`！必须先写 `if (age != null && age > 18)`。',
          },
        },
        {
          id: 'c2l4-s5',
          type: 'coding',
          content: {
            exerciseId: 'c2l4-intcompare',
            task: '读入两行整数，用 `Integer` 包装类接收并判断数值是否相等，输出 `equal` 或 `different`（不能踩 `==` 的缓存坑）。',
            io: `输入：两行整数
输出：equal 或 different
样例：输入 128 和 128 → 输出 equal
约束：整数在 int 范围内；用 Integer 包装类比较。`,
            skeleton: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Integer first = Integer.valueOf(scanner.nextLine().trim());
        Integer second = Integer.valueOf(scanner.nextLine().trim());
        // 比较两个 Integer 的数值
    }
}`,
            hints: [
              '概念回顾：`Integer` 缓存只管 `-128~127`，超出范围用 `==` 比的是两个不同堆对象的地址。',
              '解题方向：调用 `first.equals(second)`（或 `Objects.equals(first, second)`）比较里面包装的真实数值。',
              '关键 API：`Integer.equals`。',
            ],
            tests: [
              {
                label: '缓存范围内的相同值 (127)',
                kind: 'normal',
                stdin: '127\n127\n',
                expectedStdout: 'equal\n',
              },
              {
                label: '刚越过缓存上限 (128)',
                kind: 'edge',
                stdin: '128\n128\n',
                expectedStdout: 'equal\n',
              },
              {
                label: '负数越过缓存下限 (-129)',
                kind: 'tricky',
                stdin: '-129\n-129\n',
                expectedStdout: 'equal\n',
              },
              {
                label: '不同值',
                kind: 'normal',
                stdin: '1\n2\n',
                expectedStdout: 'different\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Integer first = Integer.valueOf(scanner.nextLine().trim());
        Integer second = Integer.valueOf(scanner.nextLine().trim());
        System.out.println(first.equals(second) ? "equal" : "different");
    }
}`,
            answerWhy:
              '`first.equals(second)` 直接对比内部的 `int` 值，不管数值是 `127`、`128` 还是 `-129` 都稳定可靠；如果写成 `first == second`，后两组越出缓存的测试会立刻暴露 Bug。',
          },
        },
        {
          id: 'c2l4-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**各司其职**：局部变量算术、循环计数优先用轻快的 `int / long / double`；放进泛型集合（`List<Integer>`）或需要表达“未填写（`null`）”的业务字段时用包装类。',
              },
              {
                kind: 'general',
                text: '**包装类防坑双保险**：① 比相等一律用 `equals` / `Objects.equals`，绝不赌 `-128~127` 缓存；② 拆箱参与加减乘除或比大小前，先确认不为 `null`。',
              },
              {
                kind: 'general',
                text: '**文本与数字互转**：字符串转基本类型用 `Integer.parseInt` / `Long.parseLong`；保留小数位与排版用 `String.format` + `String.join`。',
              },
              {
                kind: 'scenario',
                text: '`127` 与 `128` 的反差让你看清了自动装箱背后的 `valueOf` 缓存；商品账单演示了 JDK 1.8 标准格式化输出。',
              },
            ],
          },
        },
        {
          id: 'c2l4-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'Integer a = 1000;\nInteger b = 1000;\nif (a == b) { ... }',
                why: '`1000` 不在 `-128~127` 缓存里，两边是两个不同的堆对象，`==` 必为 `false`。',
                right: 'if (Objects.equals(a, b)) { ... }',
              },
              {
                wrong: 'Integer count = null;\nint n = count; // 静悄悄触发 count.intValue()',
                why: '把可能为 `null` 的包装类直接赋给基本类型或拿去做 `+ - > <` 运算，自动拆箱会当场炸 `NullPointerException`。',
                right: 'int n = (count != null) ? count : 0;',
              },
              {
                wrong: 'double total = 0.1 + 0.2;\nif (total == 0.3) { ... }',
                why: '二进制浮点数存不准十进制 `0.1`（算出的是 `0.30000000000000004`）。涉及真金白银的金额计算千万别用 `double`！',
                right: '金额统一用 `long` 存“分”，或用 `java.math.BigDecimal("0.1")`。',
              },
            ],
          },
        },
      ],
    },
  ],
}

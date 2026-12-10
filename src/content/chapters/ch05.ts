import type { Chapter } from '../../types/content'

export const chapter05: Chapter = {
  id: 'chapter-5',
  number: 5,
  title: 'Object 类',
  subtitle: '所有 Java 类都默认认 Object 当老祖宗；把 toString、equals、hashCode 这三件事整明白，后面用 HashMap 和缓存才不会踩悬案。',
  lessons: [
    {
      id: 'c5l1',
      chapter: 5,
      title: 'toString、equals 与 hashCode 的契约',
      summary: '快递分拣先按邮编分大筐（hashCode），进筐再核对身份证（equals）——只改身份证规则不改邮编规则，包裹一定寄丢。',
      steps: [
        {
          id: 'c5l1-s1',
          type: 'goal',
          content: {
            text: '搞懂为什么打印自定义对象会出现一串怪字符 `@1b6d3586`，以及为什么“重写 `equals` 必须同时重写 `hashCode`”是一条铁律。',
            checklist: [
              '知道 Object 默认的 toString 和 equals 都在干什么',
              '用“邮编分筐 + 核对身份”讲清 hashCode 与 equals 的分工',
              '一眼揪出只重写 equals 忘写 hashCode 的隐蔽 Bug',
            ],
          },
        },
        {
          id: 'c5l1-s2',
          type: 'concept',
          content: {
            title: '老祖宗送的三个默认方法，以及为什么非改不可',
            paragraphs: [
              '在 Java 里，就算你写 `class Point { ... }` 后面没写 `extends`，编译器也会自动帮它认 **`java.lang.Object`** 当父类。所以世上每一个 Java 对象天生都自带了 `toString()`、`equals()`、`hashCode()`、`getClass()` 这几个方法。',
              '不过 `Object` 老祖宗毕竟不知道你这个类代表坐标还是订单，它给的默认实现非常敷衍：① 默认 **`toString()`** 只拼出 `类名@十六进制哈希值`（比如 `Point@15db9742`），打日志完全看不出里面装了啥，重写成可读格式后 `println(obj)` 就会自动调你的新版本；② 默认 **`equals()`** 里面写的就是 **`return (this == obj);`**——只认内存门牌号，不看字段内容！',
              '那自己重写了 `equals` 按字段比相等，为什么编译器和老手都追着喊**必须连 `hashCode()` 一起重写**？想象一下快递分拣中心（也就是后面要重度使用的 `HashMap` / `HashSet`）：为了不在一百万个包裹里从头翻到尾，分拣员先看包裹上的**邮编（`hashCode()` 返回的整数）**直接扔进对应的区域大筐；等去筐里取件时，也先按邮编找到那个筐，再对筐里寥寥几个包裹逐一**核对收件人身份证（`equals()`）**。',
              '如果你只改了 `equals`（规定两个坐标 `x,y` 一样就算同一个人），却没改 `hashCode`（还在用按内存地址算出的默认随机邮编）：结果第一个 `new Point(1, 2)` 分到了 **3 号筐**，第二个 `new Point(1, 2)` 却分到了 **7 号筐**！两边老死不相往来，去重和查找当场全废！',
            ],
            table: {
              headers: ['Object 方法', '不重写时的默认行为', '什么时候应该重写'],
              rows: [
                ['`toString()`', '输出 `类名@十六进制哈希`', '几乎所有实体/DTO 类都建议重写，方便打日志排错（注意别把密码打出来）'],
                ['`equals(Object)`', '等同于 `==`（只比内存地址）', '需要按业务字段判断“内容相等”时（如值对象、Map 的自定义 Key）'],
                ['`hashCode()`', '按对象内存身份生成的整数', '**铁律**：只要重写了 `equals`，就必须用同一批字段重写 `hashCode`！'],
                ['`getClass()`', '返回运行期真实的 `Class` 对象', '`final` 方法，禁止重写'],
              ],
            },
            note: '把契约翻译成两句大白话：① 两个对象 `equals` 为 `true`，它们的 `hashCode` **必须一模一样**（同一个人邮编必须一致）；② 两个对象 `hashCode` 碰巧一样，`equals` **不一定**为 `true`（同一个邮编大筐里本来就住着好几户不同人家，这叫**哈希冲突**，完全合法）。',
          },
        },
        {
          id: 'c5l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：重写 toString 让日志一眼看清对象内容',
                code: `class Point {
    int x;
    int y;

    Point(int x, int y) {
        this.x = x;
        this.y = y;
    }

    @Override
    public String toString() {
        return "(" + x + ", " + y + ")";
    }
}

public class ToStringDemo {
    public static void main(String[] args) {
        Point point = new Point(3, 5);
        System.out.println(point);
        System.out.println("当前位置：" + point);
    }
}`,
                output: '(3, 5)\n当前位置：(3, 5)',
                lineNotes: {
                  10: '加上 `@Override` 让编译器帮你检查方法名和无参签名有没有拼错。',
                  19: '`System.out.println(Object)` 内部会自动调对象的 `toString()`（如果对象为 `null` 则安全打印 `"null"`）。',
                  20: '字符串 `+` 拼接对象时，底层同样自动调用该对象的 `toString()`。',
                },
                takeaway: '**调试省力习惯**：给数据类补好 `toString()`，打日志和断点调试时直接看字段明文，告别满屏 `@4e25154f`。',
              },
              {
                name: '场景 2：反面现场——只写 equals 不写 hashCode，HashSet 去重彻底失灵',
                code: `import java.util.HashSet;
import java.util.Set;

class BadPoint {
    int x;
    int y;

    BadPoint(int x, int y) {
        this.x = x;
        this.y = y;
    }

    @Override
    public boolean equals(Object other) {
        if (!(other instanceof BadPoint)) {
            return false;
        }
        BadPoint p = (BadPoint) other;
        return x == p.x && y == p.y;
    }
}

public class EqualsOnlyBug {
    public static void main(String[] args) {
        BadPoint a = new BadPoint(1, 2);
        BadPoint b = new BadPoint(1, 2);
        Set<BadPoint> set = new HashSet<>();
        set.add(a);
        set.add(b);
        System.out.println("a.equals(b) = " + a.equals(b));
        System.out.println("HashSet 实际个数 = " + set.size());
    }
}`,
                output: 'a.equals(b) = true\nHashSet 实际个数 = 2',
                lineNotes: {
                  14: '虽然认真重写了 `equals`（`a.equals(b)` 确实返回 `true`），却漏掉了 `hashCode()`。',
                  28: '`a` 和 `b` 沿用 `Object` 默认哈希，算出两个不同的筐号。',
                  29: '`HashSet` 往第二个筐里放 `b` 时发现那个筐是空的，压根没机会调 `a.equals(b)` 就直接塞进去了！',
                  31: '明明“相等”的两个坐标，去重集合里却存了 2 份！（点右上角「改代码试跑」给 `BadPoint` 补上 `public int hashCode() { return 31 * x + y; }` 看看输出立刻变回 `1`！）',
                },
                takeaway: '**动手试一试**：在上面点「改代码试跑」补一行 `hashCode()`，亲眼看看 `set.size()` 从 `2` 变成 `1` 的瞬间！',
              },
            ],
          },
        },
        {
          id: 'c5l1-s4',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '如果两个对象的 `hashCode()` 返回了相同的整数，那么调它们的 `equals()` 也一定返回 `true`。',
            answer: false,
            explanation: '不一定！`int` 一共只有约 42 亿种取值，而世上可能的字符串和对象组合是无穷无尽的，不同对象撞上同一个 `hashCode`（哈希冲突）再正常不过。契约只规定了单向铁律：**`equals` 为真 → `hashCode` 必相同**；反过来 `hashCode` 相同，还必须靠 `equals` 做最终拍板。',
          },
        },
        {
          id: 'c5l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '某同学在 `Point` 类里写了 `public boolean equals(Point other) { return x == other.x && y == other.y; }`（没加 `@Override`），放进 `ArrayList<Point>` 调 `list.contains(new Point(1, 2))` 却返回了 `false`，为什么？',
            options: [
              '`ArrayList` 内部只用 `hashCode` 不用 `equals`',
              '参数写成了 `Point` 而不是 `Object`，变成了**方法重载（Overload）**而非重写！容器调 `equals(Object)` 时走的还是 `Object` 默认的 `==` 地址比较',
              '`Point` 的字段没有加 `private`',
              '`contains` 只能用于 `String`',
            ],
            answerIndex: 1,
            explanation: '超级经典的笔误！`Object.equals` 的签名固定是 `equals(Object)`。参数写成 `Point` 后根本没覆盖父类方法；养成每次重写必贴 `@Override` 的习惯，编译器第一秒就会帮你拦住这个错！',
          },
        },
        {
          id: 'c5l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c5l1-point',
            task: '成对实现 `Point` 的 `equals(Object)` 与 `hashCode()`：`x`、`y` 都相同时判定相等。读入两个坐标，输出 `same` 或 `different`。',
            io: `输入：四个整数（x1 y1 x2 y2）
输出：same 或 different
样例：输入 1 2 1 2 → 输出 same
约束：成对重写 equals 与 hashCode。`,
            skeleton: `import java.util.Objects;
import java.util.Scanner;

public class Main {
    static class Point {
        final int x;
        final int y;

        Point(int x, int y) {
            this.x = x;
            this.y = y;
        }

        @Override
        public boolean equals(Object other) {
            // 按 x、y 比较
            return false;
        }

        @Override
        public int hashCode() {
            // 使用与 equals 一致的字段
            return 0;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Point a = new Point(scanner.nextInt(), scanner.nextInt());
        Point b = new Point(scanner.nextInt(), scanner.nextInt());
        System.out.println(a.equals(b) ? "same" : "different");
    }
}`,
            hints: [
              '概念回顾：`equals` 参数类型必须是 `Object`；如果 `!(other instanceof Point)` 直接返回 `false`（连 `null` 也顺带排除了）。',
              '解题方向：强转为 `Point p = (Point) other;` 后比较 `x == p.x && y == p.y`；`hashCode` 直接用 `Objects.hash(x, y)`。',
              '关键 API：`instanceof`、`Objects.hash(x, y)`。',
            ],
            tests: [
              {
                label: '坐标相同',
                kind: 'normal',
                stdin: '1 2 1 2\n',
                expectedStdout: 'same\n',
              },
              {
                label: '只有一个坐标相同',
                kind: 'tricky',
                stdin: '1 2 1 3\n',
                expectedStdout: 'different\n',
              },
              {
                label: '负数坐标相同',
                kind: 'edge',
                stdin: '-1 -2 -1 -2\n',
                expectedStdout: 'same\n',
              },
            ],
            answer: `import java.util.Objects;
import java.util.Scanner;

public class Main {
    static class Point {
        final int x;
        final int y;

        Point(int x, int y) {
            this.x = x;
            this.y = y;
        }

        @Override
        public boolean equals(Object other) {
            if (this == other) {
                return true;
            }
            if (!(other instanceof Point)) {
                return false;
            }
            Point point = (Point) other;
            return x == point.x && y == point.y;
        }

        @Override
        public int hashCode() {
            return Objects.hash(x, y);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Point a = new Point(scanner.nextInt(), scanner.nextInt());
        Point b = new Point(scanner.nextInt(), scanner.nextInt());
        System.out.println(a.equals(b) ? "same" : "different");
    }
}`,
            answerWhy:
              '`this == other` 快速放行自身比较，`!(other instanceof Point)` 同时拦住 `null` 和无关类型，最后比对 `x` 和 `y`；`Objects.hash(x, y)` 确保相等坐标算出相同的哈希值。',
          },
        },
        {
          id: 'c5l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**万物皆承 Object**：不重写时，`toString` 只打类名加哈希，`equals` 只比 `==` 内存地址。',
              },
              {
                kind: 'general',
                text: '**成对绑定铁律**：只要重写了 `equals` 就必须用同一组字段重写 `hashCode`，确保“相等的对象必进同一个哈希桶”。',
              },
              {
                kind: 'general',
                text: '**签名防呆必贴 @Override**：`equals` 的参数永远是 `Object`，贴上 `@Override` 防止误写成重载。',
              },
              {
                kind: 'scenario',
                text: '`Point` 改造了友好的坐标打印；`BadPoint` 现场演示了漏写 `hashCode` 是如何让 `HashSet` 去重彻底失效的。',
              },
            ],
          },
        },
        {
          id: 'c5l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '@Override public boolean equals(Object o) { ... }\n// 偷懒没写 hashCode()',
                why: '平时单调 `a.equals(b)` 看不出毛病，一塞进 `HashMap` / `HashSet` 就查不到、去不掉重，排查起来极其折磨。',
                right: '永远把 `equals` 和 `hashCode` 当成连体婴一起生成或编写。',
              },
              {
                wrong: 'public boolean equals(Point other) { ... }',
                why: '参数不是 `Object`，没有覆盖 `Object.equals(Object)`，所有标准集合容器都不会调用你写的这个方法。',
                right: '@Override\npublic boolean equals(Object other) { ... }',
              },
              {
                wrong: '// 在 equals 里写：\nreturn this.name == other.name;',
                why: '类里面的 `String` 字段也是对象引用，用 `==` 比又掉回第 2 章的地址比较坑里去了！',
                right: 'return Objects.equals(this.name, other.name);',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c5l2',
      chapter: 5,
      title: '手写 equals / hashCode 与 Objects 工具',
      summary: '掌握三步走标准模板与 Objects.equals / Objects.hash，哪怕字段里藏着 null 或数组也能写得滴水不漏。',
      steps: [
        {
          id: 'c5l2-s1',
          type: 'goal',
          content: {
            text: '看懂并能徒手写出和 IntelliJ IDEA 自动生成一模一样的标准 `equals` / `hashCode`，并避开“把可变对象塞进 HashSet 后改字段”的深坑。',
            checklist: [
              '背熟 equals 三步曲：同地址快返 → 验类型排空 → 强转比字段',
              '会用 java.util.Objects.equals 与 Objects.hash 优雅防 null',
              '明白为什么作为 HashMap Key 的字段绝不能在入桶后修改',
            ],
          },
        },
        {
          id: 'c5l2-s2',
          type: 'concept',
          content: {
            title: 'IDE 生成那十几行代码到底在防什么？',
            paragraphs: [
              '在实际工作里我们常让 IDE 自动生成 `equals` 和 `hashCode`，但你得看得懂它每一行在防什么雷。标准的 `equals(Object o)` 永远是紧凑的**三步走**：① **`if (this == o) return true;`**（如果是自己跟自己比，不用往下拆字段了，直接秒回 `true`）；② **`if (o == null || getClass() != o.getClass()) return false;`**（或者没有子类继承细分时写 `if (!(o instanceof MyClass)) return false;`——顺手把 `o == null` 也安全挡掉了）；③ 放心强转类型，逐个比对核心业务字段。',
              '比对字段时不同类型各有讲究：基本整数/布尔直接用 `==`；对象引用（如 `String`）可能为 `null`，直接调 `this.name.equals(...)` 会炸空指针，用 JDK 1.7+ 自带的 **`Objects.equals(a, b)`** 最省心（两边都为 `null` 返回 `true`，一边为 `null` 返回 `false`，都不空才调 `a.equals(b)`）；浮点数用 `Double.compare(a, b) == 0`；数组字段则要用 `Arrays.equals(arr1, arr2)`。',
              '至于 `hashCode()`，经典算法是从 `1` 开始反复乘质数 `31` 再加字段哈希（`result = 31 * result + fieldHash`），日常不追求极致微秒级压榨时，直接写一句 **`return Objects.hash(field1, field2);`** 就行，底层自动帮你判空并按 `31` 累乘！',
            ],
            table: {
              headers: ['字段类型', 'equals 里怎么比最稳', 'hashCode 里怎么算'],
              rows: [
                ['`int / long / boolean`', '直接 `a == b`', '装进 `Objects.hash(...)` 或 `Long.hashCode(v)`'],
                ['`double / float`', '`Double.compare(a, b) == 0`（妥善处理 `NaN`）', '`Double.hashCode(v)`'],
                ['`String` / 其他引用对象', '`Objects.equals(a, b)`（自动防 `null`！）', '`Objects.hash(...)`（遇到 `null` 自动记为 `0`）'],
                ['一维数组 `int[] / String[]`', '`Arrays.equals(a, b)`（千万别对数组调 `.equals`！）', '`Arrays.hashCode(a)`'],
              ],
            },
            note: '**千万记住一条铁律**：对象一旦作为 Key 放进了 `HashMap` 或放进了 `HashSet`，**绝对不要再修改参与 `hashCode` 计算的字段**！否则它的新哈希变了，人却还躺在按旧哈希分进去的老筐里——你去查查不到，想 `remove` 删也删不掉，活生生变成内存钉子户！所以尽量用 `final` 不可变字段做 Key。',
          },
        },
        {
          id: 'c5l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：字段可能为 null 时，Objects.equals 稳如泰山',
                code: `import java.util.Objects;

class Profile {
    final String nickname;

    Profile(String nickname) {
        this.nickname = nickname;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof Profile)) {
            return false;
        }
        Profile profile = (Profile) other;
        return Objects.equals(nickname, profile.nickname);
    }

    @Override
    public int hashCode() {
        return Objects.hash(nickname);
    }
}

public class NullSafeEqualsDemo {
    public static void main(String[] args) {
        System.out.println(new Profile(null).equals(new Profile(null)));
        System.out.println(new Profile(null).equals(new Profile("Ada")));
    }
}`,
                output: 'true\nfalse',
                lineNotes: {
                  12: '第一步：同一个引用直接返回 `true`。',
                  15: '第二步：在 Java 里 `null instanceof 任何类` 永远是 `false`，一句话同时拦住了 `null` 和外星类型。',
                  19: '第三步：`Objects.equals` 安全兜底——两个未填昵称（`null`）的资料相等，一个 `null` 一个 `"Ada"` 不相等，全程零空指针风险。',
                  24: '`Objects.hash(null)` 安全返回固定整数，不会崩。',
                },
                takeaway: '**空安全口诀**：在 `equals` 里只要比引用类型字段，无脑上 `Objects.equals(this.f, that.f)`。',
              },
              {
                name: '场景 2：完整配齐 equals + hashCode 后，HashSet 精准去重',
                code: `import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

class Book {
    final String isbn;
    final String title;

    Book(String isbn, String title) {
        this.isbn = isbn;
        this.title = title;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (other == null || getClass() != other.getClass()) {
            return false;
        }
        Book book = (Book) other;
        return Objects.equals(isbn, book.isbn)
                && Objects.equals(title, book.title);
    }

    @Override
    public int hashCode() {
        return Objects.hash(isbn, title);
    }
}

public class BookSetDemo {
    public static void main(String[] args) {
        Set<Book> books = new HashSet<>();
        books.add(new Book("978-7-111", "Java 1.8 实战"));
        books.add(new Book("978-7-111", "Java 1.8 实战"));
        System.out.println(books.size());
    }
}`,
                output: '1',
                lineNotes: {
                  6: '参与哈希计算的 `isbn` 和 `title` 都声明为 `final`，杜绝入桶后被篡改。',
                  19: '这里展示了 IDE 默认生成的另一种写法 `getClass() != other.getClass()`，要求运行时必须是完完全全同一个类。',
                  29: '`equals` 比了哪几个字段，`Objects.hash` 就传完全相同的那几个字段。',
                  37: '第二次添加同书号同书名的对象时，`hashCode` 命中同一个桶、`equals` 确认为重复，自动去重，最终大小 `1`。',
                },
                takeaway: '**字段对齐原则**：`hashCode` 用到的字段集合必须是 `equals` 所比字段集合的同一套（或子集），绝不能多纳入 `equals` 没比的无关随机字段！',
              },
            ],
          },
        },
        {
          id: 'c5l2-s4',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '请把手动编写 `equals(Object other)` 方法内部的标准检查步骤按先后顺序排好：',
            lines: [
              'if (this == other) return true;',
              'if (!(other instanceof Item)) return false;',
              'Item that = (Item) other;',
              'return Objects.equals(this.name, that.name) && this.price == that.price;',
            ],
            explanation: '先做成本最低的自身地址判断 → 再验明类型正身并排除 `null`（否则直接强转会炸 `ClassCastException` 或空指针）→ 安全强转 → 逐字段比对。',
          },
        },
        {
          id: 'c5l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '执行 `java.util.Objects.equals(null, null)` 返回的布尔值是什么？',
            answers: ['true'],
            placeholder: 'true 或 false',
            explanation: '`Objects.equals(a, b)` 的源码只有一行：`return (a == b) || (a != null && a.equals(b));`。当两边都是 `null` 时，开头的 `a == b` 直接成立，安全返回 `true`！',
          },
        },
        {
          id: 'c5l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c5l2-item',
            task: '补全 `Item` 的 `equals` 与 `hashCode`（`name` 与 `price` 都相同时算同一件商品）。读入 `n` 及 `n` 条商品记录，放进 `HashSet` 去重后输出不同商品的数量。',
            io: `输入：整数 n，随后 n 行 "name price"
输出：去重后的 Item 数量
样例：输入 3 / book 10 / book 10 / pen 5 → 输出 2
约束：name 与 price 都参与相等判断。`,
            skeleton: `import java.util.HashSet;
import java.util.Objects;
import java.util.Scanner;
import java.util.Set;

public class Main {
    static class Item {
        final String name;
        final int price;

        Item(String name, int price) {
            this.name = name;
            this.price = price;
        }

        @Override
        public boolean equals(Object other) {
            // 按三步走比较 name 与 price
            return false;
        }

        @Override
        public int hashCode() {
            // 与 equals 使用相同字段
            return 0;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Set<Item> items = new HashSet<>();
        // 循环读入 n 个 Item（scanner.next() 和 scanner.nextInt()）并加入 items
        System.out.println(items.size());
    }
}`,
            hints: [
              '概念回顾：`HashSet.add` 去重全靠 `hashCode` 先分桶、`equals` 再核对，缺一不可。',
              '解题方向：`equals` 检查类型后用 `Objects.equals(name, item.name) && price == item.price`；`hashCode` 返回 `Objects.hash(name, price)`。',
              '关键细节：别忘了在 `main` 里写 `for` 循环读入 `n` 条数据塞进 `items`！',
            ],
            tests: [
              {
                label: '两条完全重复',
                kind: 'normal',
                stdin: '3\nbook 10\nbook 10\npen 5\n',
                expectedStdout: '2\n',
              },
              {
                label: '0 条商品',
                kind: 'edge',
                stdin: '0\n',
                expectedStdout: '0\n',
              },
              {
                label: '同名不同价不算重复',
                kind: 'tricky',
                stdin: '2\nbook 10\nbook 20\n',
                expectedStdout: '2\n',
              },
            ],
            answer: `import java.util.HashSet;
import java.util.Objects;
import java.util.Scanner;
import java.util.Set;

public class Main {
    static class Item {
        final String name;
        final int price;

        Item(String name, int price) {
            this.name = name;
            this.price = price;
        }

        @Override
        public boolean equals(Object other) {
            if (this == other) {
                return true;
            }
            if (!(other instanceof Item)) {
                return false;
            }
            Item item = (Item) other;
            return Objects.equals(name, item.name) && price == item.price;
        }

        @Override
        public int hashCode() {
            return Objects.hash(name, price);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Set<Item> items = new HashSet<>();
        for (int i = 0; i < n; i++) {
            items.add(new Item(scanner.next(), scanner.nextInt()));
        }
        System.out.println(items.size());
    }
}`,
            answerWhy:
              '`equals` 与 `hashCode` 同时锚定 `name` 和 `price` 两个 `final` 字段：完全一致的 `book 10` 被合并为 1 条，而价格不同的 `book 20` 正常保留。',
          },
        },
        {
          id: 'c5l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**手写 equals 固定三拍**：`this == other` 秒回 `true` → 类型不符（含 `null`）回 `false` → 强转后基本类型用 `==`、对象用 `Objects.equals`、数组用 `Arrays.equals`。',
              },
              {
                kind: 'general',
                text: '**hashCode 偷懒首选**：`Objects.hash(f1, f2, ...)` 一行搞定多字段组合与 `null` 防护；若含数组字段则单独传 `Arrays.hashCode(arr)`。',
              },
              {
                kind: 'general',
                text: '**Key 字段只读原则**：用作 `HashMap` Key 或放入 `HashSet` 的对象，参与哈希的字段一律设计成 `final` 不可变，杜绝入桶后改值失联。',
              },
              {
                kind: 'scenario',
                text: '`Profile` 展示了空昵称下的零异常判等；`Book` 与 `Item` 展示了业务实体在 `HashSet` 中的可靠去重。',
              },
            ],
          },
        },
        {
          id: 'c5l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'int[] tags;\n// equals 里直接写 Objects.equals(this.tags, that.tags)',
                why: 'Java 数组没有重写 `equals`！`Objects.equals` 调数组的 `.equals` 依然是在比数组内存地址！',
                right: '数组字段必须用 `Arrays.equals(this.tags, that.tags)`，哈希用 `Arrays.hashCode(this.tags)`。',
              },
              {
                wrong: 'Set<User> set = new HashSet<>();\nset.add(u);\nu.setEmail("new@example.com"); // email 参与了 hashCode！\nset.contains(u); // 居然返回 false！',
                why: '`u` 躺在旧 `email` 算出来的老桶里，`contains` 按新 `email` 跑去新桶找，当然找不着了！',
                right: '不要用可变字段做哈希依据；非改不可时，必须先 `set.remove(u)` → 改值 → 再 `set.add(u)`。',
              },
              {
                wrong: 'equals 比了 (id, name)，hashCode 却写成了 Objects.hash(id, name, updatedAt)',
                why: '`hashCode` 多塞了一个 `equals` 不关心的 `updatedAt`，导致两个 `equals` 为 `true` 的对象算出不同哈希值，直接违背契约！',
                right: '确保 `hashCode` 使用的字段不超出 `equals` 比较的字段范围。',
              },
            ],
          },
        },
      ],
    },
  ],
}

import type { Chapter } from '../../types/content'

export const chapter07: Chapter = {
  id: 'chapter-7',
  number: 7,
  title: '集合框架',
  subtitle: '按顺序排队选 List、自动去重选 Set、凭钥匙秒查选 Map——选对容器和遍历删除姿势，比死记几十个 API 有用得多。',
  lessons: [
    {
      id: 'c7l1',
      chapter: 7,
      title: 'Collection / List / Set / Map 的接口层次',
      summary: '装单件元素的归 Collection（List 有序可重、Set 去重），装“钥匙→值”成对数据的归 Map 独立门派。',
      steps: [
        {
          id: 'c7l1-s1',
          type: 'goal',
          content: {
            text: '理清 Java 集合框架的两大家族（`Collection` 与 `Map`），把你熟悉的 Go `slice/map`、Python `list/set/dict` 一一对应过来，养成“左边写接口、右边 new 实现”的习惯。',
            checklist: [
              '记住 Map 不继承 Collection（它存的是键值对，不是单个元素）',
              '三秒钟按业务需求选定 List、Set 还是 Map',
              '会用 Map.getOrDefault 优雅避开计数时的 null 拆箱空指针',
            ],
          },
        },
        {
          id: 'c7l1-s2',
          type: 'concept',
          content: {
            title: '三大主力容器：排队的、去重的、查字典的',
            paragraphs: [
              '前面学过原生数组 `int[]` 一旦定下长度就不能伸缩，删改元素全得自己挪。Java 标准库在 `java.util` 里备好了一整套能自动扩容的工具箱，统称**集合框架**，底下分成平起平坐的**两大家族**：',
              '第一大家族以 **`Collection`** 为总接口（每次往里塞一个独立元素），最常用的两个分支是：① **`List`（列表）**：按先后顺序排好队，允许放一模一样的重复元素，能用下标 `list.get(0)` 直接拿（默认主力实现是 **`ArrayList`**，相当于 Go 的 `slice`、Python 的 `list`）；② **`Set`（集）**：主打**唯一去重**，同一个东西塞十遍也只留一份（默认主力实现是 **`HashSet`**，相当于 Python 的 `set`，或者 Go 里常见的 `map[string]struct{}`）。',
              '第二大家族以 **`Map`** 为总接口（注意它**不继承** `Collection`！），专门存 **`Key → Value` 键值对**：钥匙（Key）绝不重复，拿着钥匙能瞬间查出对应的值（默认主力实现是 **`HashMap`**，相当于 Go 的 `map`、Python 的 `dict`）。',
              '写代码时记住一个地道习惯：**左边变量类型写接口（`List<String> names`），右边 `new` 具体实现（`= new ArrayList<>()`）**。这样以后想换成别的 `List` 实现，下面几十行调用代码一个字都不用改！',
            ],
            table: {
              headers: ['你想解决什么问题', '左边声明什么接口', '右边最常 new 哪个类', '对标 Go / Python'],
              rows: [
                ['按顺序存一串数据、允许重复、按下标读', '`List<E>`', '`new ArrayList<>()`', 'Go `[]T` / Python `list`'],
                ['只关心“出现过没有”、自动剔除重复项', '`Set<E>`', '`new HashSet<>()`（要保序用 `LinkedHashSet`）', 'Go `map[T]bool` / Python `set`'],
                ['凭唯一 ID / 名称快速查关联信息', '`Map<K, V>`', '`new HashMap<>()`', 'Go `map[K]V` / Python `dict`'],
                ['先进先出排队 / 栈操作', '`Deque<E>`', '`new ArrayDeque<>()`', 'Python `collections.deque`'],
              ],
            },
            note: '和 Go 的 `m["missing"]` 会返回类型零值（比如 `0`）不同：**Java 的 `map.get("missing")` 查不到时一律返回 `null`**！做词频统计千万别直接写 `map.get(k) + 1`，用 **JDK 1.8 新增的 `map.getOrDefault(k, 0) + 1`** 既短又绝对不会空指针！',
          },
        },
        {
          id: 'c7l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：List 原样保留重复 vs LinkedHashSet 保序去重',
                code: `import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

public class ListVsSetDemo {
    public static void main(String[] args) {
        List<String> clicks = new ArrayList<>();
        clicks.add("首页");
        clicks.add("商品页");
        clicks.add("首页");

        Set<String> uniquePages = new LinkedHashSet<>(clicks);
        System.out.println("全部点击轨迹：" + clicks);
        System.out.println("去重访问页面：" + uniquePages);
    }
}`,
                output: '全部点击轨迹：[首页, 商品页, 首页]\n去重访问页面：[首页, 商品页]',
                lineNotes: {
                  8: '左边写接口 `List<String>`，右边 `new ArrayList<>()`（JDK 1.7+ 右边尖括号里不用重复写类型，叫菱形语法 `<>`）。',
                  11: '第二次点“首页”，`List` 老老实实追加在队尾。',
                  13: '几乎所有集合类都支持“把另一个集合直接传进构造器一键转换”：`LinkedHashSet` 既帮你去了重，又贴心地保留了第一次出场的顺序！',
                },
                takeaway: '**集合互转小妙招**：想给一个 `List` 去重并保住原顺序？一行 `new ArrayList<>(new LinkedHashSet<>(list))` 直接搞定！',
              },
              {
                name: '场景 2：JDK 1.8 getOrDefault 一行搞定 Map 词频统计',
                code: `import java.util.HashMap;
import java.util.Map;

public class WordCountDemo {
    public static void main(String[] args) {
        String[] langs = { "java", "go", "java", "python", "java" };
        Map<String, Integer> counts = new HashMap<>();
        for (String lang : langs) {
            counts.put(lang, counts.getOrDefault(lang, 0) + 1);
        }
        System.out.println("java 次数=" + counts.get("java"));
        System.out.println("rust 次数=" + counts.get("rust"));
    }
}`,
                output: 'java 次数=3\nrust 次数=null',
                lineNotes: {
                  7: '泛型里不能写基本类型 `int`，所以值类型用包装类 `Integer`。',
                  9: '`getOrDefault(lang, 0)`：以前没见过这个词就拿默认值 `0`，见过就拿旧次数，加 1 后 `put` 覆盖写回。',
                  12: '直接调 `get("rust")` 时，没存过的 Key 返回的是 `null` 而不是 `0`。',
                },
                takeaway: '**对比 Go 的重要差异**：在 Go 里 `counts["rust"]` 读出 `0`，在 Java 里 `counts.get("rust")` 读出 `null`，千万留意自动拆箱！',
              },
            ],
          },
        },
        {
          id: 'c7l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '关于 Java 集合框架的继承关系，下面哪句话是正确的？',
            options: [
              '`List`、`Set`、`Map` 全都继承自 `Collection` 接口',
              '`List` 和 `Set` 继承自 `Collection`，而 `Map` 是独立接口、不继承 `Collection`',
              '`ArrayList` 继承自 `HashMap`',
              '`Map` 允许放入两个完全相等（`equals` 为真）的 Key',
            ],
            answerIndex: 1,
            explanation: '`Collection` 代表“一兜单件元素”（`add(E)`），而 `Map` 代表“成对的键值映射”（`put(K, V)`），方法签名完全不同，因此 `Map` 自成一派；向 `Map` 里 `put` 重复的 Key 会用新 Value 覆盖旧 Value。',
          },
        },
        {
          id: 'c7l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '已知空的 `Map<String, Integer> m = new HashMap<>();`，先执行 `m.put("a", 10);`，再执行 `m.put("a", 25);`，此时 `m.get("a")` 的结果是多少？',
            answers: ['25'],
            placeholder: '填写最终整数',
            explanation: '`Map` 的 Key 是唯一的：对同一个 Key 再次 `put` 会用新值 `25` 覆盖原来的旧值 `10`（顺便一提，`put` 方法那一次的返回值其实是刚被顶替掉的旧值 `10`）。',
          },
        },
        {
          id: 'c7l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c7l1-unique',
            task: '读入整数 `n` 和随后的 `n` 个单词，输出其中不重复单词的个数。',
            io: `输入：n，随后 n 个单词（空白分隔）
输出：不同单词的数量
样例：输入 "4 a b a c" → 输出 3
约束：n ≥ 0；只统计不同单词数。`,
            skeleton: `import java.util.HashSet;
import java.util.Scanner;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Set<String> words = new HashSet<>();
        // 循环读入 n 个单词加入 words
        System.out.println(words.size());
    }
}`,
            hints: [
              '概念回顾：`Set` 会自动过滤掉已经存在的元素，`words.size()` 就是不同单词的总数。',
              '解题方向：循环 `n` 次，每次 `words.add(scanner.next());`。',
              '关键 API：`Set.add`、`Set.size`。',
            ],
            tests: [
              {
                label: '含重复单词',
                kind: 'normal',
                stdin: '4 a b a c\n',
                expectedStdout: '3\n',
              },
              {
                label: '0 个单词',
                kind: 'edge',
                stdin: '0\n',
                expectedStdout: '0\n',
              },
              {
                label: '全部一模一样',
                kind: 'tricky',
                stdin: '3 x x x\n',
                expectedStdout: '1\n',
              },
            ],
            answer: `import java.util.HashSet;
import java.util.Scanner;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Set<String> words = new HashSet<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        System.out.println(words.size());
    }
}`,
            answerWhy:
              '`String` 已经正确实现了 `hashCode` 与 `equals`，塞进 `HashSet` 时重复项会被自动忽略，最终 `size()` 即去重计数。',
          },
        },
        {
          id: 'c7l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**三秒选型口诀**：要排队留重复选 `List`（`ArrayList`）；要去重查存在选 `Set`（`HashSet`）；要凭键查值选 `Map`（`HashMap`）。',
              },
              {
                kind: 'general',
                text: '**面向接口声明变量**：写 `List<User> list = new ArrayList<>();`，别把变量死死绑在具体类名 `ArrayList<User>` 上。',
              },
              {
                kind: 'general',
                text: '**提防 Map.get 返回 null**：查不到 Key 时返回 `null`，配合包装类运算前善用 `getOrDefault(key, defaultValue)`。',
              },
              {
                kind: 'scenario',
                text: '页面点击轨迹用 `List` 记全量、转 `LinkedHashSet` 看独立页面；词频统计用 `HashMap` + `getOrDefault` 一行累加。',
              },
            ],
          },
        },
        {
          id: 'c7l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'Map<String, Integer> map = new HashMap<>();\nint next = map.get("score") + 1;',
                why: '`"score"` 还没存过，`map.get` 返回 `null`，紧接着 `+ 1` 触发自动拆箱当场抛 `NullPointerException`！',
                right: 'int next = map.getOrDefault("score", 0) + 1;',
              },
              {
                wrong: 'List<int> nums = new ArrayList<>(); // 编译报错！',
                why: 'Java 泛型集合只能装对象引用，不能直接写基本类型 `int`。',
                right: 'List<Integer> nums = new ArrayList<>();',
              },
              {
                wrong: '把数据塞进 HashSet 后，指望遍历出来的顺序和塞进去的顺序一致。',
                why: '`HashSet` 按哈希桶散列存放，遍历顺序看起来乱序且扩容后还会变！',
                right: '既要去重又要保留插入顺序，改用 `new LinkedHashSet<>()`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c7l2',
      chapter: 7,
      title: 'ArrayList 与 LinkedList 的复杂度',
      summary: '95% 的列表场景无脑选 ArrayList；搞清“连续排座”和“手拉手寻人”的底层画面，不用死记大 O 表格。',
      steps: [
        {
          id: 'c7l2-s1',
          type: 'goal',
          content: {
            text: '看透 `ArrayList`（动态数组）和 `LinkedList`（双向链表）在内存里长什么样，明白为什么实战中几乎一边倒地推荐 `ArrayList` 和 `ArrayDeque`。',
            checklist: [
              '说出 ArrayList 按下标 get(i) 为什么能一步到位 O(1)',
              '明白为什么对 LinkedList 写 for + get(i) 会慢成灾难 O(n²)',
              '知道需要双端队列/栈时优先用 ArrayDeque 而不是 Stack 或 LinkedList',
            ],
          },
        },
        {
          id: 'c7l2-s2',
          type: 'concept',
          content: {
            title: '电影院连排座位 vs 铁索连环船',
            paragraphs: [
              '很多面试题爱问 `ArrayList` 和 `LinkedList` 的区别，其实只要脑子里有两幅画面就永远忘不掉：',
              '**`ArrayList` 就像电影院编号整齐的一排连座**（底层就是一个 `Object[]` 连续数组，满了自动按 **1.5 倍**换个大影厅拷过去，跟 Go 的 `slice` 一模一样）：你想找第 500 号座位（`list.get(500)`），拿首地址做一次乘法一步就到了（**`O(1)`**）；往队尾加人也很快（平均 **`O(1)`**）。唯独往**排头或正中间硬塞一个人**（`list.add(0, x)`）麻烦——后面几百个人全得起身往后挪一个座（**`O(n)`**）。',
              '**`LinkedList` 则像零散漂在湖面上、只靠铁链前后相连的小船**（双向链表，每个节点带着 `prev` 和 `next` 两个指针）：在队伍最头或最尾挂一艘新船很快（`addFirst / removeFirst` 是 **`O(1)`**）；可一旦你想找第 500 艘船（`list.get(500)`），没法飞过去，只能从第 1 艘船顺着铁链一艘一艘数过去（**`O(n)`**）！而且每艘小船都要额外背两个指针对象头，既费内存又对 CPU 缓存极不友好。',
              '**实战一句话结论**：日常列表 **95% 以上直接用 `ArrayList`**；哪怕真需要频繁在头尾进出的队列或栈，JDK 官方也更推荐用基于循环数组的 **`ArrayDeque`**，比 `LinkedList` 更快更省内存！',
            ],
            table: {
              headers: ['操作动作', 'ArrayList（连续动态数组）', 'LinkedList（双向链表）'],
              rows: [
                ['按下标读 `get(i)`', '**`O(1)` 极快**（直接算偏移）', '**`O(n)` 慢**（从头/尾挨个数节点）'],
                ['往末尾追加 `add(e)`', '均摊 **`O(1)`**（偶尔 1.5 倍扩容）', '**`O(1)`**（但每次都要 `new Node` 节点对象）'],
                ['往正中间插删 `add(i, e)`', '**`O(n)`**（整块内存后移拷贝）', '总计仍是 **`O(n)`**（改指针虽 `O(1)`，但数到第 `i` 个位置要先花 `O(n)`！）'],
                ['往排头插删 `addFirst/add(0,e)`', '**`O(n)`**（全员后移）', '**`O(1)`**（若做队列建议优先选 `ArrayDeque`）'],
              ],
            },
            note: '如果你大概知道待会儿要塞进 10000 条数据，创建时顺手写 `new ArrayList<>(10000)` 预留好座位，连中途扩容搬家的开销都能彻底省掉！',
          },
        },
        {
          id: 'c7l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：ArrayList 秒读任意下标与指定位置插入',
                code: `import java.util.ArrayList;
import java.util.List;

public class ArrayListOpsDemo {
    public static void main(String[] args) {
        List<Integer> squares = new ArrayList<>(8);
        for (int i = 0; i < 5; i++) {
            squares.add(i * i);
        }
        System.out.println("下标 3 的元素：" + squares.get(3));
        squares.add(0, -1);
        System.out.println("排头插入后：" + squares);
    }
}`,
                output: '下标 3 的元素：9\n排头插入后：[-1, 0, 1, 4, 9, 16]',
                lineNotes: {
                  6: '预留初始容量 `8`（注意此时 `squares.size()` 仍然是 `0`，容量不等于元素个数！）。',
                  10: '`get(3)` 直接取第 4 个元素 `9`，`O(1)` 一步到位。',
                  11: '`add(0, -1)` 把 `-1` 插到最前面，后面的 `0, 1, 4, 9, 16` 自动依次往后挪一位。',
                },
                takeaway: '**区分容量（capacity）与大小（size）**：`new ArrayList<>(8)` 只是备了 8 把空椅子，`size()` 依然是 `0`，此时直接 `get(0)` 会报越界！',
              },
              {
                name: '场景 2：头尾进出排队——用 ArrayDeque 当双端队列',
                code: `import java.util.ArrayDeque;
import java.util.Deque;

public class DequeDemo {
    public static void main(String[] args) {
        Deque<String> tasks = new ArrayDeque<>();
        tasks.addLast("普通任务1");
        tasks.addLast("普通任务2");
        tasks.addFirst("紧急加塞任务");

        while (!tasks.isEmpty()) {
            System.out.println("执行：" + tasks.pollFirst());
        }
    }
}`,
                output: '执行：紧急加塞任务\n执行：普通任务1\n执行：普通任务2',
                lineNotes: {
                  6: '`Deque`（双端队列）两头都能进出，底层用循环数组 `ArrayDeque` 实现，头尾操作全都是真 `O(1)`。',
                  9: '`addFirst` 直接插到队头，不用像 `ArrayList` 那样挪动后面所有人。',
                  12: '`pollFirst()` 从队头取出并移除（队列空时返回 `null`）。',
                },
                takeaway: '**告别老古董 Stack**：JDK 1.0 留下的 `java.util.Stack` 性能差，写栈（`push/pop`）或队列（`offer/poll`）在 JDK 1.8 一律用 `ArrayDeque`！',
              },
            ],
          },
        },
        {
          id: 'c7l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '把 5 万个元素装进 `LinkedList<String> list`，然后写 `for (int i = 0; i < list.size(); i++) { sum += list.get(i).length(); }`，会发生什么？',
            options: [
              '和 `ArrayList` 一样快，几毫秒跑完',
              '编译报错，`LinkedList` 没有 `get(i)` 方法',
              '慢得像卡死一样！因为每轮 `list.get(i)` 都要顺着链表重数一遍，总耗时退化成平方级 `O(n²)`',
              '抛出 `ConcurrentModificationException`',
            ],
            answerIndex: 2,
            explanation: '这是线上真实出现过的性能事故！`LinkedList` 虽然提供了 `get(i)`，但每次调用都要从头（或尾）走最多一半链表，5 万次循环下来走了好几亿步指针！遍历链表只能用增强 `for (String s : list)` 或 `Iterator`。',
          },
        },
        {
          id: 'c7l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '执行 `List<String> list = new ArrayList<>(100);` 之后，立刻打印 `list.size()`，输出的整数是多少？',
            answers: ['0'],
            placeholder: '填写整数',
            explanation: '传给构造器的 `100` 是底层预分配数组的**容量（capacity）**，还没 `add` 任何元素前，列表里的实际元素个数 `size()` 永远是 **`0`**！',
          },
        },
        {
          id: 'c7l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c7l2-reverse',
            task: '读入 `n` 个整数存入 `ArrayList`，利用 `ArrayList` 高效的 `get(i)` 下标访问，按**倒序**每行输出一个整数。',
            io: `输入：n，随后 n 个整数
输出：倒序后的每个整数，各占一行
样例：输入 "3 1 2 3" → 输出 3 换行 2 换行 1
约束：n ≥ 1；按下标倒序遍历输出。`,
            skeleton: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<Integer> nums = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            nums.add(scanner.nextInt());
        }
        // 从最后一个下标 nums.size() - 1 倒着走到 0 并逐行打印
    }
}`,
            hints: [
              '概念回顾：`ArrayList` 的最后一个合法下标是 `nums.size() - 1`，第一个下标是 `0`。',
              '解题方向：写 `for (int i = nums.size() - 1; i >= 0; i--)`，打印 `nums.get(i)`。',
              '关键 API：`nums.get(i)`。',
            ],
            tests: [
              {
                label: '三个数字',
                kind: 'normal',
                stdin: '3 1 2 3\n',
                expectedStdout: '3\n2\n1\n',
              },
              {
                label: '单个数字',
                kind: 'edge',
                stdin: '1 5\n',
                expectedStdout: '5\n',
              },
              {
                label: '包含负数与 0',
                kind: 'tricky',
                stdin: '4 -1 0 7 -2\n',
                expectedStdout: '-2\n7\n0\n-1\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<Integer> nums = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            nums.add(scanner.nextInt());
        }
        for (int i = nums.size() - 1; i >= 0; i--) {
            System.out.println(nums.get(i));
        }
    }
}`,
            answerWhy:
              '`ArrayList` 按下标随机读取每次都是 `O(1)`，从 `size() - 1` 递减到 `0` 总耗时严格为线性 `O(n)`。',
          },
        },
        {
          id: 'c7l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**日常默认选 ArrayList**：连续内存紧凑、CPU 缓存友好、按下标随机读 `O(1)`、尾部追加均摊 `O(1)`；已知大致规模时传初始容量减少扩容。',
              },
              {
                kind: 'general',
                text: '**双端队列/栈选 ArrayDeque**：需要频繁在队头和队尾同时进出时，`ArrayDeque` 比 `LinkedList` 和老旧的 `Stack` 都更优秀。',
              },
              {
                kind: 'general',
                text: '**严禁对 LinkedList 用下标循环**：链表随机定位是 `O(n)`，套在 `for` 循环里调 `get(i)` 会直接劣化成 `O(n²)`。',
              },
              {
                kind: 'scenario',
                text: '平方数列表展示了 `ArrayList` 的随机读取与头部插入位移；任务调度展示了 `ArrayDeque` 头尾进出的加塞能力。',
              },
            ],
          },
        },
        {
          id: 'c7l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'LinkedList<User> users = ...;\nfor (int i = 0; i < users.size(); i++) {\n    process(users.get(i));\n}',
                why: '把链表当数组按下标遍历，数据量一上万 CPU 直接飙高卡死。',
                right: '改用 `ArrayList`，或用增强 `for (User u : users)`（底层走链表指针一步步往后滑，保持 `O(n)`）。',
              },
              {
                wrong: 'List<Integer> list = new ArrayList<>(10);\nlist.set(0, 42); // IndexOutOfBoundsException！',
                why: '初始容量 `10` 不代表里面已经有 10 个元素！此时 `size()` 是 `0`，`set(0, ...)` 只能修改已存在下标的元素。',
                right: '添加新元素应该调 `list.add(42)`。',
              },
              {
                wrong: 'ArrayDeque<String> dq = new ArrayDeque<>();\ndq.addLast(null); // NullPointerException！',
                why: '`ArrayDeque` 内部用 `null` 标记空槽位，所以明确**禁止存入 `null` 元素**。',
                right: '队列中不要存 `null`（用空对象或 `Optional` 代替）。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c7l3',
      chapter: 7,
      title: 'HashSet / TreeSet 与 HashMap / TreeMap',
      summary: '追求极速查找用 Hash（O(1) 但乱序），要求自动按大小排好序用 Tree（红黑树 O(log n)），想要记住插入先后用 LinkedHash。',
      steps: [
        {
          id: 'c7l3-s1',
          type: 'goal',
          content: {
            text: '搞懂 JDK 1.8 里 `HashMap`（数组 + 链表 + 红黑树）是怎么干活的，并能在 `Hash`、`LinkedHash`、`Tree` 三兄弟之间精准对号入座。',
            checklist: [
              '看懂 JDK 1.8 HashMap 哈希桶 + 冲突链表/红黑树的结构',
              '分清无序极速（Hash）、保插入序（LinkedHash）、自动排序（Tree）',
              '知道往 TreeSet/TreeMap 塞自定义对象必须提供比较规则（Comparable / Comparator）',
            ],
          },
        },
        {
          id: 'c7l3-s2',
          type: 'concept',
          content: {
            title: 'Hash、LinkedHash、Tree 三兄弟怎么挑？',
            paragraphs: [
              '`Set` 和 `Map` 各自都有名字前缀完全对应的三兄弟（其实 **`HashSet` 底层就是拿一个 `HashMap` 当底座**，把元素存成 Key、Value 填个假占位对象，`TreeSet` 底层同理就是个 `TreeMap`！）：',
              '① **`HashMap` / `HashSet`（追求最快速度，不管顺序）**：在 **JDK 1.8** 里，`HashMap` 底层是**“哈希桶数组 + 链表 + 红黑树”**——存数据时先对 Key 的 `hashCode()` 做高位扰动并算出桶下标，桶是空的就直接坐下；要是碰巧和别的 Key 撞进同一个桶（哈希冲突），就拉出一条单向链表挂在后面；如果冲突太猛导致**单条链表长度达到 `8` 且总桶数达到 `64`**，JDK 1.8 会自动把这条长链表升级成**红黑树**，把最坏查找时间从 `O(n)` 救回 `O(log n)`！平均查找只需 **`O(1)`**，但遍历出来没有任何顺序保证。',
              '② **`LinkedHashMap` / `LinkedHashSet`（既要 `O(1)` 快，又要记住谁先来谁后到）**：在 `HashMap` 的基础上额外穿了一根双向链表记住插入顺序，遍历出来严格按照你 `put / add` 的先后顺序。',
              '③ **`TreeMap` / `TreeSet`（要求 Key 时刻按大小/字典序自动排好队）**：底层直接是一棵**红黑树**，每次增删查都是 **`O(log n)`**。因为树节点要不停比大小决定往左拐还是往右拐，放进去的 Key **必须能比大小**（要么类自身实现 `Comparable`，要么创建 `new TreeMap<>(comparator)` 时传一个比较器，而且**不允许放 `null` Key**，因为 `null` 没法跟别人比大小！）。',
            ],
            table: {
              headers: ['前缀家族', '遍历出来的顺序', '查找/插入速度', '对 Key / 元素的硬性要求'],
              rows: [
                ['`HashMap` / `HashSet`', '乱序（扩容后还会变）', '**最快 平均 `O(1)`**', '正确重写 `hashCode()` + `equals()`（允许 1 个 `null` Key）'],
                ['`LinkedHashMap` / `LinkedHashSet`', '**严格保留插入先后顺序**', '**平均 `O(1)`**', '正确重写 `hashCode()` + `equals()`'],
                ['`TreeMap` / `TreeSet`', '**按大小 / 字典序自动升序（或自定义序）**', '**`O(log n)`**', '实现 `Comparable` 或传 `Comparator`（**严禁 `null` Key**！）'],
              ],
            },
            note: '日常开发 90% 的键值表选 `HashMap`；生成签名参数（比如微信/支付宝接口要求所有参数按字母序排列拼接）选 `TreeMap`；做固定容量 LRU 淘汰缓存或保序导出选 `LinkedHashMap`。',
          },
        },
        {
          id: 'c7l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：HashSet 极速去重与 O(1) 白名单查询',
                code: `import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class WhitelistDemo {
    public static void main(String[] args) {
        Set<String> allowIps = new HashSet<>(Arrays.asList(
                "10.0.0.1", "10.0.0.2", "10.0.0.1"
        ));
        System.out.println("白名单条数：" + allowIps.size());
        System.out.println("10.0.0.2 放行？" + allowIps.contains("10.0.0.2"));
    }
}`,
                output: '白名单条数：2\n10.0.0.2 放行？true',
                lineNotes: {
                  7: '用 JDK 1.8 的 `Arrays.asList(...)` 准备初始名单喂给 `HashSet`，重复的 `"10.0.0.1"` 自动合并。',
                  11: '`allowIps.contains(...)` 走哈希定位只需 `O(1)`！如果白名单有 1 万个 IP，用 `ArrayList.contains` 每次得挨个扫 1 万遍，换 `HashSet.contains` 一步就命中。',
                },
                takeaway: '**高频性能优化点**：但凡代码里出现“反复在列表里调 `list.contains(x)` 查在不在”，立刻把那个列表换成 `HashSet`！',
              },
              {
                name: '场景 2：TreeMap 自动按 Key 字典序排好并查最近区间',
                code: `import java.util.Map;
import java.util.TreeMap;

public class SortedParamDemo {
    public static void main(String[] args) {
        TreeMap<String, String> params = new TreeMap<>();
        params.put("timestamp", "1700000000");
        params.put("appId", "wx123");
        params.put("nonce", "abc");

        for (Map.Entry<String, String> entry : params.entrySet()) {
            System.out.println(entry.getKey() + "=" + entry.getValue());
        }
    }
}`,
                output: 'appId=wx123\nnonce=abc\ntimestamp=1700000000',
                lineNotes: {
                  6: '故意乱序塞入 `timestamp`、`appId`、`nonce`。',
                  11: '遍历 `Map` 最高效的姿势是遍历 `entrySet()`，一次同时拿到钥匙 `getKey()` 和值 `getValue()`（避免先拿 `keySet` 再调 `map.get` 查第二遍）。',
                  12: '因为 `String` 实现了字典序 `Comparable`，打印出来自动按 `a → n → t` 整整齐齐排好！',
                },
                takeaway: '**遍历 Map 的标准姿势**：需要同时读 Key 和 Value 时，优先遍历 `map.entrySet()`（或 Java 8 的 `map.forEach((k, v) -> ...)`）。',
              },
            ],
          },
        },
        {
          id: 'c7l3-lab',
          type: 'lab',
          content: {
            labId: 'hashmap-buckets',
            title: 'HashMap 哈希桶寻址与冲突实验台',
            intro: '先在默认模式下点「插入冲突 Key」观察同一个桶里是怎么拉出链表的；再切到右边「忘了写 hashCode()」模式点查找，亲眼看看刚放进去的数据是怎么在眼皮底下丢掉的！',
          },
        },
        {
          id: 'c7l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在 JDK 1.8 中，当 `HashMap` 某一个桶里的冲突链表越拉越长时，满足什么条件会自动转化成红黑树？',
            options: [
              '只要桶里有 2 个元素发生冲突就立刻变红黑树',
              '单条链表长度达到 `8`，且当前桶数组总容量达到 `64`（若桶数不足 64 会优先扩容桶数组）',
              '`HashMap` 永远只用链表，只有 `TreeMap` 才用红黑树',
              '元素总数超过 100 时整个 `HashMap` 变成 `TreeMap`',
            ],
            answerIndex: 1,
            explanation: 'JDK 1.8 对 `HashMap` 的经典升级！桶数组还很小时（`< 64`）扩容就能把冲突散开；只有桶数组已经 `>= 64` 且某条链表长度仍 `>= 8` 时，才把那一个桶树化成红黑树防恶意哈希碰撞退化。',
          },
        },
        {
          id: 'c7l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '`HashMap` 允许存入 1 个为 `null` 的 Key，所以 `TreeMap` 也同样允许执行 `treeMap.put(null, "val")`。',
            answer: false,
            explanation: '`HashMap` 把 `null` Key 特殊规定哈希值为 `0` 放进 0 号桶；但 `TreeMap` 每次插入都要调用比较逻辑（`key.compareTo(...)`）给节点排大小位置，传入 `null` Key 会直接抛出 `NullPointerException`！',
          },
        },
        {
          id: 'c7l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c7l3-sorted',
            task: '读入 `n` 个单词，利用 `TreeSet` 自动去重并按字典序升序排列，最后用单个空格连接成一行输出。',
            io: `输入：n，随后 n 个单词
输出：去重并按字典序排好后的单词，单个空格分隔
样例：输入 "5 banana apple banana cherry apple" → 输出 apple banana cherry
约束：n ≥ 1；使用 TreeSet。`,
            skeleton: `import java.util.Scanner;
import java.util.Set;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Set<String> words = new TreeSet<>();
        // 读入 n 个单词加入 TreeSet，并用空格连接输出
    }
}`,
            hints: [
              '概念回顾：`TreeSet<String>` 会在 `add` 时自动去重，且迭代顺序天然就是字典升序。',
              '解题方向：循环读完后，直接用 Java 8 的 `String.join(" ", words)` 就能把任意 `Iterable<String>` 用空格拼好！',
              '关键 API：`TreeSet.add`、`String.join(" ", words)`。',
            ],
            tests: [
              {
                label: '乱序且含重复单词',
                kind: 'normal',
                stdin: '5 banana apple banana cherry apple\n',
                expectedStdout: 'apple banana cherry\n',
              },
              {
                label: '单个单词',
                kind: 'edge',
                stdin: '1 solo\n',
                expectedStdout: 'solo\n',
              },
              {
                label: '完全逆序输入',
                kind: 'tricky',
                stdin: '3 c b a\n',
                expectedStdout: 'a b c\n',
              },
            ],
            answer: `import java.util.Scanner;
import java.util.Set;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Set<String> words = new TreeSet<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        System.out.println(String.join(" ", words));
    }
}`,
            answerWhy:
              '`TreeSet` 一步包办了去重与红黑树字典序维护；JDK 1.8 的 `String.join(" ", words)` 接收任意 `CharSequence` 集合并用分隔符优雅拼接。',
          },
        },
        {
          id: 'c7l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**三兄弟对号入座**：默认只求快用 `HashMap / HashSet`；要保留插入顺序用 `LinkedHashMap / LinkedHashSet`；要按 Key 大小自动排序用 `TreeMap / TreeSet`。',
              },
              {
                kind: 'general',
                text: '**两套底层凭据别搞混**：`Hash` 家族认的是 `hashCode() + equals()`；`Tree` 家族认的是 `Comparable.compareTo` 或传入的 `Comparator`（且拒绝 `null`）。',
              },
              {
                kind: 'general',
                text: '**高频查在不在换 Set**：把大数据量的白名单/黑名单从 `List` 换成 `HashSet`，`contains` 查询直接从 `O(n)` 质变到 `O(1)`。',
              },
              {
                kind: 'scenario',
                text: 'IP 白名单利用 `HashSet` 秒级判存；接口参数利用 `TreeMap` 自动按字母序规整输出。',
              },
            ],
          },
        },
        {
          id: 'c7l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'class User { String name; }\nSet<User> set = new TreeSet<>();\nset.add(new User()); // 运行时直接炸 ClassCastException！',
                why: '`User` 既没实现 `Comparable` 接口，建 `TreeSet` 时也没传 `Comparator` 比较器，红黑树不知道怎么比大小！',
                right: 'Set<User> set = new TreeSet<>((a, b) -> a.name.compareTo(b.name));',
              },
              {
                wrong: 'for (String k : map.keySet()) {\n    String v = map.get(k); // 白白多查了一遍哈希表\n}',
                why: '已经遍历拿到 Key 了又回头去 `map.get(k)` 再算一次哈希查 Value，纯粹浪费功夫。',
                right: '遍历 `for (Map.Entry<String, String> e : map.entrySet())` 或 `map.forEach((k, v) -> ...)`。',
              },
              {
                wrong: '多线程并发同时往同一个 HashMap 里 put 数据。',
                why: '`HashMap` 不是线程安全的！多线程并发扩容写入会导致数据丢失甚至内部节点错乱（并发场景请用 `ConcurrentHashMap`）。',
                right: '跨线程共享键值表一律换用 `java.util.concurrent.ConcurrentHashMap`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c7l4',
      chapter: 7,
      title: '遍历方式、删除元素与 JDK 1.8 集合工具',
      summary: '增强 for 边逛边删必炸并发修改异常，安全删除认准 removeIf / Iterator；同时分清 JDK 1.8 里 Arrays.asList 的“定长陷阱”。',
      steps: [
        {
          id: 'c7l4-s1',
          type: 'goal',
          content: {
            text: '避开集合遍历时直接 `list.remove` 爆炸的头号高频坑，熟练用好 JDK 1.8 的 `removeIf`，并彻底分清 `Arrays.asList`、`Collections.unmodifiableList` 与 `new ArrayList<>(...)` 三者的可变边界。',
            checklist: [
              '明白为什么增强 for 里调 list.remove 会抛 ConcurrentModificationException',
              '首选 JDK 1.8 的 list.removeIf(x -> ...) 一行安全按条件删元素',
              '牢记 Arrays.asList 返回的是“能改值但不能增删长度”的定长列表',
            ],
          },
        },
        {
          id: 'c7l4-s2',
          type: 'concept',
          content: {
            title: '边遍历边删元素的正确姿势，以及 Arrays.asList 的伪装',
            paragraphs: [
              '几乎每个 Java 程序员都踩过这个炸雷：写着 `for (String s : list)` 增强 `for` 循环，顺手在里面写了一句 `if (...) list.remove(s);`，一跑直接炸出吓人的 **`ConcurrentModificationException`（并发修改异常）**——明明只有一个线程，哪来的并发？原来增强 `for` 背后偷偷建了一个**迭代器（`Iterator`）**按账本版本（`modCount`）往下点名；你绕开迭代器直接让 `list.remove` 把队伍抽掉一个人，迭代器下一轮核对账本发现人数对不上了，当场罢工报错！',
              '想在遍历途中安全删人，只有两条正道：① 最推荐 **JDK 1.8 新增的 `list.removeIf(item -> 条件)`**，一行 Lambda 干净利落；② 老派写法：显式拿到 `Iterator<T> it = list.iterator();`，调**迭代器自己的 `it.remove()`**（由点名员亲自划掉名册，账本自然同步）。',
              '另一个在 **JDK 1.8** 项目里天天见的坑是快速建列表：很多同学写 `List<String> list = Arrays.asList("a", "b");`，接着调 `list.add("c")` 又当场炸出 **`UnsupportedOperationException`**！因为 `Arrays.asList` 返回的并不是咱们熟悉的 `java.util.ArrayList`，而是 `Arrays` 内部一个直接包裹原数组的**定长视图**——调 `set(0, "x")` 改元素可以，但凡想 `add` 或 `remove` 改变长度门儿都没有！',
            ],
            table: {
              headers: ['JDK 1.8 常见建列表写法', '能不能 set(i, v) 改值', '能不能 add / remove 伸缩', '适用场景'],
              rows: [
                ['`Arrays.asList("a", "b")`', '能（会连带改底层数组）', '**不能！** 抛 `UnsupportedOperationException`', '临时传给只读方法当参数'],
                ['`Collections.unmodifiableList(list)`', '**不能！** 彻底只读', '**不能！** 彻底只读', '封装类对外返回只读集合视图'],
                ['`Collections.singletonList("only")` / `emptyList()`', '**不能！**', '**不能！**', '省内存地返回单元素或空只读列表'],
                ['`new ArrayList<>(Arrays.asList("a", "b"))`', '**能**', '**能！自由增删**', '既想一行填好初始值、后续又要增删元素（**实战最常用**！）'],
              ],
            },
            note: '小贴士：就算用传统下标 `for (int i = 0; i < list.size(); i++)` 调 `list.remove(i)` 虽然不抛异常，但删掉第 `i` 个元素后第 `i+1` 个会立刻往前补位顶到 `i` 上，下一轮 `i++` 就把补上来的相邻元素**漏网跳过**了！所以按条件删元素，无脑认准 **`removeIf`** 最省心。',
          },
        },
        {
          id: 'c7l4-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：显式 Iterator.remove 边走边删偶数',
                code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.Iterator;
import java.util.List;

public class IteratorRemoveDemo {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(Arrays.asList(1, 2, 3, 4));
        Iterator<Integer> it = nums.iterator();
        while (it.hasNext()) {
            if (it.next() % 2 == 0) {
                it.remove();
            }
        }
        System.out.println(nums);
    }
}`,
                output: '[1, 3]',
                lineNotes: {
                  8: '`new ArrayList<>(Arrays.asList(...))` 是 JDK 1.8 构造可变初始列表的黄金搭档写法！',
                  11: '`it.next()` 把游标往前推一格并取出当前元素。',
                  12: '**关键**：调的是 `it.remove()`（删刚被 `next()` 取出的那个元素），绝对不能写成 `nums.remove(...)`！',
                },
                takeaway: '**底层机制**：`it.remove()` 删除元素后会同步更新迭代器手里的游标与期望版本号 `expectedModCount`，所以安全无虞。',
              },
              {
                name: '场景 2：JDK 1.8 首选写法——一行 removeIf + Collections 排序',
                code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public class RemoveIfAndSortDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(Arrays.asList("Bob", "Amy", "Ada"));
        names.removeIf(name -> !name.startsWith("A"));
        Collections.sort(names);
        System.out.println(names);
    }
}`,
                output: '[Ada, Amy]',
                lineNotes: {
                  8: '用 `Arrays.asList` 喂初始值，外包 `new ArrayList<>(...)` 获得真正可增删的列表。',
                  9: '`removeIf` 接收一个判断条件（Lambda 表达式，第 10 章深入展开）：凡是满足“不以 A 开头”的名字统统安全剔除。',
                  10: '`Collections.sort(names)` 对留下的名字按字母升序原地排好（在 JDK 1.8 里也可以写 `names.sort(null)`）。',
                },
                takeaway: '**代码精简对比**：原本 6 行的 `Iterator` 样板循环，在 JDK 1.8 下浓缩成语义一目了然的 1 行 `removeIf`。',
              },
            ],
          },
        },
        {
          id: 'c7l4-s4',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '执行 `List<String> list = Arrays.asList("A", "B"); list.add("C");` 可以正常把 `"C"` 追加到列表末尾。',
            answer: false,
            explanation: '`Arrays.asList` 返回的是包裹原定长数组的内部类 `Arrays$ArrayList`，长度焊死了不能变！一调 `add` 或 `remove` 当场抛 `UnsupportedOperationException`。想增删必须包一层 `new ArrayList<>(Arrays.asList("A", "B"))`。',
          },
        },
        {
          id: 'c7l4-quiz2',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在传统正序下标循环 `for (int i = 0; i < list.size(); i++) { if (list.get(i) < 0) list.remove(i); }` 中，输入 `[-1, -2, 3]` 会发生什么 Bug？',
            options: [
              '抛出 `ConcurrentModificationException`',
              '删掉 `-1`（下标 0）后，后面的 `-2` 自动前移补到了下标 0，接着循环 `i++` 跳去检查下标 1，导致 **`-2` 被漏删留了下来**！',
              '把 `3` 误删掉',
              '编译不通过',
            ],
            answerIndex: 1,
            explanation: '连续两个待删元素挨在一起时，正序下标 `remove(i)` 必漏删第二个！用 `list.removeIf(x -> x < 0)`（或者非要用下标时从后往前**倒序删除**）才能彻底避开这个坑。',
          },
        },
        {
          id: 'c7l4-s5',
          type: 'coding',
          content: {
            exerciseId: 'c7l4-remove',
            task: '读入 `n` 个整数存入 `ArrayList`，使用 `removeIf` 删除其中所有负数（`< 0`），输出剩余列表。',
            io: `输入：n，随后 n 个整数
输出：剔除负数后的列表，如 [2, 4, 5]
样例：输入 "5 -1 2 -3 4 5" → 输出 [2, 4, 5]
约束：n ≥ 1；使用 List.removeIf。`,
            skeleton: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<Integer> nums = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            nums.add(scanner.nextInt());
        }
        // 使用 removeIf 删除所有小于 0 的负数
        System.out.println(nums);
    }
}`,
            hints: [
              '概念回顾：`removeIf` 会把箭头右侧条件算出来为 `true` 的元素统统删掉。',
              '解题方向：写 `nums.removeIf(value -> value < 0);`。',
              '关键细节：题目只删负数（`< 0`），如果遇到 `0` 要保留哦！',
            ],
            tests: [
              {
                label: '正负数交错',
                kind: 'normal',
                stdin: '5 -1 2 -3 4 5\n',
                expectedStdout: '[2, 4, 5]\n',
              },
              {
                label: '连续负数全部清空',
                kind: 'edge',
                stdin: '3 -1 -2 -3\n',
                expectedStdout: '[]\n',
              },
              {
                label: '单个正数',
                kind: 'tricky',
                stdin: '1 7\n',
                expectedStdout: '[7]\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<Integer> nums = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            nums.add(scanner.nextInt());
        }
        nums.removeIf(value -> value < 0);
        System.out.println(nums);
    }
}`,
            answerWhy:
              '`nums.removeIf(value -> value < 0)` 在 JDK 1.8 `ArrayList` 内部采用位集标记后一次性原地压缩数组，不仅绝对不会漏删连续负数，效率还是线性 `O(n)`！',
          },
        },
        {
          id: 'c7l4-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**按动作选遍历**：纯只读逛一遍用增强 `for`；需要拿位置下标用普通 `for`；按条件删元素首选 JDK 1.8 的 **`removeIf`**（复杂边遍历边处理兼删除用 `Iterator.remove()`）。',
              },
              {
                kind: 'general',
                text: '**认清 JDK 1.8 快速列表三剑客**：`Arrays.asList` 定长禁增删；`Collections.unmodifiableList` 全只读防篡改；`new ArrayList<>(Arrays.asList(...))` 自由可变最省心。',
              },
              {
                kind: 'general',
                text: '**Integer 列表 remove 重载小心眼**：`List<Integer>` 里 `remove(1)` 删的是**下标 1**，想删数值 `1` 必须写 `remove(Integer.valueOf(1))`！',
              },
              {
                kind: 'scenario',
                text: '`Iterator` 与 `removeIf` 两种方式都避开了增强 `for` 并发修改异常，也避开了正序下标删除的漏网之鱼。',
              },
            ],
          },
        },
        {
          id: 'c7l4-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'for (String name : names) {\n    if (name.isEmpty()) {\n        names.remove(name); // ConcurrentModificationException！\n    }\n}',
                why: '在增强 `for` 循环中绕过迭代器直接增删集合结构，账本 `modCount` 失配立刻炸异常。',
                right: 'names.removeIf(String::isEmpty); // 或 names.removeIf(s -> s.isEmpty());',
              },
              {
                wrong: 'List<String> tags = Arrays.asList("java", "jdk8");\ntags.add("spring"); // UnsupportedOperationException！',
                why: '`Arrays.asList` 只是定长数组的薄包装壳，不支持任何改变元素个数的操作。',
                right: 'List<String> tags = new ArrayList<>(Arrays.asList("java", "jdk8"));\ntags.add("spring");',
              },
              {
                wrong: 'List<Integer> list = new ArrayList<>(Arrays.asList(10, 20, 30));\nlist.remove(10); // 想删数值 10，结果炸了 IndexOutOfBoundsException！',
                why: '`List` 有两个重载：`remove(int index)` 和 `remove(Object o)`！传基本类型 `10` 会优先匹配按下标删除第 10 号位置！',
                right: 'list.remove(Integer.valueOf(10)); // 明确传包装对象按元素值删除',
              },
            ],
          },
        },
      ],
    },
  ],
}

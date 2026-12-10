import type { Chapter } from '../../types/content'

export const chapter11: Chapter = {
  id: 'chapter-11',
  number: 11,
  title: 'Stream API',
  subtitle: '像搭工厂流水线一样处理集合数据：数据源 → 惰性中间工序 → 拉电闸的终止操作，元素逐个垂直过关，一条流只消费一次。',
  lessons: [
    {
      id: 'c11l1',
      chapter: 11,
      title: 'Stream 与集合：管道与惰性',
      summary: 'Stream 不是存数据的容器，而是一条惰性流水线蓝图：只装中间操作不会跑任何代码，调用终止操作才拉闸通电，且用完即关不可复用。',
      steps: [
        {
          id: 'c11l1-s1',
          type: 'goal',
          content: {
            text: '你能说清 Stream 与集合的本质区别，一眼分清中间操作与终止操作，并理解为什么元素是逐个垂直穿过惰性流水线的。',
            checklist: ['知道 Stream 不存数据也不改动原集合', '知道没有终止操作时中间操作一行都不会跑', '记住一条 Stream 消费一次后就会关闭'],
          },
        },
        {
          id: 'c11l1-s2',
          type: 'concept',
          content: {
            title: '集合是仓库，Stream 是惰性流水线',
            paragraphs: [
              '在 Go 里处理切片我们习惯手写 `for ... range` 加 `if` 和临时切片；在 Python 里常用列表推导式 `[x.upper() for x in names if x.startswith("A")]`（每一步都会立刻在内存里造出新列表）。JDK 1.8 引入的 **`Stream`（流）**走的则是另一条路：如果说 `List` / `Set` 是**装货物的仓库**，那 `Stream` 就是架在仓库出口的一条**自动化加工流水线**——它自己不存任何元素，也不修改原仓库里的任何数据。',
              '一条完整的 Stream 流水线固定由三段拼成：**数据源（Source）→ 零到多个中间操作（Intermediate Operations）→ 一个终止操作（Terminal Operation）**。结合上一章学的四大函数式接口一看就亲切了：`.filter(Predicate)` 就是往流水线上装一道筛子，`.map(Function)` 就是装一台转换器。',
              '最关键的特性叫**惰性求值（Lazy Evaluation）**：所有中间操作（`filter`、`map`、`sorted`、`limit`）都只是在图纸上登记工序并返回新 Stream，**此时连一个元素都不会动**！直到最后调用**终止操作**（如 `collect`、`forEach`、`count`、`findFirst`、`sum`），才相当于拉下总电闸。而且启动后并不是“先把所有元素全筛完造个临时列表、再把整个列表全映射一遍”，而是**第 1 个元素垂直走完 `filter → map` 全程后，再轮到第 2 个元素上传送带**（遇到 `findFirst` 找到第一个达标元素甚至能当场停机短路！）。',
              '记住流水线的两条铁律：第一，**不写终止操作等于没拉电闸，什么都不会发生**；第二，**Stream 是一次性消费品**，一旦跑过一次终止操作流就关闭了，拿着同一个 `Stream` 变量再调第二次操作会当场抛 `IllegalStateException`（想再跑一遍，回原集合重新 `.stream()` 开一条新流就行）。',
              '补充两个实用变体：处理纯数字计算时优先用 `IntStream` / `LongStream` / `DoubleStream`，能省掉包装类拆装箱开销并直接调 `.sum()`；另外集合还提供 `.parallelStream()` 并行流，但在业务开发里别盲目乱开——数据量不大时线程切换反而更慢，一旦 Lambda 里有共享状态还会惹出下一章要讲的线程安全大祸。',
            ],
            table: {
              headers: ['流水线环节', '代表 API（JDK 1.8）', '拉电闸了吗？', '关键特性'],
              rows: [
                ['1. 数据源', '`list.stream()` / `Arrays.stream(arr)` / `Stream.of(...)`', '否', '只对接数据入口，绝不改动原集合或数组'],
                ['2. 中间操作', '`filter` / `map` / `flatMap` / `distinct` / `sorted` / `limit`', '否（纯惰性）', '返回新 `Stream` 继续链式拼接'],
                ['3. 终止操作', '`collect(Collectors.toList())` / `forEach` / `count` / `findFirst`', '是（触发执行）', '产出最终结果或副作用，流随即关闭'],
                ['二次复用同一条流', '对已消费的 `Stream` 变量再次调操作', '直接报错', '抛出 `IllegalStateException`'],
              ],
            },
            note: '在 JDK 1.8 中，把流收集成列表的标准写法是 `.collect(Collectors.toList())`（注意高版本 Java 16 才有的简写 `.toList()` 在 JDK 1.8 下会编译报错，千万别混用！）。',
          },
        },
        {
          id: 'c11l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：过滤 + 转换 + 收集三段式流水线',
                code: `import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class StreamDemo {
    public static void main(String[] args) {
        List<String> names = Arrays.asList("Ada", "Bob", "Amy");
        List<String> result = names.stream()
                .filter(name -> name.startsWith("A"))
                .map(String::toUpperCase)
                .collect(Collectors.toList());
        System.out.println(result);
    }
}`,
                output: '[ADA, AMY]',
                lineNotes: {
                  7: '用 JDK 1.8 的 Arrays.asList 准备测试数据源。',
                  8: 'names.stream() 架起流水线；原 names 列表全程保持 ["Ada", "Bob", "Amy"] 不变。',
                  9: '装上 Predicate 筛子：只放行以 "A" 开头的名字（此时尚未执行）。',
                  10: '装上 Function 转换器：用方法引用转成大写（此时仍未执行）。',
                  11: '终止操作 collect 拉闸通电！元素逐个过关后被收进新列表 result。',
                },
                takeaway: '中间操作负责搭工序，最后的 `collect(Collectors.toList())` 负责拉电闸收货，原列表毫发无损。',
              },
              {
                name: '场景 2：IntStream 零装箱求奇数和',
                code: `import java.util.stream.IntStream;

public class SumDemo {
    public static void main(String[] args) {
        int total = IntStream.rangeClosed(1, 5)
                .filter(n -> n % 2 == 1)
                .sum();
        System.out.println(total);
    }
}`,
                output: '9',
                lineNotes: {
                  5: 'rangeClosed(1, 5) 生成包含首尾 1、2、3、4、5 的原始 int 流（range 则左闭右开不含 5）。',
                  6: '筛出奇数 1、3、5，全程使用基本类型 int，没有任何 Integer 装箱开销。',
                  7: 'sum() 是 IntStream 专属的终止操作，拉闸算出 1 + 3 + 5 = 9。',
                  8: '打印 9。',
                },
                takeaway: '做数值区间生成或求和统计时，优先选 `IntStream` / `LongStream`，既免去装箱损耗又自带 `sum()` / `max()` / `average()`。',
              },
            ],
          },
        },
        {
          id: 'c11l1-lab',
          type: 'lab',
          content: {
            labId: 'stream-pipeline',
            title: 'Stream 惰性流水线逐元素透视镜',
            intro: '试着先切换「不写终止操作」看看中间操作会不会跑；再切到 collect 或 findFirst 单步推进元素，观察元素是怎么一个接一个垂直穿过整条管道的。',
          },
        },
        {
          id: 'c11l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '下面四个 Stream 方法中，哪一个是会真正触发流水线执行的**终止操作**？',
            options: ['`filter`', '`map`', '`sorted`', '`collect`'],
            answerIndex: 3,
            explanation: '`filter`、`map`、`sorted` 都只返回新的 `Stream`，属于惰性中间操作；只有 `collect` 是终止操作，调用它才会启动整条流水线并产出结果。',
          },
        },
        {
          id: 'c11l1-quiz-2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '把 `Stream<String> s = names.stream().filter(x -> !x.isEmpty());` 存进变量后，可以先后调用 `s.count()` 和 `s.collect(Collectors.toList())` 复用这条流。',
            answer: false,
            explanation: '一条 Stream 只能被消费一次！`s.count()` 作为终止操作执行完毕后，流就已经关闭；再对同一个 `s` 调 `collect` 会立即抛出 `IllegalStateException`。',
          },
        },
        {
          id: 'c11l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c11l1-double',
            task: '读入 n 个整数，用 Stream 过滤出偶数、乘以 2、收集为 List，输出列表 toString。',
            io: `输入：n，随后 n 个整数
输出：处理后的列表
样例：输入 "4 1 2 3 4" → 输出 [4, 8]
约束：必须使用 stream / filter / map / collect。`,
            skeleton: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<Integer> nums = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            nums.add(scanner.nextInt());
        }
        List<Integer> result = nums.stream()
                // 过滤偶数并乘以 2
                .collect(Collectors.toList());
        System.out.println(result);
    }
}`,
            hints: [
              '概念回顾：`filter` 接收 `Predicate` 筛子，`map` 接收 `Function` 转换器。',
              '解题方向：链式写上 `.filter(x -> x % 2 == 0).map(x -> x * 2)`。',
              '关键 API：`Stream.filter`、`Stream.map`、`Collectors.toList()`。',
            ],
            tests: [
              {
                label: '混合奇偶',
                kind: 'normal',
                stdin: '4 1 2 3 4\n',
                expectedStdout: '[4, 8]\n',
              },
              {
                label: '没有偶数',
                kind: 'edge',
                stdin: '2 1 3\n',
                expectedStdout: '[]\n',
              },
              {
                label: '含负数偶数',
                kind: 'tricky',
                stdin: '3 -2 0 5\n',
                expectedStdout: '[-4, 0]\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<Integer> nums = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            nums.add(scanner.nextInt());
        }
        List<Integer> result = nums.stream()
                .filter(x -> x % 2 == 0)
                .map(x -> x * 2)
                .collect(Collectors.toList());
        System.out.println(result);
    }
}`,
            answerWhy:
              '`filter` 先筛掉奇数减少后续计算量，`map` 把留下的偶数翻倍，最后由 JDK 1.8 标准的 `collect(Collectors.toList())` 拉闸收进新列表。',
          },
        },
        {
          id: 'c11l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: 'Stream 是数据处理流水线而非存储容器，它只读取数据源产出新结果，绝不原地修改源集合。',
              },
              {
                kind: 'general',
                text: '中间操作全是惰性的，只拼接工序不跑代码；终止操作拉下电闸后，元素才一个接一个垂直穿过管道，且每条流只能消费一次。',
              },
              {
                kind: 'general',
                text: '在 JDK 1.8 下收集为 `List` 统一使用 `.collect(Collectors.toList())`；纯数值统计优先用 `IntStream` 等基本类型流免除装箱成本。',
              },
              {
                kind: 'scenario',
                text: '`StreamDemo` 串联了过滤、映射与收集；实验透视镜直观展示了“无终止操作不执行”与单元素垂直过关过程。',
              },
            ],
          },
        },
        {
          id: 'c11l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '只写了 `list.stream().filter(x -> x > 0).map(x -> x * 2);`，纳闷为什么啥也没发生。',
                why: '末尾缺少终止操作，惰性流水线压根没有通电启动。',
                right: '末尾补上 `.collect(Collectors.toList())`、`.forEach(...)` 或 `.count()` 等终止操作。',
              },
              {
                wrong: '把一条 `Stream` 存进变量，先调一次 `count()` 再调一次 `collect(...)`。',
                why: 'Stream 是一次性管道，第一次终止操作跑完就已经关闭，二次使用必抛 `IllegalStateException`。',
                right: '每次需要走流水线时，重新从源集合调 `list.stream()` 开启一条新流。',
              },
              {
                wrong: '在 `list.stream().forEach(...)` 里一边遍历一边 `list.add(...)` 或 `list.remove(...)` 修改源集合。',
                why: '流正在读取源集合时篡改源集合结构，极易抛出 `ConcurrentModificationException` 或产生错乱数据。',
                right: '原地按条件删除请直接调集合自带的 `list.removeIf(...)`；转换过滤请用 `collect` 生成新列表。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c11l2',
      chapter: 11,
      title: '常用中间操作与 reduce 归约',
      summary: 'map 是一对一加工，flatMap 是拆快递盒合流，distinct / sorted 是要攒数据的有状态工序，reduce 是滚雪球归约成单个结果。',
      steps: [
        {
          id: 'c11l2-s1',
          type: 'goal',
          content: {
            text: '你能熟练组合常用中间操作完成筛选、展平、去重、排序与截断，并用 `reduce` 正确设置初始单位元完成归约计算。',
            checklist: ['分清 `map` 与 `flatMap` 的区别', '知道为什么先 `filter` 再 `map` / `sorted` 更划算', '掌握 `reduce` 的初始单位元规则'],
          },
        },
        {
          id: 'c11l2-s2',
          type: 'concept',
          content: {
            title: '把流水线上的核心工序摸透',
            paragraphs: [
              '除了最基础的 `filter`（筛子）和 `map`（一对一转换），工程里最常打交道的就是 **`flatMap`（一对多拆箱展平）**：假设你手里是 `List<List<String>>`（一车快递大箱子，每个箱子里装着几件商品），如果用 `map(List::stream)`，传送带上出来的还是一箱箱没拆封的小流 `Stream<Stream<String>>`；而换成 **`flatMap(List::stream)`**，就等于把每个快递盒拆开，把里面的商品全部倒进同一条平铺的传送带 `Stream<String>` 里！',
              '中间操作内部还分“无状态”和“有状态”两类：`filter`、`map`、`flatMap` 看到当前这一个元素就能立刻往下传（无状态）；而 **`distinct()`**（靠 `equals` 和 `hashCode` 去重）和 **`sorted()`**（排序，自然顺序或传 `Comparator`）属于**有状态工序**——特别是 `sorted()`，没把前面所有元素都攒齐之前，谁知道最小的是哪一个？所以它必须在内部先把元素全缓存下来排好序，再往下游放行。',
              '截断与跳过也很直观：`limit(n)` 只取前 `n` 个元素就喊停（短路操作），`skip(n)` 丢掉前 `n` 个元素（常配合做内存分页 `skip(offset).limit(pageSize)`）。至于 `peek(Consumer)` 只是让元素路过时顺带看一眼，专门用来打调试日志，千万别在里面写改对象状态的敏感业务。',
              '当你想把整条流里的所有元素“滚雪球”合并成一个值（比如算总和、求乘积、挑最大值），就轮到终止操作 **`reduce`** 上场了：`reduce(初始值, (累计值, 当前元素) -> 新累计值)`。注意初始值必须是运算的**单位元（Identity）**——加法必须给 `0`，乘法必须给 `1`，否则每个结果都会凭空多算一份偏移！如果不传初始值，`reduce(累加器)` 会返回 `Optional<T>`，用来应对空流根本没元素的边界情况。',
              '排工序顺序还有个性能小窍门：**尽量把能砍掉大量数据的 `filter` 往前放**，先筛瘦身再做昂贵的 `map` 转换和 `sorted` 排序，白干的活最少。',
            ],
            table: {
              headers: ['操作名', '白话工序', '是否有状态 / 注意点'],
              rows: [
                ['`map(T -> R)`', '一对一换包装', '无状态，元素进来一个出去一个'],
                ['`flatMap(T -> Stream<R>)`', '拆快递盒倒进同一条传送带', '无状态，把嵌套集合/数组拍平'],
                ['`distinct()`', '去重关卡', '有状态（内部记账已出现元素，依赖 `equals`/`hashCode`）'],
                ['`sorted()` / `sorted(cmp)`', '排序缓冲站', '有状态（必须攒齐全部元素排完才能往下放行）'],
                ['`limit(n)` / `skip(n)`', '截取前 n 个 / 跳过前 n 个', '在 `List` 等有序源上结果才稳定'],
                ['`reduce(id, op)`', '滚雪球合并成单个结果', '终止操作；`id` 必须是单位元（加用 0，乘用 1）'],
              ],
            },
            note: '如果流的数据源本身是无序的 `HashSet`，那么 `limit(3)` 每次拿到的前 3 个元素是不保证顺序的；想要确定的前 3 名，务必先 `.sorted(...)` 再 `.limit(3)`。',
          },
        },
        {
          id: 'c11l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：去重 + 排序 + 收集',
                code: `import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class DistinctDemo {
    public static void main(String[] args) {
        List<Integer> nums = Arrays.asList(3, 1, 2, 3, 2);
        List<Integer> result = nums.stream()
                .distinct()
                .sorted()
                .collect(Collectors.toList());
        System.out.println(result);
    }
}`,
                output: '[1, 2, 3]',
                lineNotes: {
                  7: 'Arrays.asList 构造包含重复元素的列表。',
                  8: '开启顺序流。',
                  9: '先 distinct() 踢掉重复的 3 和 2，让后面需要排序的元素更少。',
                  10: 'sorted() 按 Integer 自然升序排成 1, 2, 3。',
                  11: 'collect(Collectors.toList()) 拉闸收集。',
                  12: '打印 [1, 2, 3]。',
                },
                takeaway: '去重加排序时，先 `distinct()` 缩小规模再 `sorted()` 排序，既清爽又省算力。',
              },
              {
                name: '场景 2：用 reduce 滚雪球求和与求最大值',
                code: `import java.util.Arrays;

public class ReduceDemo {
    public static void main(String[] args) {
        int total = Arrays.asList(1, 2, 3, 4).stream()
                .reduce(0, Integer::sum);
        System.out.println(total);

        int max = Arrays.asList(4, 9, 2).stream()
                .reduce(Integer.MIN_VALUE, Math::max);
        System.out.println(max);
    }
}`,
                output: '10\n9',
                lineNotes: {
                  5: '对 [1, 2, 3, 4] 开启流。',
                  6: '从加法单位元 0 起步，用方法引用 Integer::sum 依次累加每个元素。',
                  7: '0 + 1 + 2 + 3 + 4 = 10。',
                  9: '求 int 最大值时（在已知非空的前提下），单位元取最小的 Integer.MIN_VALUE。',
                  10: '每来一个元素就用 Math::max 留下较大的那个。',
                  11: '输出最大值 9（空流不确定时更推荐用单参数 reduce 返回 Optional）。',
                },
                takeaway: '`reduce` 就像打擂台或滚雪球：选对不会干扰结果的初始单位元，再配一个两两合并的二元函数即可。',
              },
            ],
          },
        },
        {
          id: 'c11l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '手里有一个嵌套列表 `List<List<Integer>> groups`，想把所有子列表里的整数全部拆出来汇成一条 `Stream<Integer>`，应该用？',
            options: ['`groups.stream().map(List::size)`', '`groups.stream().flatMap(List::stream)`', '`groups.stream().filter(List::isEmpty)`', '`groups.stream().map(List::stream)`'],
            answerIndex: 1,
            explanation: '`map(List::stream)` 只会得到嵌套的 `Stream<Stream<Integer>>`；`flatMap(List::stream)` 才会把每个子列表转成的流拆开合并成一条扁平的 `Stream<Integer>`。',
          },
        },
        {
          id: 'c11l2-quiz-2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '写出下面代码运行后输出的结果：\n`int ans = Arrays.asList(2, 1, 2, 3).stream().distinct().reduce(0, Integer::sum);`\n`System.out.println(ans);`',
            answers: ['6'],
            placeholder: '输入一个整数',
            explanation: '`distinct()` 先去掉重复的 `2`，剩下 `2, 1, 3`；随后 `reduce(0, Integer::sum)` 计算 `0 + 2 + 1 + 3 = 6`。',
          },
        },
        {
          id: 'c11l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c11l2-words',
            task: '读入 n 个单词，去重并按字典序排序，用空格连接输出。',
            io: `输入：n，随后 n 个单词
输出：去重排序后的单词
样例：输入 "4 b a b c" → 输出 a b c
约束：使用 stream / distinct / sorted / collect。`,
            skeleton: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        String result = words.stream()
                // 去重、排序并连接
                .collect(Collectors.joining(" "));
        System.out.println(result);
    }
}`,
            hints: [
              '概念回顾：`distinct()` 去重，`sorted()` 对 `String` 默认按字典序升序排列。',
              '解题方向：`words.stream().distinct().sorted().collect(Collectors.joining(" "))`。',
              '关键 API：`Stream.distinct`、`Stream.sorted`、`Collectors.joining`。',
            ],
            tests: [
              {
                label: '含重复',
                kind: 'normal',
                stdin: '4 b a b c\n',
                expectedStdout: 'a b c\n',
              },
              {
                label: '只有一个词',
                kind: 'edge',
                stdin: '1 solo\n',
                expectedStdout: 'solo\n',
              },
              {
                label: '输入逆序',
                kind: 'tricky',
                stdin: '3 c b a\n',
                expectedStdout: 'a b c\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        String result = words.stream()
                .distinct()
                .sorted()
                .collect(Collectors.joining(" "));
        System.out.println(result);
    }
}`,
            answerWhy:
              '先 `distinct()` 剔除重复单词减少排序规模，再 `sorted()` 按 `String` 自然字典序排好，最后由 `Collectors.joining(" ")` 拼成空格分隔的一行字符串。',
          },
        },
        {
          id: 'c11l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '一对一转换用 `map`，把嵌套集合或数组拆平合流用 `flatMap`；去重用 `distinct`（看 `equals`/`hashCode`），排序用 `sorted`。',
              },
              {
                kind: 'general',
                text: '`reduce` 把整条流滚雪球归约成单个值，双参数版本的初始值必须是该运算的单位元（求和用 `0`，求积用 `1`）。',
              },
              {
                kind: 'general',
                text: '编排管道时尽量把 `filter` 等能大幅砍掉元素数量的无状态工序放在 `map` 和有状态的 `sorted` 前面。',
              },
              {
                kind: 'scenario',
                text: '`DistinctDemo` 演示了先去重再排序；`ReduceDemo` 演示了方法引用配合 `reduce` 求总和与最大值。',
              },
            ],
          },
        },
        {
          id: 'c11l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '对 `List<List<Integer>>` 写 `.map(List::stream)`，结果下游拿到的全是 `Stream<Integer>` 对象而不是整数。',
                why: '`map` 不会拆开内层流，只会一对一把每个列表变成一条内层流。',
                right: '需要展平嵌套结构时改用 `.flatMap(List::stream)`。',
              },
              {
                wrong: '用 `reduce(1, Integer::sum)` 求和，结果算出来的总数永远比真实值大 1。',
                why: '`1` 是乘法的单位元，不是加法的单位元；初始值 `1` 被直接计入了累加起点（若是并行流甚至每个分片都会多加 1！）。',
                right: '求和初始值必须用 `0`，求乘积才用 `1`。',
              },
              {
                wrong: '对自定义对象列表调 `.distinct()`，却发现属性一模一样的两个对象没被去重。',
                why: '自定义类没重写 `equals` 和 `hashCode`，`distinct()` 默认按 `Object` 的内存地址判重。',
                right: '给自定义类正确重写 `equals` 与 `hashCode` 后再用 `distinct()`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c11l3',
      chapter: 11,
      title: 'Collectors：toList、toMap 与 groupingBy',
      summary: '流水线终点怎么打包全看 Collectors：收列表、拼字符串、转 Map（留神重复 key 炸异常！）、按条件分组加下游统计一站搞定。',
      steps: [
        {
          id: 'c11l3-s1',
          type: 'goal',
          content: {
            text: '你能熟练使用 `Collectors` 提供的收集器把流打包成 `List`、`String`、`Map` 或分组结构，并妥善处理 `toMap` 重复 key 与分组排序问题。',
            checklist: ['牢记 `toMap` 遇到重复 key 要传第三个合并函数', '掌握 `groupingBy` 一参、两参、三参的用法', '会搭配 `TreeMap::new` 与 `counting()` 做有序分组统计'],
          },
        },
        {
          id: 'c11l3-s2',
          type: 'concept',
          content: {
            title: '流水线终点的百变打包机：Collectors',
            paragraphs: [
              '前面我们已经用过 `.collect(Collectors.toList())` 把流收成列表了。其实 `collect` 是 Stream 最强大的通用终止操作，而 `java.util.stream.Collectors` 工具类就是一整套现成的“终点打包模具”——想要 `Set` 就换 `toSet()`，想把字符串流用分隔符拼起来就换 `joining(",")`（还能带前后缀 `joining(", ", "[", "]")`）。',
              '工程里写业务代码踩坑率排第一的是 **`Collectors.toMap(keyMapper, valueMapper)`**：假如你把员工列表按“部门名 -> 员工姓名”收成 `Map`，一旦流里出现两个同部门员工，**JDK 1.8 的双参数 `toMap` 不会像 `map.put` 那样悄悄覆盖，而是当场炸出 `IllegalStateException: Duplicate key`！** 所以只要数据源不能百分百保证 key 唯一，务必养成传第三个合并函数的习惯：`Collectors.toMap(Emp::getDept, Emp::getName, (oldVal, newVal) -> newVal)`，明确告诉它撞车时留旧值还是留新值。',
              '如果遇到相同 key 本来就不该二选一、而是想“按部门把员工归成一组一组”呢？那就该用 **`Collectors.groupingBy(分类函数)`**，相当于 SQL 里的 `GROUP BY`！单参数版本默认返回 `Map<K, List<T>>`，每个 key 底下挂着这一组的全部元素列表。',
              '`groupingBy` 还支持往上叠 buff——传**下游收集器（Downstream Collector）**：比如分组后不想存整个列表，只想数每组有几个人，就写 `groupingBy(分类函数, Collectors.counting())`，结果直接变成 `Map<K, Long>`！同理还能套 `summingInt`（分组求和）、`mapping`（分组后再提取字段）。',
              '最后一个实用细节：不管 `toMap` 还是 `groupingBy`，默认造出来的底层容器都是无序的 `HashMap`。如果你希望遍历或打印出来的分组按 key 从小到大排得整整齐齐，只需传入三参数版本，把 `TreeMap::new`（构造器引用！）放进 Map 工厂参数位：`groupingBy(分类函数, TreeMap::new, 下游收集器)`。',
            ],
            table: {
              headers: ['收集器写法', '打包出来的类型', '工程关键提醒'],
              rows: [
                ['`Collectors.toList()` / `toSet()`', '`List<T>` / `Set<T>`', '最常用的列表/去重集合打包'],
                ['`Collectors.joining(",")`', '`String`', '仅限 `Stream<CharSequence>`，自动跳过首尾多余分隔符'],
                ['`Collectors.toMap(k, v)`', '`Map<K, V>`', '遇到重复 key 直接抛 `IllegalStateException`！'],
                ['`Collectors.toMap(k, v, mergeFn)`', '`Map<K, V>`', '显式指定重复 key 合并策略，生产代码首选'],
                ['`Collectors.groupingBy(f)`', '`Map<K, List<T>>`', '按 `f` 分类归组，底层默认 `HashMap`'],
                ['`groupingBy(f, TreeMap::new, counting())`', '`Map<K, Long>`（按 key 有序）', '三参完全体：分类 + 指定 Map 实现 + 下游计数'],
              ],
            },
            note: '除了 `toMap` 怕重复 key 外，还要注意 JDK 1.8 的 `Collectors.toMap` 在 value 为 `null` 时也会抛 `NullPointerException`！映射前确认 value 非空更稳妥。',
          },
        },
        {
          id: 'c11l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：三参数 groupingBy 按单词长度有序分组',
                code: `import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class GroupDemo {
    public static void main(String[] args) {
        Map<Integer, List<String>> byLength = Stream.of(
                "java", "go", "c", "rust", "ui")
                .collect(Collectors.groupingBy(
                        String::length,
                        TreeMap::new,
                        Collectors.toList()));
        System.out.println(byLength);
    }
}`,
                output: '{1=[c], 2=[go, ui], 4=[java, rust]}',
                lineNotes: {
                  9: '返回类型是“长度 -> 该长度单词列表”的 Map。',
                  10: '用 Stream.of 直接构造 5 个单词的流。',
                  11: '调用三参数版 Collectors.groupingBy。',
                  12: '第 1 个参数（分类函数）：按单词长度 String::length 分组。',
                  13: '第 2 个参数（Map 工厂）：用 TreeMap::new 让分组 key 按 1、2、4 升序排列。',
                  14: '第 3 个参数（下游收集器）：同组单词收成 List。',
                  15: '输出顺序稳定可控。',
                },
                takeaway: '记住三参数 `groupingBy(按啥分, 用啥Map装, 组内怎么收)`，分组统计和有序输出一步到位。',
              },
              {
                name: '场景 2：joining 拼接与带合并函数的安全 toMap',
                code: `import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class CollectDemo {
    public static void main(String[] args) {
        String joined = Stream.of("a", "b", "c")
                .collect(Collectors.joining(","));
        System.out.println(joined);

        Map<String, Integer> lengths = Stream.of("java", "go", "java")
                .collect(Collectors.toMap(
                        word -> word,
                        String::length,
                        (oldValue, newValue) -> oldValue,
                        TreeMap::new));
        System.out.println(lengths);
    }
}`,
                output: 'a,b,c\n{go=2, java=4}',
                lineNotes: {
                  8: '三个字符串元素。',
                  9: 'Collectors.joining(",") 只在元素之间加逗号，不会出现烦人的尾随逗号。',
                  10: '输出 a,b,c。',
                  12: '故意放入两个重复的 "java"，测试 toMap 的防撞车能力。',
                  14: 'keyMapper：单词本身当 key。',
                  15: 'valueMapper：单词长度当 value。',
                  16: 'mergeFunction：遇到重复 key "java" 时保留旧值，避免抛 IllegalStateException。',
                  17: '第四个参数同样可传 TreeMap::new 保证 key 字典序输出。',
                },
                takeaway: '生产代码写 `Collectors.toMap` 时，哪怕觉得数据不会重，顺手带上第三个合并函数 `(oldVal, newVal) -> newVal` 能省掉无数线上血泪事故。',
              },
            ],
          },
        },
        {
          id: 'c11l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '调用单参数 `Collectors.groupingBy(String::length)` 收集 `Stream<String>`，得到的返回类型是？',
            options: ['`Map<Integer, String>`', '`Map<Integer, List<String>>`', '`List<Map<Integer, String>>`', '`Map<Integer, Long>`'],
            answerIndex: 1,
            explanation: '单参数 `groupingBy` 的默认下游收集器就是 `Collectors.toList()`，所以每个长度 key（`Integer`）对应一组字符串列表（`List<String>`）。想得到 `Map<Integer, Long>` 需要显式传下游收集器 `Collectors.counting()`。',
          },
        },
        {
          id: 'c11l3-quiz-2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在 JDK 1.8 中调用双参数 `Collectors.toMap(User::getCity, User::getName)` 时，如果流中有两个用户的城市相同，后面的名字会自动覆盖前面的名字。',
            answer: false,
            explanation: '双参数 `Collectors.toMap` 遇到重复 key 时**不会**自动覆盖，而是直接抛出 `IllegalStateException`！必须传入第三个合并函数参数 `(oldVal, newVal) -> newVal` 才会覆盖。',
          },
        },
        {
          id: 'c11l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c11l3-group',
            task: '读入 n 个单词，按首字母分组计数，按字母顺序输出 `a=2,b=1` 的形式。',
            io: `输入：n，随后 n 个单词
输出：首字母=数量，逗号分隔，按字母排序
样例：输入 "3 apple ant banana" → 输出 a=2,b=1
约束：使用 groupingBy + counting，并用 TreeMap 保证顺序。`,
            skeleton: `import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        java.util.List<String> words = new java.util.ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        Map<String, Long> counts = new TreeMap<>();
        // 用 groupingBy + counting 填充 counts
        String result = counts.entrySet().stream()
                .map(entry -> entry.getKey() + "=" + entry.getValue())
                .collect(Collectors.joining(","));
        System.out.println(result);
    }
}`,
            hints: [
              '概念回顾：三参数 `groupingBy(分类函数, Map工厂, 下游收集器)` 可以同时指定 `TreeMap::new` 和 `Collectors.counting()`。',
              '解题方向：`counts = words.stream().collect(Collectors.groupingBy(w -> w.substring(0, 1), TreeMap::new, Collectors.counting()));`。',
              '关键 API：`Collectors.groupingBy`、`Collectors.counting`、`Collectors.joining`。',
            ],
            tests: [
              {
                label: '两个首字母',
                kind: 'normal',
                stdin: '3 apple ant banana\n',
                expectedStdout: 'a=2,b=1\n',
              },
              {
                label: '只有一个词',
                kind: 'edge',
                stdin: '1 solo\n',
                expectedStdout: 's=1\n',
              },
              {
                label: '全部同首字母',
                kind: 'tricky',
                stdin: '3 ant apple axe\n',
                expectedStdout: 'a=3\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        Map<String, Long> counts = words.stream()
                .collect(Collectors.groupingBy(
                        word -> word.substring(0, 1),
                        TreeMap::new,
                        Collectors.counting()));
        String result = counts.entrySet().stream()
                .map(entry -> entry.getKey() + "=" + entry.getValue())
                .collect(Collectors.joining(","));
        System.out.println(result);
    }
}`,
            answerWhy:
              '`groupingBy` 按首字母 `word.substring(0, 1)` 归类，`TreeMap::new` 确保首字母按字典序排列，下游收集器 `Collectors.counting()` 直接算出每组单词个数；最后对 `entrySet()` 再走一条小流拼成 `a=2,b=1`。',
          },
        },
        {
          id: 'c11l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '`collect` 配合 `Collectors` 决定了流终点的产物形态：列表用 `toList()`，拼字符串用 `joining(...)`，转键值映射用 `toMap(...)`，分组用 `groupingBy(...)`。',
              },
              {
                kind: 'general',
                text: '`Collectors.toMap` 默认遇到重复 key 或 `null` value 会直接抛异常；工程中遇到可能重复的 key 务必传第三个合并函数。',
              },
              {
                kind: 'general',
                text: '`groupingBy` 默认产出 `HashMap<K, List<T>>`；可叠加 `counting()` 等下游收集器做聚合统计，需按 key 排序时传 `TreeMap::new`。',
              },
              {
                kind: 'scenario',
                text: '`GroupDemo` 展示了三参数有序分组；`CollectDemo` 展示了无尾随分隔符的字符串拼接与防撞车的四参数 `toMap`。',
              },
            ],
          },
        },
        {
          id: 'c11l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '直接写 `items.stream().collect(Collectors.toMap(Item::getCategory, Item::getName))`，上线后遇到同分类商品直接崩溃。',
                why: '双参数 `toMap` 一旦碰上重复 key 立即抛 `IllegalStateException`。',
                right: '一对一保留其一请补上合并函数 `(oldV, newV) -> newV`；一对多归组请改用 `Collectors.groupingBy`。',
              },
              {
                wrong: '用单参数 `groupingBy` 分组后直接打印或展示，以为结果会按 key 从小到大排好。',
                why: '底层默认是 `HashMap`，遍历顺序取决于哈希桶分布，并不按自然顺序排列。',
                right: '需要按 key 有序时改用三参数版 `groupingBy(classifier, TreeMap::new, downstream)`。',
              },
              {
                wrong: '把三参数 `groupingBy` 的第 2、第 3 个参数位置写反：`groupingBy(fn, Collectors.counting(), TreeMap::new)`。',
                why: '三参数固定顺序是 `(分类函数, Map工厂, 下游收集器)`，位置写反无法通过编译。',
                right: '记住“先定装分组的大容器（`TreeMap::new`），再定组内怎么收（`counting()`）”。',
              },
            ],
          },
        },
      ],
    },
  ],
}

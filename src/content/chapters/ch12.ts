import type { Chapter } from '../../types/content'

export const chapter12: Chapter = {
  id: 'chapter-12',
  number: 12,
  title: '多线程基础',
  subtitle: '分清“另开一条流水线（start）”与“在原地干活（run）”，看懂两个人抢同一本账本为什么会丢钱，学会用锁、原子类和线程池管好并发。',
  lessons: [
    {
      id: 'c12l1',
      chapter: 12,
      title: 'Thread、Runnable、Callable 与 Future',
      summary: '调 start() 才真正分身出新线程，调 run() 只是普通方法调用；想要任务干完带回返回值就上 Callable + Future。',
      steps: [
        {
          id: 'c12l1-s1',
          type: 'goal',
          content: {
            text: '能用 Lambda 快速启动子线程并用 `join()` 等它完工，一眼识破误调 `run()` 的假多线程，掌握 `Callable + Future` 拿回异步计算结果。',
            checklist: [
              '分清 thread.start()（开新线程）和 thread.run()（原地同步调方法）',
              '会用 join() 建立确定的“等子线程干完再往下走”顺序',
              '知道 Runnable 无返回值、Callable<V> 有返回值且通过 Future.get() 阻塞取回',
            ],
          },
        },
        {
          id: 'c12l1-s2',
          type: 'concept',
          content: {
            title: '多雇一个帮手同时干活：线程与异步取件单',
            paragraphs: [
              '一个运行起来的 Java 程序（JVM 进程）默认只有 `main` 这一条主线程从上往下跑。想多雇一个帮手同时干活，只需把“要干的活”写成一个 **`Runnable`**（它刚好是个无参无返回值的函数式接口，在 JDK 1.8 里直接写 `() -> { ... }` 就行！），塞进 `new Thread(task)`，然后调用 **`start()`**！',
              '**新手头号大坑**：千万别手滑写成 `thread.run()`！`run()` 只是个平平无奇的普通方法，直接调它根本不会通知操作系统创建新线程，还是主线程自己在原地吭哧吭哧跑完；只有 **`start()`** 才会真正向操作系统申请一条新线程并发执行！',
              '线程一旦并发跑起来，谁快谁慢全听操作系统调度，绝不能靠 `Thread.sleep(100)` 去赌“帮手应该干完了吧”。想稳稳等帮手干完再汇总，调用 **`worker.join()`**——主线程会停在这一行耐心等 `worker` 收工再继续。',
              '如果帮手干完活还得带回一个计算结果（甚至可能抛受检异常），`void run()` 的 `Runnable` 就装不下了。这时换用带返回值的 **`Callable<V>`**（方法叫 `V call() throws Exception`），交给线程池 `pool.submit(...)` 后，你会立刻拿到一张“干洗店取衣小票”——**`Future<V>`**。你可以先干别的事，等需要结果时调 **`future.get()`**：干完了立刻拿走，没干完就在这儿阻塞等到结果出来为止。',
            ],
            table: {
              headers: ['角色', '核心方法签名', '有没有返回值 / 能否抛受检异常', '怎么用'],
              rows: [
                ['`Runnable`（只干活不汇报）', '`void run()`', '无返回值，不能 `throws` 受检异常', '`new Thread(() -> ...).start()` 或 `pool.submit`'],
                ['`Callable<V>`（带结果回来）', '`V call() throws Exception`', '**有返回值 `V`**，允许抛受检异常', '交给 `ExecutorService.submit(callable)`'],
                ['`Future<V>`（异步取件小票）', '`V get()` / `get(timeout, unit)`', '阻塞等待取回 `V`（任务内部报错会包成 `ExecutionException`）', '接收 `submit` 返回值，最后调 `.get()`'],
              ],
            },
            note: '为什么大家都推荐“传 `Runnable` 给 `Thread`”而不是“自己写个类 `extends Thread`”？因为 Java 只允许单继承，为了一段线程任务把宝贵的唯一父类名额占掉太亏了；把“要干的任务（`Runnable`）”和“干活的工人（`Thread` / 线程池）”拆开，也方便后面把同一个任务直接丢进线程池复用！',
          },
        },
        {
          id: 'c12l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：start() 开启新线程 + join() 确定汇合点',
                code: `public class StartJoinDemo {
    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            System.out.println("子线程正在后台处理任务");
        }, "worker-1");
        worker.start();
        worker.join();
        System.out.println("主线程确认子线程已完工");
    }
}`,
                output: '子线程正在后台处理任务\n主线程确认子线程已完工',
                lineNotes: {
                  5: '第二个参数 `"worker-1"` 给线程起个有意义的名字，线上查堆栈日志（`jstack`）时一眼就能认出是谁！',
                  6: '`start()` 向操作系统申请启动新线程；从这一刻起主线程和 `worker-1` 并驾齐驱。',
                  7: '`worker.join()` 让主线程等在这里，直到 `worker-1` 结束，从而保证打印顺序 100% 稳定。',
                },
                takeaway: '**工程好习惯**：手动创建线程或线程池时尽量指定清晰的线程名，别让日志里全是看不懂的 `Thread-0`、`Thread-37`。',
              },
              {
                name: '场景 2：Callable + Future 异步算结果再凭小票取回',
                code: `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class FutureTicketDemo {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            Future<Integer> ticket = pool.submit(() -> 6 * 7);
            System.out.println("拿到计算结果：" + ticket.get());
        } finally {
            pool.shutdown();
        }
    }
}`,
                output: '拿到计算结果：42',
                lineNotes: {
                  9: 'Lambda `() -> 6 * 7` 有返回值，编译器自动把它匹配为 `Callable<Integer>`，立即返回小票 `Future<Integer>`。',
                  10: '`ticket.get()` 阻塞等待后台算完并返回 `42`（真实接口调用里常配超时 `ticket.get(2, TimeUnit.SECONDS)` 防止无限死等！）。',
                  12: '放在 `finally` 里调 `pool.shutdown()` 关闭线程池，否则池里的后台工作线程一直活着，整个 Java 程序不会退出！',
                },
                takeaway: '**别忘关线程池**：非守护工作线程只要不 `shutdown()`，哪怕 `main` 方法走到最后一行，JVM 进程也会一直挂在那里不结束。',
              },
            ],
          },
        },
        {
          id: 'c12l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '如果写了 `Thread t = new Thread(() -> System.out.println(Thread.currentThread().getName()));` 然后在 `main` 里直接调 **`t.run()`**，会打印什么线程名？',
            options: [
              '`Thread-0`（新创建的子线程名）',
              '`main`（根本没开启新线程，就是在主线程里当普通方法跑了一遍！）',
              '编译报错，`run()` 是 `private` 的',
              '抛出 `IllegalThreadStateException`',
            ],
            answerIndex: 1,
            explanation: '直接调 `t.run()` 跟调普通对象的 `obj.doSomething()` 没有任何区别，全程都在 `main` 线程里同步执行！顺便一提：对同一个 `Thread` 连续调**两次 `t.start()`** 才会抛 `IllegalThreadStateException`。',
          },
        },
        {
          id: 'c12l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '`Callable<String>` 的 `call()` 方法不仅能返回 `String` 结果，还允许在方法体内直接抛出受检异常（如 `IOException`）而无需在内部强行吞掉。',
            answer: true,
            explanation: '`Callable.call()` 的官方签名就是 `V call() throws Exception`，比 `Runnable.run()` 灵活得多；如果 `call()` 真的抛了异常，会在你调 `future.get()` 时包裹在 `ExecutionException` 里交还给你处理。',
          },
        },
        {
          id: 'c12l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c12l1-sum',
            task: '使用代码里已提交的两个 `Future<Integer>` 取回异步结果，输出它们的和，并确保线程池正常 `shutdown()`。',
            io: `输入：两个整数
输出：它们的和
样例：输入 2 3 → 输出 5
约束：通过 Future.get() 取回两个结果求和并关闭线程池。`,
            skeleton: `import java.util.Scanner;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        ExecutorService pool = Executors.newSingleThreadExecutor();
        Future<Integer> first = pool.submit(() -> a);
        Future<Integer> second = pool.submit(() -> b);
        // 通过 first.get() 与 second.get() 取回结果并打印它们的和
        pool.shutdown();
    }
}`,
            hints: [
              '概念回顾：`Future.get()` 会等待任务执行完毕并返回对应的 `Integer` 结果。',
              '解题方向：直接打印 `System.out.println(first.get() + second.get());`。',
              '关键细节：保持末尾的 `pool.shutdown();` 不要删掉，否则进程会等待线程池超时。',
            ],
            tests: [
              {
                label: '正整数相加',
                kind: 'normal',
                stdin: '2 3\n',
                expectedStdout: '5\n',
              },
              {
                label: '两个 0',
                kind: 'edge',
                stdin: '0 0\n',
                expectedStdout: '0\n',
              },
              {
                label: '含负数',
                kind: 'tricky',
                stdin: '-2 5\n',
                expectedStdout: '3\n',
              },
            ],
            answer: `import java.util.Scanner;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        ExecutorService pool = Executors.newSingleThreadExecutor();
        Future<Integer> first = pool.submit(() -> a);
        Future<Integer> second = pool.submit(() -> b);
        System.out.println(first.get() + second.get());
        pool.shutdown();
    }
}`,
            answerWhy:
              '`pool.submit` 提交两个 `Callable<Integer>` 任务返回两张 `Future` 凭据，`get()` 依次取回整数相加输出后，`shutdown()` 让工作线程退出。',
          },
        },
        {
          id: 'c12l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**认准 start 不调 run**：只有 `start()` 才会启动新线程，且同一个 `Thread` 对象一生只能 `start()` 一次。',
              },
              {
                kind: 'general',
                text: '**同步汇合用 join / Future**：别拿 `Thread.sleep` 盲猜异步耗时，用 `thread.join()` 或 `future.get(timeout, unit)` 建立确定性等待。',
              },
              {
                kind: 'general',
                text: '**按需选 Runnable 或 Callable**：纯触发动作选 `Runnable`，要拿返回值或透传受检异常选 `Callable<V>` + `Future<V>`。',
              },
              {
                kind: 'scenario',
                text: '`worker.join()` 保证了子线程与主线程的先后衔接；`FutureTicketDemo` 演示了提交异步计算、取回结果并关闭线程池的闭环。',
              },
            ],
          },
        },
        {
          id: 'c12l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'Thread t = new Thread(task);\nt.run(); // 以为开了后台线程，其实把主线程卡住了！',
                why: '直接调 `run()` 完全是同步调用，根本没有并发效果。',
                right: 't.start();',
              },
              {
                wrong: 'Future<Data> f1 = pool.submit(task1);\nData d1 = f1.get(); // 先苦等 task1 跑完，才去提交 task2！\nFuture<Data> f2 = pool.submit(task2);\nData d2 = f2.get();',
                why: '提交一个立刻 `get()` 等完再提交下一个，生生把并行跑成了串行排队！',
                right: '先把所有任务全 `submit` 出去让后台同时跑，最后再统一挨个 `.get()` 收结果！',
              },
              {
                wrong: '线上接口调 future.get() 不设超时时间。',
                why: '一旦下游外部服务卡死不响应，无参 `get()` 会永远死等下去，很快把你整个服务的线程全耗光。',
                right: '生产环境优先带超时：`future.get(3, TimeUnit.SECONDS)`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c12l2',
      chapter: 12,
      title: '竞态条件与 synchronized',
      summary: '两个人同时看到余额 100、各加 10 写回 110 就白丢了 10 块钱；synchronized 就是进屋记账前必须拿到的那把唯一钥匙。',
      steps: [
        {
          id: 'c12l2-s1',
          type: 'goal',
          content: {
            text: '看透一行简单的 `count++` 在多线程下为什么会算少，学会用**同一把锁**（`synchronized`）或 `AtomicInteger` 护住共享数据，并分清 `volatile` 能干什么、不能干什么。',
            checklist: [
              '能讲清 count++ 拆成“读 → 改 → 写”三步后是怎么丢数的',
              '明白 synchronized 必须锁住“所有线程共用的同一个对象”才有效',
              '记住 volatile 只保可见性、保不住 count++ 原子性，单变量计数用 AtomicInteger',
            ],
          },
        },
        {
          id: 'c12l2-s2',
          type: 'concept',
          content: {
            title: '为什么 4 个线程各加 1000 次，结果常常不到 4000？',
            paragraphs: [
              '代码里写一句 `count++` 看着像一步动作，但在 CPU 底层其实是**三步**：① 把内存里的 `count`（比如 `100`）读到寄存器；② 算出 `100 + 1 = 101`；③ 把 `101` 写回内存。如果线程 A 和线程 B 同时在 `count = 100` 时冲进来，俩人都读到了 `100`，各自加 `1` 算得 `101`，先后把 `101` 写回去——明明加了两次，账本上却只涨了 `1`！这种“结果对不对全看线程抢跑运气”的毛病，就叫**竞态条件（Race Condition）**。',
              '**`synchronized`（同步锁 / 监视器锁 Monitor）** 就像给账房装了一把**独一无二的钥匙**（Java 里任何一个对象都能当这把钥匙）：线程进门前必须先抢到钥匙，没抢到的只能在门外排队等；屋里的人把“读 → 加 → 写”全套干完出门归还钥匙时，JVM 还会强制把改好的最新账目刷回主内存（同时保证了**互斥性**和**内存可见性**！）。',
              '用 `synchronized` 千万盯紧**锁的到底是哪把钥匙**：① 写在普通实例方法上（`synchronized void add()`）锁的是当前对象 **`this`**；② 写在静态方法上锁的是类对象 **`MyClass.class`**；③ 写在代码块上 `synchronized (lockObj) { ... }` 锁的是括号里的 `lockObj`——**只有大家抢的是同一把钥匙，锁才管用；如果各拿各的新钥匙，就跟没锁一样！**',
              '那常听说的 **`volatile`** 和 **`AtomicInteger`** 又怎么选？`volatile` 只相当于“大喇叭广播最新值”（一个线程改完开关 `volatile boolean stopped = true`，别的线程立即可见，不会一直读缓存旧值），但它**拦不住两个人同时读改写**，所以 `volatile int count` 做 `count++` 照样丢数！如果只是单个整数并发加减，用 `java.util.concurrent.atomic.AtomicInteger` 的 `.incrementAndGet()`（底层靠 CPU 硬件级 CAS 原子指令）比加锁更轻快。',
            ],
            table: {
              headers: ['并发工具', '能解决什么', '解决不了什么 / 典型场景'],
              rows: [
                ['`synchronized`（同一个锁对象）', '**互斥（一次只进一人）+ 内存可见性**', '保护多步复合逻辑、同时修改多个关联字段'],
                ['`AtomicInteger / AtomicLong`', '单个变量的无锁原子加减/更新（CAS）', '最适合高并发计数器、发号器；管不了跨多个变量的一致性'],
                ['`volatile`', '最新值立即可见 + 禁止指令重排', '**不保证 `count++` 原子性！** 只适合“一写多读”的状态开关（如 `running = false`）'],
              ],
            },
            note: '锁的范围要讲分寸：只把真正读写共享状态的那几行核心代码包进 `synchronized`，千万别把慢吞吞的网络请求、磁盘读写也一并锁在里面让所有线程排长队！',
          },
        },
        {
          id: 'c12l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：4 个线程并发抢同一个 synchronized 计数器，一分不差',
                code: `class SafeCounter {
    private int value;

    public synchronized void increment() {
        value++;
    }

    public synchronized int getValue() {
        return value;
    }
}

public class SyncCounterDemo {
    public static void main(String[] args) throws InterruptedException {
        SafeCounter counter = new SafeCounter();
        Thread[] threads = new Thread[4];
        for (int i = 0; i < threads.length; i++) {
            threads[i] = new Thread(() -> {
                for (int j = 0; j < 1000; j++) {
                    counter.increment();
                }
            });
            threads[i].start();
        }
        for (Thread t : threads) {
            t.join();
        }
        System.out.println(counter.getValue());
    }
}`,
                output: '4000',
                lineNotes: {
                  4: '`synchronized` 实例方法锁住的是那唯一一个 `counter` 实例（`this`），4 个线程必须排队轮流做 `value++`。',
                  8: '读方法也加上 `synchronized`，确保读到的一定是锁释放后刷回主内存的最新结果。',
                  15: '只 `new` 了 **1 个** `SafeCounter` 交给大家共用——锁正是挂在这个共享实例头上！（你可以点「改代码试跑」把 `synchronized` 删掉、把 `1000` 改成 `50000` 跑几次，亲眼看看数字是怎么少掉一截的！）',
                },
                takeaway: '**沙盒动手验证**：点右上角「改代码试跑」删掉 `synchronized` 并把循环调成 `50000`，立刻就能复现真实丢数现场！',
              },
              {
                name: '场景 2：单变量高并发计数——用 AtomicInteger 更轻巧',
                code: `import java.util.concurrent.atomic.AtomicInteger;

public class AtomicCounterDemo {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger count = new AtomicInteger(0);
        Thread[] threads = new Thread[4];
        for (int i = 0; i < threads.length; i++) {
            threads[i] = new Thread(() -> {
                for (int j = 0; j < 1000; j++) {
                    count.incrementAndGet();
                }
            });
            threads[i].start();
        }
        for (Thread t : threads) {
            t.join();
        }
        System.out.println(count.get());
    }
}`,
                output: '4000',
                lineNotes: {
                  5: '`AtomicInteger` 内部自带 `volatile` 值与 CPU 原子更新指令。',
                  10: '`incrementAndGet()` 原子地完成“加 1 并返回新值”，不阻塞挂起线程，单纯计数场景效率极高。',
                },
                takeaway: '**选型捷径**：只统计一个数字涨跌用 `AtomicInteger` / `LongAdder`；涉及“先查余额够不够再扣款”等多步逻辑必须用锁（`synchronized`）。',
              },
            ],
          },
        },
        {
          id: 'c12l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '某同学在线程任务里写了 `Object lock = new Object(); synchronized (lock) { sharedCount++; }`，4 个线程跑完后 `sharedCount` 还是算少了，为什么？',
            options: [
              '`Object` 不能作为 `synchronized` 的锁',
              '每个线程进来都各自 `new Object()` 造了一把**自己的新锁**，4 个线程锁的根本不是同一个对象，谁也没拦住谁！',
              '`synchronized` 代码块里不能写 `++`',
              '应该锁 `new String("lock")`',
            ],
            answerIndex: 1,
            explanation: '把锁建在线程方法局部变量里，等于每个人自己兜里揣一把锁锁空气！锁对象必须是**在外面建好、所有线程共同抢的那唯一一个对象**（比如 `private static final Object LOCK = new Object();`）。',
          },
        },
        {
          id: 'c12l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '只要把字段声明为 `private volatile int count = 0;`，多个线程同时执行 `count++` 就是线程安全的，不会丢失次数。',
            answer: false,
            explanation: '高频误区！`volatile` 只能保证“别人刚写完的新值我能立刻看见”，但挡不住两个线程在同一纳秒同时读到 `100`、同时算出 `101` 写回覆盖。`count++` 需要原子性，必须用 `AtomicInteger` 或 `synchronized`！',
          },
        },
        {
          id: 'c12l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c12l2-counter',
            task: '读入线程数 `n` 和每线程自增次数 `m`，创建并启动 `n` 个线程并发调用共享 `Counter.increment()` 各 `m` 次，等全部线程 `join()` 完成后输出总计数。',
            io: `输入：两个整数（线程数 n、每线程自增次数 m）
输出：n × m 的精确累加值
样例：输入 4 1000 → 输出 4000
约束：共享同一个 Counter 实例；主线程必须 join 等待全部子线程结束。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static class Counter {
        private int value;

        synchronized void increment() {
            value++;
        }

        synchronized int value() {
            return value;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int m = scanner.nextInt();
        Counter counter = new Counter();
        Thread[] threads = new Thread[n];
        // 1. 创建并 start() 启动 n 个线程，每个线程循环 m 次调用 counter.increment()
        // 2. 循环对全部线程调用 join()，最后打印 counter.value()
    }
}`,
            hints: [
              '概念回顾：先把 `n` 个线程全部 `start()` 启动起来让它们真正并发跑，然后再用第二个循环逐个 `join()`！',
              '解题方向：千万别在第一个循环里刚 `threads[i].start()` 下一行立刻就 `threads[i].join()`（那样又变成一个跑完再开下一个了）。',
              '关键 API：`threads[i].start()`、第二个循环 `thread.join()`、`counter.value()`。',
            ],
            tests: [
              {
                label: '四线程并发累加',
                kind: 'normal',
                stdin: '4 1000\n',
                expectedStdout: '4000\n',
              },
              {
                label: '单线程边界',
                kind: 'edge',
                stdin: '1 1000\n',
                expectedStdout: '1000\n',
              },
              {
                label: '八线程并发累加',
                kind: 'tricky',
                stdin: '8 500\n',
                expectedStdout: '4000\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static class Counter {
        private int value;

        synchronized void increment() {
            value++;
        }

        synchronized int value() {
            return value;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int m = scanner.nextInt();
        Counter counter = new Counter();
        Thread[] threads = new Thread[n];
        for (int i = 0; i < n; i++) {
            threads[i] = new Thread(() -> {
                for (int j = 0; j < m; j++) {
                    counter.increment();
                }
            });
            threads[i].start();
        }
        for (Thread thread : threads) {
            thread.join();
        }
        System.out.println(counter.value());
    }
}`,
            answerWhy:
              '第一个循环把 `n` 个线程全部派发出去并发争抢 `counter` 上的同一把对象锁，第二个循环 `join` 等所有工人交卷后读取最终结果，精准输出 `n * m`。',
          },
        },
        {
          id: 'c12l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**无共享则无竞态**：方法内部的局部变量天然线程私有最安全；一旦多个线程共同读写同一个对象的可变字段（尤其是后面 Spring 的单例 Bean！），就必须上同步保护。',
              },
              {
                kind: 'general',
                text: '**认准同一把锁**：`synchronized` 有效的前提是所有竞争线程锁的是内存里**同一个对象实例**（锁建议声明为 `private final Object lock = new Object();`）。',
              },
              {
                kind: 'general',
                text: '**分清三件套职责**：多步临界区用 `synchronized`；单整数加减用 `AtomicInteger`；单布尔状态通知开关用 `volatile`。',
              },
              {
                kind: 'scenario',
                text: '4 线程累加实验对比了加锁互斥与 `AtomicInteger` CAS 两种让结果 100% 稳定在 `4000` 的标准解法。',
              },
            ],
          },
        },
        {
          id: 'c12l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'private volatile int stock = 100;\npublic void deduct() { if (stock > 0) stock--; }',
                why: '典型的超卖事故代码！`if (stock > 0)` 和 `stock--` 是两步复合操作，`volatile` 根本挡不住十个线程同时看见 `stock == 1` 一起冲进去扣成 `-9`！',
                right: '把整个“检查 + 扣减”动作包进同一个 `synchronized` 锁中。',
              },
              {
                wrong: 'private Integer lock = 0;\nsynchronized (lock) { lock++; }',
                why: '`lock++` 自动装箱会把 `lock` 变量换指向一个新的 `Integer` 对象！锁对象一直在变，后面的线程锁的早就是另一把钥匙了！',
                right: '当作锁的变量永远加 **`final`**（`private final Object lock = new Object();`），绝不中途更换引用！',
              },
              {
                wrong: '线程 1 先锁 A 再等 B，线程 2 先锁 B 再等 A。',
                why: '俩人各攥着对方要的钥匙互不相让，程序彻底卡死——这就是**死锁（Deadlock）**！',
                right: '如需同时拿多把锁，所有线程必须遵守完全相同的加锁先后顺序（比如永远先锁账号 ID 小的，再锁 ID 大的）。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c12l3',
      chapter: 12,
      title: '线程池与 Go goroutine 的模型差异',
      summary: 'JDK 1.8 的线程对应真实的操作系统内核线程，不能像 Go 协程那样随手开十万个——必须养一支固定班底的“线程池”重复接活。',
      steps: [
        {
          id: 'c12l3-s1',
          type: 'goal',
          content: {
            text: '理解为什么 Java 严禁每来一个请求就 `new Thread()`，熟练用线程池批量派活汇总结果，并从底层模型上看懂 Java 1.8 线程和 Go `goroutine` 的本质差异。',
            checklist: [
              '说出 JDK 1.8 线程（1:1 OS 线程）与 Go goroutine（M:N 协程）的核心区别',
              '会用 ExecutorService 提交一批 Callable 任务并按序收集结果',
              '知道生产中为什么更推荐手动配 ThreadPoolExecutor 有界队列',
            ],
          },
        },
        {
          id: 'c12l3-s2',
          type: 'concept',
          content: {
            title: '为什么 Go 敢随手 go func()，Java 却必须用线程池？',
            paragraphs: [
              '如果你常写 Go，肯定习惯了每来一个子任务就随手写一句 `go doWork()`，哪怕同时跑十万个 `goroutine` 内存也才几百兆。但在 **JDK 1.8** 里千万不能把这套习惯照搬成 `new Thread(...)`！',
              '原因出在底层映射模型上：Go 的 `goroutine` 是运行时在用户态自己调度的轻量协程（**M:N 模型**：几万个初始栈只有 `2KB` 的协程复用到几个系统线程上）；而 **JDK 1.8 的每一个 `Thread` 都一对一绑定着一个货真价实的操作系统内核线程（1:1 模型）**，默认每个线程光栈内存就要预留 **`1MB`**，创建销毁和切换都要进出操作系统内核！随手 `new` 上几千个线程，机器内存和 CPU 上下文切换当场就会被拖垮。',
              '所以 Java 的标准解法是**线程池（`ExecutorService`）**：就像餐厅养好固定 8 个正式厨师，客人点单（任务）放进传菜队列，厨师做好一盘立刻从队列取下一单接着炒——**线程只创建一次、反复复用，同时死死卡住最大并发上限保护机器**！',
            ],
            table: {
              headers: ['对比维度', 'Java (JDK 1.8 Thread + 线程池)', 'Go (goroutine)'],
              rows: [
                ['与 OS 内核线程关系', '**1 : 1 绑定**（一个 `Thread` 就是一个 OS 线程）', '**M : N 调度**（大量协程跑在少量 OS 线程上）'],
                ['默认单栈内存开销', '约 **1 MB**（可通过 `-Xss` 调）', '初始仅 **2 KB**，按需动态伸缩'],
                ['合理并发数量级', '通常几十～几百个活跃工作线程（靠**线程池复用**）', '几万～几十万个'],
                ['标准并发编程姿势', '往 **`ExecutorService` / `ThreadPoolExecutor`** 提交任务', '`go fn()` + `channel` / `sync.WaitGroup`'],
              ],
            },
            note: '生产实战贴士：写小工具或练习用 `Executors.newFixedThreadPool(n)` 很方便；但在大型线上服务（比如后面 Spring Boot 项目）里，阿里巴巴等工程规范推荐直接 `new ThreadPoolExecutor(...)` 手动指定**有界队列容量**（比如 `new ArrayBlockingQueue<>(1000)`），防止下游故障时任务在默认无界队列里堆积几百万条把堆内存撑爆（OOM）！',
          },
        },
        {
          id: 'c12l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：2 个固定工人轮流干完 4 份计算任务并汇总',
                code: `import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class FixedPoolDemo {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            List<Future<Integer>> futures = new ArrayList<>();
            for (int i = 1; i <= 4; i++) {
                final int num = i;
                futures.add(pool.submit(() -> num * num));
            }
            int sum = 0;
            for (Future<Integer> f : futures) {
                sum += f.get();
            }
            System.out.println("平方和=" + sum);
        } finally {
            pool.shutdown();
        }
    }
}`,
                output: '平方和=30',
                lineNotes: {
                  9: '只雇 2 个工作线程；提交 4 个任务时，前 2 个立刻开跑，后 2 个在队列排号，谁先空出来谁接下一单。',
                  13: '细节：Lambda 捕获外部变量要求该变量不可再变（effectively final），循环变量 `i` 每轮在变，所以先拷给 `final int num = i;`。',
                  14: '一口气把 4 个任务全派发出去，拿到 4 张按提交顺序排好的 `Future` 小票。',
                  18: '统一收账：`1 + 4 + 9 + 16 = 30`。',
                },
                takeaway: '**Lambda 捕获循环变量的规矩**：`for` 循环里的 `i` 在不停自增，不能直接在 `() -> i * i` 里用，先赋给每轮新建的局部变量 `int num = i;` 就合法了。',
              },
              {
                name: '场景 2：JDK 1.8 用 Arrays.asList + invokeAll 一键批量派发并等待全员完工',
                code: `import java.util.Arrays;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class InvokeAllDemo {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            List<Callable<String>> tasks = Arrays.<Callable<String>>asList(
                    () -> "库存校验通过",
                    () -> "优惠券核销就绪"
            );
            List<Future<String>> results = pool.invokeAll(tasks);
            for (Future<String> r : results) {
                System.out.println(r.get());
            }
        } finally {
            pool.shutdown();
        }
    }
}`,
                output: '库存校验通过\n优惠券核销就绪',
                lineNotes: {
                  12: '在 JDK 1.8 中用 `Arrays.<Callable<String>>asList(...)` 组装任务清单（比如并行查库存、查优惠券）。',
                  16: '`invokeAll(tasks)` 帮你一次提交所有任务并**自动阻塞等到全部任务都完成**，返回的 `results` 顺序与 `tasks` 严格一一对应！',
                  18: '此时所有任务都已跑完，`r.get()` 不用再等，瞬间取出结果。',
                },
                takeaway: '**并行聚合接口利器**：一个页面要调 3 个互不依赖的查询（用户信息 + 积分 + 消息数），丢进 `invokeAll` 并行查，总耗时从 `300ms` 直接降到最慢那一个的 `100ms`！',
              },
            ],
          },
        },
        {
          id: 'c12l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '线程池的 `pool.shutdown()` 和 `pool.shutdownNow()` 有什么核心区别？',
            options: [
              '完全一样，只是名字长短不同',
              '`shutdown()` 是温柔打烊（不再接新客，但会把店里正在做和排队的单子全做完再关门）；`shutdownNow()` 是紧急拉闸（试图发 `interrupt` 中断正在跑的任务，并把队列里没做的单子退回来）',
              '`shutdown()` 会立刻强杀所有线程',
              '调了 `shutdown()` 之后还能继续 `submit` 新任务',
            ],
            answerIndex: 1,
            explanation: '优雅停机首选 `shutdown()`（常搭配 `awaitTermination` 等待收尾）；调用 `shutdown()` 后如果再往里 `submit` 新任务，线程池会抛出 `RejectedExecutionException` 拒绝接单。',
          },
        },
        {
          id: 'c12l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '在 `for (int i = 0; i < 5; i++)` 循环里写 `pool.submit(() -> System.out.println(i));` 编译会报错，因为被 Lambda 捕获的局部变量必须是 `final` 或等效不可变的（英文术语叫 effectively ______）。',
            answers: ['final'],
            placeholder: '填写一个 Java 关键字',
            explanation: 'Java 规定被 Lambda 或匿名内部类捕获的局部变量必须是 `final` 或 **effectively final**（赋值后从未再修改过）。在循环体第一行加一句 `int cur = i;` 再在 Lambda 里用 `cur` 即可解决。',
          },
        },
        {
          id: 'c12l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c12l3-squares',
            task: '读入正整数 `n`，使用已建好的 2 线程固定线程池分别提交 `1..n` 的平方计算任务（`1², 2², ..., n²`），通过 `Future` 汇总全部平方和输出并关闭线程池。',
            io: `输入：一个正整数 n
输出：1² + 2² + ... + n² 的和
样例：输入 4 → 输出 30
约束：使用 ExecutorService.submit + Future.get，最后 shutdown。`,
            skeleton: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List<Future<Integer>> futures = new ArrayList<>();
        // 1. 循环 1..n 提交计算平方的任务，把返回的 Future 存入 futures
        int sum = 0;
        // 2. 遍历 futures 用 get() 累加结果
        System.out.println(sum);
        pool.shutdown();
    }
}`,
            hints: [
              '概念回顾：循环里记得先把 `i` 赋给局部不可变变量 `int val = i;`，再写 `pool.submit(() -> val * val)`。',
              '解题方向：先用第一个 `for` 循环把 `1..n` 全部 `submit` 进 `futures`，再用第二个 `for` 循环遍历 `futures` 累加 `f.get()`。',
              '关键 API：`pool.submit(...)`、`f.get()`、`pool.shutdown()`。',
            ],
            tests: [
              {
                label: '1 到 4 的平方和',
                kind: 'normal',
                stdin: '4\n',
                expectedStdout: '30\n',
              },
              {
                label: '边界 n = 1',
                kind: 'edge',
                stdin: '1\n',
                expectedStdout: '1\n',
              },
              {
                label: '1 到 5 的平方和',
                kind: 'tricky',
                stdin: '5\n',
                expectedStdout: '55\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List<Future<Integer>> futures = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            int value = i;
            futures.add(pool.submit(() -> value * value));
        }
        int sum = 0;
        for (Future<Integer> future : futures) {
            sum += future.get();
        }
        System.out.println(sum);
        pool.shutdown();
    }
}`,
            answerWhy:
              '固定 2 个工作线程复用来跑 `n` 个平方计算任务，所有 `Future` 先全部派发再按顺序 `.get()` 累加，既实现了并发调度，计算结果也完全不受线程抢跑先后影响。',
          },
        },
        {
          id: 'c12l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**永远池化复用线程**：JDK 1.8 线程是昂贵的 1:1 OS 线程，禁止在请求处理循环里裸 `new Thread`，一律交给线程池管控并发上限。',
              },
              {
                kind: 'general',
                text: '**先全派发再统一收账**：并行聚合多个子查询时，先把全部任务 `submit`（或用 `invokeAll`），再逐个 `Future.get()`，充分发挥并行加速效果。',
              },
              {
                kind: 'general',
                text: '**用完闭池防泄漏**：局部临时线程池必须在 `finally` 中 `shutdown()`；全局共享线程池则在应用停机钩子中优雅关闭。',
              },
              {
                kind: 'scenario',
                text: '平方和汇总与多路校验 `invokeAll` 展示了在 JDK 1.8 下用有限线程安全编排批量异步任务的标准范式。',
              },
            ],
          },
        },
        {
          id: 'c12l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '每次方法被调用都在方法内部 `Executors.newFixedThreadPool(4)`，用完还不 `shutdown()`！',
                why: '调 500 次方法就在后台漏掉 2000 个永远不退出的活线程，几分钟内直接把机器内存撑炸报 `OutOfMemoryError: unable to create new native thread`！',
                right: '业务服务里线程池应作为全局单例组件复用；临时建的池必须在 `finally` 里调 `shutdown()`。',
              },
              {
                wrong: '高并发场景盲目用 `Executors.newCachedThreadPool()`（最大线程数上限是 `Integer.MAX_VALUE`！）。',
                why: '突发流量涌入时会一瞬间狂开几万个 OS 线程把服务器直接打死。',
                right: '生产环境用 `ThreadPoolExecutor` 显式设定合理的最大线程数与有界队列。',
              },
              {
                wrong: '用 `pool.submit(runnable)` 提交任务，里面抛了异常却从不调 `future.get()`。',
                why: '`submit` 会把未捕获异常悄悄塞进返回的 `Future` 肚子里，你不调 `get()` 控制台连半行报错都看不到！',
                right: '要么调 `future.get()` 检查结果，要么用 `pool.execute(runnable)` / 在任务内部顶层做好 `try-catch` 日志记录。',
              },
            ],
          },
        },
      ],
    },
  ],
}

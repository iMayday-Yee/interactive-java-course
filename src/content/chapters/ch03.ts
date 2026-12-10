import type { Chapter } from '../../types/content'

export const chapter03: Chapter = {
  id: 'chapter-3',
  number: 3,
  title: '面向对象基础',
  subtitle: '类与对象到底是什么关系、为什么要加 private 锁起来、static 归谁管——把写 Java 最核心的组织代码方式建立起来。',
  lessons: [
    {
      id: 'c3l1',
      chapter: 3,
      title: '类与对象：字段、方法、构造器、this',
      summary: '类是施工图纸，new 出来的对象才是堆里的真房子；变量手里拿的只是写着门牌号的纸条（引用）。',
      steps: [
        {
          id: 'c3l1-s1',
          type: 'goal',
          content: {
            text: '能亲手写出一个带字段、构造器、业务方法的类，用 `new` 造出独立的对象，并看透 `this` 和对象引用的本质。',
            checklist: [
              '用“图纸与真房子”分清类（Class）和对象（Object）',
              '记住构造器与类同名且连 void 都不能写',
              '看懂两个变量指向同一个对象时为什么改一处另一处也跟着变',
            ],
          },
        },
        {
          id: 'c3l1-s2',
          type: 'concept',
          content: {
            title: '图纸、真房子与门牌号纸条',
            paragraphs: [
              '如果你平时写 Go 习惯了 `struct` + 方法，Java 的 **`class`（类）** 其实很好懂：它就是把“这件东西有哪些数据（**字段 Field**）”和“它能干哪些活（**方法 Method**）”写在了一张设计图纸里。图纸本身不能住人，只有当你执行 **`new BankAccount(...)`** 时，JVM 才照着图纸在堆内存里盖出一栋真房子——这栋真房子就叫**对象（Object / 实例 Instance）**。',
              '**最关键的一点**：变量 `BankAccount acc = new BankAccount(...);` 里装的并不是那栋房子本身，而是一张**写着门牌号的纸条（引用 Reference）**。如果你再写一句 `BankAccount copy = acc;`，只是把门牌号复印了一张，两张纸条指的还是**同一栋房子**！如果纸条上啥也没写（`acc = null`），你却顺着它去敲门调方法（`acc.deposit(...)`），JVM 就会当场抛出大名鼎鼎的 **`NullPointerException`（空指针异常）**。',
              '盖房子时总得把初始户名、初始余额填好吧？负责干这事的特殊方法叫**构造器（Constructor）**：它的名字必须**和类名一字不差**，而且**不能写任何返回类型（连 `void` 都不准写，一写 `void` 就退化成普通方法了）**。如果你一个构造器都没写，`javac` 会免费送你一个无参空构造器；但只要你自己写了哪怕一个有参构造器，免费的默认无参构造器就收回了。',
              '那方法里常见的 **`this`** 是谁？谁正在调这个方法，`this` 就指谁（相当于 Go 方法接收者 `self/a` 或 Python 的 `self`）。特别是构造器参数和字段同名时（比如都叫 `owner`），必须写 **`this.owner = owner;`**——左边的 `this.owner` 是当前房子的字段，右边的 `owner` 是传进来的参数。',
            ],
            table: {
              headers: ['面向对象概念', 'Java 写法', '对标 Go / Python'],
              rows: [
                ['定义数据结构+行为', '`class BankAccount { ... }`', 'Go `type BankAccount struct` + 方法；Python `class`'],
                ['造一个新实例', '`new BankAccount("Ada", 100)`', 'Go `&BankAccount{...}`；Python `BankAccount(...)`'],
                ['指代当前实例自己', '`this`（不重名时可省略 `this.`）', 'Go 显式接收者变量；Python 显式 `self`'],
                ['没指向任何对象', '`null`', 'Go `nil` 指针；Python `None`'],
              ],
            },
            note: '每 `new` 一次，堆里就多出一份独立的字段；而方法代码在内存里只有一份，靠传入隐藏的 `this` 知道当前在改哪一个对象的数据。',
          },
        },
        {
          id: 'c3l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：银行账户——构造器初始化与 this 区分同名参数',
                code: `public class BankAccount {
    String owner;
    long balanceCents;

    BankAccount(String owner, long balanceCents) {
        this.owner = owner;
        this.balanceCents = balanceCents;
    }

    void deposit(long cents) {
        balanceCents += cents;
    }

    public static void main(String[] args) {
        BankAccount account = new BankAccount("Ada", 10000);
        account.deposit(2500);
        System.out.println(account.owner + ": " + account.balanceCents);
    }
}`,
                output: 'Ada: 12500',
                lineNotes: {
                  2: '每个 `BankAccount` 实例各自拥有一份 `owner` 字段。',
                  3: '真金白银用 `long` 存“分”（10000 分 = 100 元），彻底避开 `double` 的小数精度误差。',
                  5: '构造器：与类同名、无返回类型，在 `new` 的那一刻自动执行。',
                  6: '`this.owner` 指当前对象的字段，右边的 `owner` 是参数；不加 `this.` 就会变成“参数赋给参数自己”的白忙活！',
                  11: '这里参数叫 `cents`，跟字段 `balanceCents` 不重名，直接写 `balanceCents` 就等价于 `this.balanceCents`。',
                  15: '`new` 在堆上造好对象并跑完构造器，把门牌号（引用）交给变量 `account`。',
                  16: '顺着引用找到 Ada 的那个账户对象，把余额加上 2500 分。',
                },
                takeaway: '**构造器的职责**：让对象一出生就处于信息齐全、合法可用的状态，避免造出半成品。',
              },
              {
                name: '场景 2：两次 new 互不干扰 vs 复制引用共享同一对象',
                code: `public class Rectangle {
    int width;
    int height;

    Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }

    int area() {
        return width * height;
    }

    public static void main(String[] args) {
        Rectangle a = new Rectangle(3, 4);
        Rectangle b = new Rectangle(5, 2);
        Rectangle alias = a;
        alias.width = 10;
        System.out.println(a.area() + " " + b.area());
    }
}`,
                output: '40 10',
                lineNotes: {
                  15: '第一次 `new`：1 号矩形（宽 3 高 4）。',
                  16: '第二次 `new`：2 号矩形（宽 5 高 2），和 1 号完全是两栋独立的房子。',
                  17: '**没写 `new`！** `alias = a` 只是把 1 号矩形的门牌号复印给了 `alias`。',
                  18: '通过 `alias` 把宽改成 `10`，改的就是 1 号矩形本身！',
                  19: '所以 `a.area()` 变成了 `10 * 4 = 40`，而独立的 `b.area()` 依然是 `5 * 2 = 10`。',
                },
                takeaway: '**数清堆里有几个对象**：别数有几个变量，去数执行了几次 **`new`**！',
              },
            ],
          },
        },
        {
          id: 'c3l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '假设类名叫 `Order`，下面哪一个才是合法的构造器声明？',
            options: [
              '`void Order() {}`',
              '`Order(String id) { this.id = id; }`',
              '`static Order() {}`',
              '`Order Order() { return this; }`',
            ],
            answerIndex: 1,
            explanation: '构造器必须与类同名，**绝不能写返回类型（连 `void` 都不能写）**，也不能加 `static`。一旦写了 `void Order()`，编译器就把它当成一个碰巧和类同名的普通方法了！',
          },
        },
        {
          id: 'c3l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '如果一个类里你只手写了一个有参构造器 `Box(int size)`，那么外部依然可以直接调用无参的 `new Box()`。',
            answer: false,
            explanation: '只要你手写了任何一个构造器，编译器就**不再自动赠送**默认的无参构造器了！如果你既想要 `new Box(10)` 又想要 `new Box()`，必须自己把无参构造器 `Box() {}` 也显式写出来（后续学 Spring / Jackson 反序列化 JSON 时尤其常见！）。',
          },
        },
        {
          id: 'c3l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c3l1-box',
            task: '补全 `Box` 类：在构造器中用 `this` 初始化长、宽、高三个 `int` 字段，并实现返回体积的 `volume()` 方法。',
            io: `输入：三个整数（长 宽 高）
输出：体积
样例：输入 2 3 4 → 输出 24
约束：允许 0；结果在 int 范围内。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static class Box {
        int length;
        int width;
        int height;

        Box(int length, int width, int height) {
            // 用 this 初始化三个字段
        }

        int volume() {
            // 返回长 × 宽 × 高
            return 0;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Box box = new Box(scanner.nextInt(), scanner.nextInt(), scanner.nextInt());
        System.out.println(box.volume());
    }
}`,
            hints: [
              '概念回顾：参数与字段同名时，写 `this.length = length;` 把参数存进当前对象的字段里。',
              '解题方向：构造器依次赋值三个字段；`volume()` 返回 `length * width * height`。',
              '关键语法：`this.字段名 = 参数名;`。',
            ],
            tests: [
              {
                label: '普通长方体',
                kind: 'normal',
                stdin: '2 3 4\n',
                expectedStdout: '24\n',
              },
              {
                label: '单位立方体',
                kind: 'edge',
                stdin: '1 1 1\n',
                expectedStdout: '1\n',
              },
              {
                label: '有一边为 0',
                kind: 'tricky',
                stdin: '0 5 5\n',
                expectedStdout: '0\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static class Box {
        int length;
        int width;
        int height;

        Box(int length, int width, int height) {
            this.length = length;
            this.width = width;
            this.height = height;
        }

        int volume() {
            return length * width * height;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Box box = new Box(scanner.nextInt(), scanner.nextInt(), scanner.nextInt());
        System.out.println(box.volume());
    }
}`,
            answerWhy:
              '构造器用 `this.` 把传入的长宽高准确写进当前 `Box` 实例的字段里；`volume()` 没有同名参数遮蔽，直接相乘三个字段即可。',
          },
        },
        {
          id: 'c3l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**分清图纸与实例**：`class` 只定义结构；每执行一次 `new` 才在堆里分配一个拥有独立字段的新对象。',
              },
              {
                kind: 'general',
                text: '**构造器三要素**：与类完全同名、连 `void` 都不写、手写有参构造器后默认无参构造器自动消失。',
              },
              {
                kind: 'general',
                text: '**引用赋值不复制对象**：`b = a` 只是多了一张指向同一个对象的门牌号纸条；对 `null` 引用调方法或读字段必抛 `NullPointerException`。',
              },
              {
                kind: 'scenario',
                text: '银行账户演示了构造器初始化与 `this` 解重名；矩形别名演示了两个引用共享同一个堆对象的效果。',
              },
            ],
          },
        },
        {
          id: 'c3l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'BankAccount account = null;\naccount.deposit(100);',
                why: '纸条上还没写门牌号（`null`），根本没有对象可调，运行时直接报 `NullPointerException`。',
                right: 'BankAccount account = new BankAccount("Ada", 0);\naccount.deposit(100);',
              },
              {
                wrong: 'public void BankAccount(String owner) { ... }',
                why: '不小心加上了 `void`，编译器把它当普通方法，结果 `new BankAccount("Ada")` 时报错找不到构造器！',
                right: 'public BankAccount(String owner) { ... } // 去掉 void',
              },
              {
                wrong: 'BankAccount(String owner) {\n    owner = owner;\n}',
                why: '左右两边就近指的都是参数 `owner`（自己赋给自己），对象的字段 `this.owner` 依然是默认的 `null`！',
                right: 'BankAccount(String owner) {\n    this.owner = owner;\n}',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c3l2',
      chapter: 3,
      title: '访问修饰符与封装',
      summary: '把金库锁进 private，只开受控的业务柜台窗口——这就是封装真正的意义，绝不是机械生成一堆 getter/setter。',
      steps: [
        {
          id: 'c3l2-s1',
          type: 'goal',
          content: {
            text: '分清 Java 四档访问权限的边界，理解为什么要把字段藏进 `private`，学会在方法入口守住数据的业务规矩。',
            checklist: [
              '按从严到宽排清 private → 默认（包级）→ protected → public',
              '明白“不写修饰符”不是 private，而是同包可见',
              '理解真封装是“守规矩的业务方法”，而不是无脑暴露裸 setter',
            ],
          },
        },
        {
          id: 'c3l2-s2',
          type: 'concept',
          content: {
            title: '为什么要把字段锁起来？',
            paragraphs: [
              '假如上一节的 `BankAccount` 把余额写成 `public long balanceCents;`，会发生什么？项目里任何角落的代码都能随手写一句 `account.balanceCents = -999999;` 把余额改成负数，或者绕过流水日志直接改账。等线上账目乱了，你得在几百个文件里大海捞针查是谁改的。',
              '**封装（Encapsulation）**的思路就像银行管钱：把金库大门用 **`private`** 彻底锁死（除当前类自己外，谁也碰不到 `balanceCents` 字段），只在外面开两个正规柜台窗口——`deposit(存款)` 和 `withdraw(取款)`。所有金额必须先在窗口验明“是不是正数、余额够不够”才能进出金库。这样一来，**“余额永远不会变负数”这条业务铁律，只靠 `BankAccount` 自己一个类就守住了**！',
              'Java 一共提供从严到宽 **4 档访问控制**（比 Go 只靠“首字母大小写分包内/包外”多出了“仅本类私有”和“跨包子类可见”两档精细控制）：',
            ],
            table: {
              headers: ['修饰符（从严到宽）', '本类内部', '同一个 package 内', '不同包的子类', '全世界任意地方'],
              rows: [
                ['`private`（字段首选）', '能', '不能', '不能', '不能'],
                ['不写（默认包级 package-private）', '能', '能', '不能', '不能'],
                ['`protected`（留给子类扩展）', '能', '能', '能', '不能'],
                ['`public`（正式对外接口）', '能', '能', '能', '能'],
              ],
            },
            note: '很多初学者以为“封装 = 字段标 `private` + 用 IDE 一键生成所有 `getXxx / setXxx`”。其实如果无脑给了个没任何校验的 `setBalance(long v)`，那跟裸奔 `public` 字段几乎没区别！只暴露业务真正需要的改动动作，才是好封装。',
          },
        },
        {
          id: 'c3l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：金库锁死、柜台验钞的 SafeAccount',
                code: `public class SafeAccount {
    private long balanceCents;

    public SafeAccount(long initialCents) {
        if (initialCents < 0) {
            throw new IllegalArgumentException("初始余额不能为负");
        }
        this.balanceCents = initialCents;
    }

    public void deposit(long cents) {
        if (cents <= 0) {
            return;
        }
        balanceCents += cents;
    }

    public long getBalanceCents() {
        return balanceCents;
    }

    public static void main(String[] args) {
        SafeAccount account = new SafeAccount(1000);
        account.deposit(500);
        account.deposit(-200);
        System.out.println(account.getBalanceCents());
    }
}`,
                output: '1500',
                lineNotes: {
                  2: '`private` 锁死余额字段，外部如果硬写 `account.balanceCents = -1` 连编译都过不了。',
                  5: '构造器守住第一道门：不允许造出天生负余额的坏账户。',
                  11: '唯一修改入口 `deposit`（故意不提供 `setBalanceCents`！）。',
                  12: '想借“存负数”偷偷扣钱？直接拦截挡回！',
                  18: '只提供只读查询窗口 `getBalanceCents()`。',
                },
                takeaway: '**设计心法**：先全部标 `private`，再抠门地问自己“外部真的需要直接改它吗？”，需要才开受控的 `public` 方法。',
              },
              {
                name: '场景 2：带物理底线校验的温度计',
                code: `public class Thermometer {
    private double celsius;

    public Thermometer(double celsius) {
        setCelsius(celsius);
    }

    public void setCelsius(double value) {
        if (value < -273.15) {
            System.out.println("忽略非法温度：" + value);
            return;
        }
        this.celsius = value;
    }

    public double getCelsius() {
        return celsius;
    }

    public static void main(String[] args) {
        Thermometer t = new Thermometer(25.0);
        t.setCelsius(-300.0);
        System.out.println(t.getCelsius());
    }
}`,
                output: '忽略非法温度：-300.0\n25.0',
                lineNotes: {
                  5: '构造器直接复用 `setCelsius` 的校验逻辑，不用把同一段 `if` 抄两遍。',
                  9: '自然界温度不可能低于绝对零度 `-273.15℃`，在入口统一挡掉脏数据。',
                  22: '传入 `-300.0` 被拦截，对象内部依然保持合法的 `25.0℃`。',
                },
                takeaway: '**集中防守的优势**：不管外面有 10 个还是 100 个模块调 `setCelsius`，物理规则只需要在这 1 处写一遍。',
              },
            ],
          },
        },
        {
          id: 'c3l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在 Java 类里，如果你写了一个字段 `int retryCount;`（前面什么访问修饰符都没写），谁能直接访问它？',
            options: [
              '只有当前类自己能访问（等同于 `private`）',
              '同一个 `package` 里的所有类都能访问',
              '任何地方都能访问（等同于 `public`）',
              '只有子类能访问',
            ],
            answerIndex: 1,
            explanation: '什么都不写叫**包级私有（package-private）**，同一个包下的邻居类全都能直接读写它！想要彻底藏在本类内部，必须显式写上 `private`。',
          },
        },
        {
          id: 'c3l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '请将 Java 的四种访问级别按**可见范围从小到大（最严格 → 最开放）**排列：',
            lines: [
              'private（仅当前类内部）',
              '默认不写（同一个包内）',
              'protected（同包 + 不同包的子类）',
              'public（任何位置）',
            ],
            explanation: '记忆链条非常顺：**自己家 (`private`) → 同小区邻居 (默认包级) → 外地亲儿子 (`protected`) → 全社会公开 (`public`)**。',
          },
        },
        {
          id: 'c3l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c3l2-account',
            task: '补全 `Account` 类：保持 `balance` 为 `private`，让 `deposit(long amount)` 只接受正数（`amount <= 0` 时忽略不改余额），输出操作后的余额。',
            io: `输入：两个整数（初始余额、存款额）
输出：最终余额
样例：输入 100 50 → 输出 150
约束：存款额 ≤ 0 时不改变余额；余额用 long。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static class Account {
        private long balance;

        Account(long balance) {
            this.balance = balance;
        }

        void deposit(long amount) {
            // 只在 amount > 0 时累加到 balance
        }

        long getBalance() {
            return balance;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Account account = new Account(scanner.nextLong());
        account.deposit(scanner.nextLong());
        System.out.println(account.getBalance());
    }
}`,
            hints: [
              '概念回顾：封装的核心是在修改入口把非法参数挡在门外。',
              '解题方向：在 `deposit` 里判断 `if (amount > 0) { balance += amount; }`（或 `if (amount <= 0) return;`）。',
              '关键语法：基本条件判断与 `+=` 累加。',
            ],
            tests: [
              {
                label: '正常正数存款',
                kind: 'normal',
                stdin: '100 50\n',
                expectedStdout: '150\n',
              },
              {
                label: '初始余额为 0',
                kind: 'edge',
                stdin: '0 10\n',
                expectedStdout: '10\n',
              },
              {
                label: '存入负数被拒绝',
                kind: 'tricky',
                stdin: '100 -20\n',
                expectedStdout: '100\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static class Account {
        private long balance;

        Account(long balance) {
            this.balance = balance;
        }

        void deposit(long amount) {
            if (amount <= 0) {
                return;
            }
            balance += amount;
        }

        long getBalance() {
            return balance;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Account account = new Account(scanner.nextLong());
        account.deposit(scanner.nextLong());
        System.out.println(account.getBalance());
    }
}`,
            answerWhy:
              '`private` 堵死了外部直接篡改 `balance` 的后门，`deposit` 守住了正数校验规矩，使得“存款不会把钱越存越少”由类自己全权保障。',
          },
        },
        {
          id: 'c3l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**默认最小可见原则**：字段默认一律写 `private`；辅助小方法也优先 `private`，只把真正对外承诺的服务标成 `public`。',
              },
              {
                kind: 'general',
                text: '**四档范围递进**：`private`（本类）< 默认不写（同包）< `protected`（同包 + 跨包子类）< `public`（全局）。',
              },
              {
                kind: 'general',
                text: '**封装重在守规矩**：在构造器和修改方法里拦截非法状态，别无脑开放毫无限制的裸 `setter`。',
              },
              {
                kind: 'scenario',
                text: '无论是银行账户挡住负数存款，还是温度计挡住低于绝对零度的读数，本质都是把校验收拢到类的内部入口。',
              },
            ],
          },
        },
        {
          id: 'c3l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'public class User {\n    public String password;\n    public int vipLevel;\n}',
                why: '字段全裸奔，任何调用方都能随意乱改且无法加校验或未来替换存储格式。',
                right: '字段设为 `private`，按业务动作提供受控方法与必要的 `getter`。',
              },
              {
                wrong: 'class Order {\n    long totalCents; // 以为不写就是 private\n}',
                why: '漏写 `private` 变成了包级可见，同一个包下的其他类依然能直接改 `order.totalCents`。',
                right: 'private long totalCents;',
              },
              {
                wrong: 'private List<String> tags = new ArrayList<>();\npublic List<String> getTags() { return tags; }',
                why: '虽然字段是 `private`，但 `getter` 把内部可变集合的引用直接交出去了，外部调 `user.getTags().clear()` 照样能把你的内部列表掏空！',
                right: '对外返回只读视图：`return Collections.unmodifiableList(tags);`',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c3l3',
      chapter: 3,
      title: 'static、静态块与类加载顺序',
      summary: '不带 static 的归每个对象各自拥有；带 static 的归整个类（模具厂）全局共用一份。',
      steps: [
        {
          id: 'c3l3-s1',
          type: 'goal',
          content: {
            text: '一眼分清什么时候该加 `static`、什么时候绝不能加，明白为什么 `main` 方法里不能直接调非静态变量，并摸清类加载与 `new` 对象的执行先后顺序。',
            checklist: [
              '分清“全类共有一份（static）”与“每对象各有一份（实例成员）”',
              '解释为什么 static 方法里不能出现 this、也不能直接读实例字段',
              '排对“静态初始化（仅一次）→ 实例初始化（每次 new）”的顺序',
            ],
          },
        },
        {
          id: 'c3l3-s2',
          type: 'concept',
          content: {
            title: '挂在模具厂墙上的总计数器：static',
            paragraphs: [
              '把 `Car` 类想成一家汽车模具厂：每 `new Car()` 造出一辆真车，每辆车都有自己的颜色、自己的里程数——这些属于具体某辆车的属性，叫**实例字段**。但如果你想统计“建厂以来一共造出了多少辆车”，或者定义一个大家都一样的常量 `MAX_SPEED = 120`，这个数字不归任何一辆车管，而是挂在模具厂大堂墙上**全厂唯独一份**——这就是 **`static`（静态成员）**！',
              '访问 `static` 成员甚至不需要造任何一辆车，直接拿类名就能调（比如 `Math.max(3, 5)`、`Integer.parseInt("10")`、`Car.totalCount`）。',
              '这也顺带解开了新手最常遇到的编译报错——*“Non-static field cannot be referenced from a static context”*：因为 `static` 方法（包括程序的入口 `public static void main`！）是在“模具厂层面”干活，此时可能一辆车都还没造出来，或者停着一万多辆车。你突然写一句“把颜色改成红色”，JVM 根本不知道你说的是哪辆车（**静态方法里没有 `this`！**）。想操作某辆具体的车，必须先 `Car myCar = new Car();` 再写 `myCar.color`！',
              '最后记住初始化的时机口诀：**带 `static` 的静态字段和 `static { ... }` 静态代码块，只在类第一次被 JVM 加载时跑唯一一次**；而不带 `static` 的实例字段、实例块和构造器，则是**每 `new` 一个对象就跑一遍**。',
            ],
            table: {
              headers: ['成员种类', '归谁所有', '内存里有几份', '里面能不能用 this', '标准调用姿势'],
              rows: [
                ['实例字段（无 static）', '具体某个对象', 'new 几个对象就有几份', '能', '`account.balance`'],
                ['静态字段（`static`）', '整个类', '全 JVM 仅此一份', '不能', '`ClassName.COUNT`（推荐用类名！）'],
                ['实例方法（无 static）', '具体某个对象', '绑定在具体对象上调', '能', '`account.deposit(100)`'],
                ['静态方法（`static`）', '整个类', '不绑定任何对象', '不能', '`Math.abs(-5)`'],
              ],
            },
            note: '声明常量时总是把 `public static final` 三个词连在一起写（比如 `public static final int DEFAULT_PORT = 8080;`）：`final` 保证改不了，`static` 保证全内存只存一份而不是每个对象傻傻复印一份。',
          },
        },
        {
          id: 'c3l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：全厂共用静态自增发号器 vs 每张工单自己的编号',
                code: `public class Ticket {
    private static int nextSeq = 1001;
    private final int id;

    public Ticket() {
        this.id = nextSeq++;
    }

    public int getId() {
        return id;
    }

    public static void main(String[] args) {
        Ticket t1 = new Ticket();
        Ticket t2 = new Ticket();
        System.out.println(t1.getId() + ", " + t2.getId() + ", next=" + Ticket.nextSeq);
    }
}`,
                output: '1001, 1002, next=1003',
                lineNotes: {
                  2: '`static int nextSeq` 挂在 `Ticket` 类上，全程序共享这一个发号计数器。',
                  3: '不带 `static` 的 `id` 属于每张具体的工单，一旦发号就用 `final` 定死。',
                  6: '每次 `new Ticket()` 时，从共享的 `nextSeq` 领走当前号填给自己，同时把总号牌 `+1`。',
                  16: '两张工单分别拿到了 `1001` 和 `1002`，类上的总发号器已经推进到了 `1003`。',
                },
                takeaway: '**黄金搭档**：类级共享计数器用 `static`，领到号以后存到具体对象身上用非 `static` 实例字段。',
              },
              {
                name: '场景 2：亲眼验证“静态只跑一次，实例逢 new 必跑”',
                code: `public class InitOrder {
    static int s = log("1. 静态字段");
    int i = log("3. 实例字段");

    static {
        log("2. static 静态块");
    }

    InitOrder() {
        log("4. 构造器");
    }

    static int log(String step) {
        System.out.println(step);
        return 0;
    }

    public static void main(String[] args) {
        System.out.println("--- 准备第一次 new ---");
        new InitOrder();
        System.out.println("--- 准备第二次 new ---");
        new InitOrder();
    }
}`,
                output: '1. 静态字段\n2. static 静态块\n--- 准备第一次 new ---\n3. 实例字段\n4. 构造器\n--- 准备第二次 new ---\n3. 实例字段\n4. 构造器',
                lineNotes: {
                  2: 'JVM 启动准备进 `main` 之前，必须先把 `InitOrder` 类初始化好：按从上到下顺序先跑静态字段。',
                  5: '紧接着跑 `static {}` 静态块——注意整场运行里 1 和 2 **只会在最开头出现这一次**！',
                  19: '类初始化完毕，这才真正开始执行 `main` 的第一句打印。',
                  20: '第一次 `new`：跑一遍实例字段（3）→ 构造器（4）。',
                  22: '第二次 `new`：静态部分绝不重跑，只再跑一遍实例字段（3）→ 构造器（4）。',
                },
                takeaway: '**执行顺序口诀**：先静后动；静在类加载时按源码顺序只走一回，动在每次 `new` 时先字段后构造器。',
              },
            ],
          },
        },
        {
          id: 'c3l3-s4',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在 `public static void main(String[] args)` 方法里，可以直接读写同一个类里定义的非静态字段 `int score = 100;`。',
            answer: false,
            explanation: '`main` 是 `static` 静态方法，执行 `main` 时还没有绑定任何实例对象（没有 `this`），编译器不知道你要读哪个对象的 `score`；必须先 `Main obj = new Main();` 再访问 `obj.score`。',
          },
        },
        {
          id: 'c3l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '如果一个类里有 `static { System.out.print("A"); }`，构造器里有 `System.out.print("B");`，连续 `new` 这个类的对象 **2 次**，控制台一共会打印出什么字符串？',
            answers: ['ABB'],
            placeholder: '写出连续输出的字母',
            explanation: '类加载时 `static` 静态块只执行 1 次打印 `A`；随后两次 `new` 各执行 1 次构造器打印两次 `B`，合起来就是 `ABB`！',
          },
        },
        {
          id: 'c3l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c3l3-count',
            task: '补全 `Item` 类的构造器，让静态字段 `count` 准确统计总共 `new` 出了多少个 `Item` 对象。',
            io: `输入：一个非负整数 n
输出：创建的 Item 数量
样例：输入 3 → 输出 3
约束：n ≥ 0；计数用 static 字段。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static class Item {
        static int count = 0;

        Item() {
            // 每创建一个对象，让全类共享的 count 加 1
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        for (int i = 0; i < n; i++) {
            new Item();
        }
        System.out.println(Item.count);
    }
}`,
            hints: [
              '概念回顾：`static int count` 归 `Item` 类所有，每次调用构造器操作的都是同一份计数器。',
              '解题方向：在 `Item()` 构造器中写 `count++;`。',
              '关键语法：直接用类名 `Item.count` 读取最终统计结果。',
            ],
            tests: [
              {
                label: '创建三个对象',
                kind: 'normal',
                stdin: '3\n',
                expectedStdout: '3\n',
              },
              {
                label: '一个也不创建',
                kind: 'edge',
                stdin: '0\n',
                expectedStdout: '0\n',
              },
              {
                label: '只创建一个',
                kind: 'tricky',
                stdin: '1\n',
                expectedStdout: '1\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static class Item {
        static int count = 0;

        Item() {
            count++;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        for (int i = 0; i < n; i++) {
            new Item();
        }
        System.out.println(Item.count);
    }
}`,
            answerWhy:
              '`count` 带了 `static`，所有 `Item` 实例共用这一份变量；每 `new Item()` 一次构造器就给它加 1。如果漏掉 `static`，每个对象自己的 `count` 都只会从 0 变成 1。',
          },
        },
        {
          id: 'c3l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**判断加不加 static 的唯一标准**：问自己“这份数据/这个方法需要知道当前是哪一个具体对象吗？”不需要（纯工具函数、全局常量、总计数）才加 `static`；需要就绝不能加。',
              },
              {
                kind: 'general',
                text: '**调用规范**：访问静态成员永远用 **`类名.成员`**（如 `Ticket.nextSeq`），别拿实例变量 `t1.nextSeq` 去调，免得误导别人以为它是实例独有属性。',
              },
              {
                kind: 'general',
                text: '**谨慎对待可变 static 状态**：静态变量全进程共享，在多线程 Web 服务里乱放可变的 `static List/Map` 极易引发线程安全事故和内存泄漏。',
              },
              {
                kind: 'scenario',
                text: '工单发号器用 `static` 维护总流水号、用实例字段保存每张单自己的号；`InitOrder` 验证了静态块只跑一次而构造器随 `new` 反复执行。',
              },
            ],
          },
        },
        {
          id: 'c3l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'class Counter {\n    int count = 0; // 忘了写 static\n    Counter() { count++; }\n}',
                why: '不带 `static` 时每个对象各玩各的 `count`，不管你 `new` 一百个还是一千个，每个对象里的 `count` 永远都是 `1`。',
                right: 'static int count = 0;',
              },
              {
                wrong: 'public class App {\n    String title = "首页";\n    public static void main(String[] args) {\n        System.out.println(title); // 编译报错！\n    }\n}',
                why: '`main` 是静态方法，还没 `new App()` 之前内存里根本没有 `title` 这份实例字段。',
                right: '要么改成 `static String title`，要么在 `main` 里先 `new App().title`。',
              },
              {
                wrong: 'final int TAX_RATE = 13; // 每个订单对象都存一份一模一样的常量',
                why: '只写了 `final` 没写 `static`，每 `new` 一万个订单就在堆里白白存一万份 `13`。',
                right: 'public static final int TAX_RATE = 13;',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c3l4',
      chapter: 3,
      title: '包与 import：类的组织方式',
      summary: 'package 给类分文件夹防撞名，import 让你少敲长串包名前缀；同包邻居和 java.lang 不用导就能直接见。',
      steps: [
        {
          id: 'c3l4-s1',
          type: 'goal',
          content: {
            text: '搞清真实工程里 `package` 与文件夹路径是怎么一一对应的，掌握 `import` 的省字规则与撞名处理，为后面看懂 Maven / Spring 工程目录打好底子。',
            checklist: [
              '记住顺序铁律：package 在第一行 → 接着写 import → 最后写 class',
              '知道 java.lang（String/System/Math）和同包下的类不需要 import',
              '遇到两个包里有同名类（比如两种 Date）知道怎么用全限定名化解',
            ],
          },
        },
        {
          id: 'c3l4-s2',
          type: 'concept',
          content: {
            title: '把几百个类分门别类装进文件夹',
            paragraphs: [
              '写小练习时所有代码塞一个 `Main.java` 没问题，但真实项目动辄几百个类，财务模块有个 `Order`，物流模块也有个 `Order`，放一起马上撞名。Java 用 **`package`（包）** 来分房间：通常用公司域名倒过来开头，比如 `package com.example.shop;`，并且规定**源码文件夹层级必须和包名严格对应**——也就是文件得放在 `com/example/shop/Order.java`。',
              '分完房间后，这个类真正的全名叫**全限定类名（Fully Qualified Name）**：`com.example.shop.Order`。每次用别的包里的 `java.util.ArrayList` 都敲全名太累手了，所以在文件开头写一句 **`import java.util.ArrayList;`**，相当于告诉编译器：“下面我简称 `ArrayList` 的时候，指的就是 `java.util` 家的那个！”',
              '有两拨熟人**完全不用写 `import`** 就能直接喊简称：① 和你在**同一个 `package`** 里的邻居类；② **`java.lang` 包**里的核心基础类（比如每天都在用的 `String`、`System`、`Integer`、`Math`、`Thread`、`Exception`）。',
            ],
            table: {
              headers: ['语言', '代码分包与目录关系', '跨包引用怎么写', '不写可见性修饰符时谁能用'],
              rows: [
                ['Java (JDK 1.8)', '`package a.b.c;` 必须对应目录 `a/b/c/`', '`import a.b.c.User;`（导入到具体类）', '同一个包（`a.b.c`）内可见，子包 `a.b.c.sub` 也算外人！'],
                ['Go', '同目录下同属一个 `package`', '`import "example.com/a/b/c"`（导入到包，用 `c.User`）', '小写字母开头即包内可见'],
                ['Python', '每个 `.py` 文件是一个模块，目录是包', '`from a.b.c import User`', '默认全公开，靠 `_` 命名约定内部私有'],
              ],
            },
            note: '特别注意一个细节：`import java.util.*;` 里的星号 `*` **只导入 `java.util` 当前这一层目录的类，不会递归导入子包 `java.util.concurrent.*`**；而且 `*` 只在编译期帮编译器查名字，并不会让编译出来的 `.class` 变大或变慢。不过团队规范更推荐逐个写出具体 `import`，一眼看清依赖了谁。',
          },
        },
        {
          id: 'c3l4-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：两个包里的类撞名了怎么办？（全限定名出场）',
                code: `import java.util.Date;

public class NameClashDemo {
    public static void main(String[] args) {
        Date utilDate = new Date(0L);
        java.sql.Date sqlDate = new java.sql.Date(0L);
        System.out.println(utilDate.getClass().getName());
        System.out.println(sqlDate.toString());
    }
}`,
                output: 'java.util.Date\n1970-01-01',
                lineNotes: {
                  1: '已经把简称 `Date` 的名额分配给了 `java.util.Date`；此时不能再写 `import java.sql.Date;`，否则编译器不知道 `Date` 指谁。',
                  5: '直接写 `Date` 用的是刚才 `import` 的 `java.util.Date`。',
                  6: '另一个撞名的类直接写出完整门牌号 `java.sql.Date`，井水不犯河水。',
                  7: '`getClass().getName()` 打印出来的正是带包名的全限定类名。',
                },
                takeaway: '**import 的本质**：它只是编译期的“起外号偷懒工具”，绝不是 C 语言 `#include` 那样把别人的代码拷进来。',
              },
              {
                name: '场景 2：带 package 声明的同包协作（可直接点击运行！）',
                code: `package com.example.shop;

import java.util.ArrayList;
import java.util.List;

class Cart {
    private final List<String> items = new ArrayList<>();

    void add(String item) {
        items.add(item);
    }

    List<String> items() {
        return items;
    }
}

public class ShopApp {
    public static void main(String[] args) {
        Cart cart = new Cart();
        cart.add("JDK 1.8 指南");
        cart.add("机械键盘");
        System.out.println(cart.items());
    }
}`,
                output: '[JDK 1.8 指南, 机械键盘]',
                lineNotes: {
                  1: '`package` 声明必须坐头把交椅（第一条非注释语句）。',
                  6: '`Cart` 没加 `public`（包级可见），只供 `com.example.shop` 包内部自己人用，不对外暴露。',
                  20: '`ShopApp` 和 `Cart` 同属 `com.example.shop` 包，不用写任何 `import` 就能直接 `new Cart()`！',
                },
                takeaway: '**工程封装技巧**：一个模块对外只暴露一两个 `public` 门面类，内部辅助类连 `public` 都不加，跨包外部想乱调都调不到。',
              },
            ],
          },
        },
        {
          id: 'c3l4-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '假设类 `A` 在包 `com.app` 下，类 `B` 在子包 `com.app.service` 下。在 Java 看来，`A` 和 `B` 算“同一个包”吗？',
            options: [
              '算，`com.app.service` 属于 `com.app` 大家庭，能直接访问 `A` 的默认包级成员',
              '不算！Java 的包在权限上是完全平级的两个独立命名空间，`B` 访问 `A` 不仅要 `import`，还看不到 `A` 的包级私有成员',
              '只有加上 `import com.app.*;` 后才算同一个包',
              '取决于是否在同一个 jar 包里',
            ],
            answerIndex: 1,
            explanation: '极易踩坑的冷知识！文件夹虽然是父子目录，但在 Java 语言规范里，`com.app` 和 `com.app.service` 是**两个完全独立的包**，没有任何特权继承关系！',
          },
        },
        {
          id: 'c3l4-quiz2',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '一个标准 `.java` 源文件中同时包含类定义、导包和包声明时，语法规定的唯一合法上下顺序是：',
            lines: [
              'package com.example.demo;',
              'import java.util.List;',
              'public class DemoService { ... }',
            ],
            explanation: '口诀：**先报自己住哪（`package`），再请外援进门（`import`），最后写自家主体（`class`）**，顺序颠倒 `javac` 直接报错。',
          },
        },
        {
          id: 'c3l4-s5',
          type: 'coding',
          content: {
            exerciseId: 'c3l4-list',
            task: '读入整数 `n` 和随后的 `n` 个单词，使用 `java.util.ArrayList` 按输入顺序保存并直接打印列表。',
            io: `输入：先给一个整数 n，随后给出 n 个空白分隔的单词
输出：形如 [a, b, c]
样例：输入 "3 book pen cup" → 输出 [book, pen, cup]
约束：n ≥ 0；保留重复单词与输入顺序。`,
            skeleton: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        // 循环读入 n 个单词加入 words
        System.out.println(words);
    }
}`,
            hints: [
              '概念回顾：`List` 和 `ArrayList` 都在 `java.util` 包下，顶部已为你 `import` 好。',
              '解题方向：循环 `n` 次，每次用 `scanner.next()` 读入一个按空白切分的单词并 `words.add(...)`。',
              '关键 API：`words.add(scanner.next())`；`ArrayList` 自带的 `toString()` 就是 `[a, b, c]` 格式！',
            ],
            tests: [
              {
                label: '三个单词',
                kind: 'normal',
                stdin: '3 book pen cup\n',
                expectedStdout: '[book, pen, cup]\n',
              },
              {
                label: '单个单词',
                kind: 'edge',
                stdin: '1 solo\n',
                expectedStdout: '[solo]\n',
              },
              {
                label: '0 个单词（空列表）',
                kind: 'edge',
                stdin: '0\n',
                expectedStdout: '[]\n',
              },
              {
                label: '保留重复单词',
                kind: 'tricky',
                stdin: '2 dup dup\n',
                expectedStdout: '[dup, dup]\n',
              },
            ],
            answer: `import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            words.add(scanner.next());
        }
        System.out.println(words);
    }
}`,
            answerWhy:
              '`scanner.next()` 每次跳过空白读取一个完整单词，`ArrayList.add` 按顺序追加，`System.out.println(words)` 自动调 `ArrayList.toString()` 输出标准方括号列表。',
          },
        },
        {
          id: 'c3l4-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**源文件铁三角顺序**：顶头 `package`（至多一句）→ 中间 `import`（零或多句）→ 下方类型声明（至多一个与文件同名的 `public` 类）。',
              },
              {
                kind: 'general',
                text: '**两类免 import 特权**：`java.lang.*` 核心类与当前同一个 `package` 下的类可直接使用简称；父包与子包之间也算不同包，没有免导特权。',
              },
              {
                kind: 'general',
                text: '**撞名与导包好习惯**：避免同时写多个 `import xxx.*;` 引发类名冲突；一旦撞名，其中一个用全限定名即可破局。',
              },
              {
                kind: 'scenario',
                text: '两种 `Date` 并存展示了全限定名消歧义；`com.example.shop` 展示了同包类免导入协作与包级封装。',
              },
            ],
          },
        },
        {
          id: 'c3l4-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'import java.util.List;\npackage com.example.demo;',
                why: '把 `import` 写在了 `package` 前面，违反源文件语法顺序，编译直接失败。',
                right: 'package com.example.demo;\n\nimport java.util.List;',
              },
              {
                wrong: 'import java.util.*;\nimport java.sql.*;\nDate now; // 编译报错：对 Date 的引用不明确！',
                why: '`java.util` 和 `java.sql` 底下都有 `Date`，两边都用 `*` 通配导入后编译器无法替你做主。',
                right: '只精确导入你真正需要的那一个，比如 `import java.util.Date;`。',
              },
              {
                wrong: '以为 `import java.util.*;` 已经把 `java.util.concurrent.Callable` 也导进来了。',
                why: '通配符 `*` 只管当前包这一层，**绝不递归子包**。',
                right: '子包里的类需要单独写 `import java.util.concurrent.Callable;`。',
              },
            ],
          },
        },
      ],
    },
  ],
}

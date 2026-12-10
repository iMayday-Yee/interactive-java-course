import type { Chapter } from '../../types/content'

export const chapter04: Chapter = {
  id: 'chapter-4',
  number: 4,
  title: '继承与多态',
  subtitle: '从“盖二楼先打一楼地基”的构造链，到“左边挂工牌、右边坐真身”的多态分派，再到抽象模板与接口合同——打通 Java OOP 的主干。',
  lessons: [
    {
      id: 'c4l1',
      chapter: 4,
      title: '继承：extends、super 与构造器调用链',
      summary: '子类用 extends 认领“是一种（is-a）”的身份并复用父类；就像盖二楼前必须先把一楼地基打好，子类构造器第一句必须通过 super(...) 先完成父类初始化。',
      steps: [
        {
          id: 'c4l1-s1',
          type: 'goal',
          content: {
            text: '你能写出规范的继承关系，用“先打一楼地基再盖二楼”讲清构造器调用链，并在父类没有无参构造器时写出正确的 super(...) 调用。',
            checklist: ['知道构造器不会被子类继承', '理解为什么 super(...) 必须是构造器第一条语句', '能排出父类与子类的字段及构造器执行顺序'],
          },
        },
        {
          id: 'c4l1-s2',
          type: 'concept',
          content: {
            title: '盖二楼先打一楼地基：is-a 关系与构造器链',
            paragraphs: [
              '写 Go 时习惯用结构体嵌入做“组合”，而 Java 的 `class Dog extends Animal` 建立的是真正的类型继承——意思是 **`Dog` 就是一种 `Animal`（is-a 关系）**。子类不仅直接拥有父类里可访问的字段和方法，以后凡是需要 `Animal` 的地方，直接把 `Dog` 递过去也完全合法。',
              '新手最容易踩的第一个坑是以为“子类连父类的构造器也一起继承了”。其实**构造器绝对不会被继承**（构造器名必须和当前类名一字不差，`Dog` 怎么能有叫 `Animal()` 的构造器呢？）。',
              '那造一个子类对象时，从父类继承来的那些字段归谁初始化？**就像盖二楼前必须先把一楼的地基打好**：子类对象在内存里包含了完整的父类部分，如果不先跑完父类构造器把“一楼”收拾妥当，子类一上来就去读父类字段，拿到的全是半成品！因此在 Java 里，子类构造器的**第一条语句**必须是 `super(...)`，委托父类构造器先把地基打好（区别于用来调父类普通方法的 `super.method()`）。',
              '如果你在子类构造器第一行没写 `super(...)`，`javac` 编译器会悄悄帮你塞一句无参的 `super();`。一旦父类自己定义了带参构造器、不再提供无参构造器，编译器没法替你瞎猜该传什么参数，就会当场报编译错误，逼你亲手写上 `super(参数)`。',
              '把整个“盖楼”过程拉成时间线，执行顺序非常固定：**父类字段与实例初始化块 → 父类构造器体 → 子类字段与实例初始化块 → 子类构造器体**。',
            ],
            table: {
              headers: ['维度', 'Java（类继承）', 'Go / Python 对照'],
              rows: [
                ['代码与结构复用', '`class Sub extends Base`（单继承）', 'Go 用结构体嵌入组合；Python 支持多继承'],
                ['打好父类地基', '构造器第一行强制 `super(...)`（默认补无参 `super()`）', 'Go 在工厂函数里手动填嵌入字段；Python 忘写 `super().__init__()` 编译也不报错'],
                ['类型兼容关系', '子类 `is-a` 父类，父类引用可直接接住子类对象', 'Go 没有父子类型层次，只靠 `interface` 解耦'],
              ],
            },
            note: '一楼上锁的私密房间也在楼里：父类的 `private` 字段同样存在于子类对象的内存中，只是子类没有钥匙直接读写，必须走父类开放的 `public` 或 `protected` 方法访问。',
          },
        },
        {
          id: 'c4l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：先盖一楼再盖二楼的构造器链',
                code: `class Animal {
    Animal() {
        System.out.println("Animal");
    }
}

class Dog extends Animal {
    Dog() {
        super();
        System.out.println("Dog");
    }
}

public class Chain {
    public static void main(String[] args) {
        new Dog();
    }
}`,
                output: 'Animal\nDog',
                lineNotes: {
                  1: '父类 Animal 提供了无参构造器，负责初始化“一楼”。',
                  7: 'Dog 继承 Animal，创建 Dog 时必须先把 Animal 部分初始化完毕。',
                  9: '第一行调用父类无参构造器；就算删掉这行，javac 也会在原位自动补上 super()。',
                  10: '等一楼（Animal 构造器）彻底跑完，才轮到子类构造器自己的代码。',
                  16: 'new Dog() 沿着继承链自顶向下依次执行 Animal → Dog 构造器。',
                },
                takeaway: '造子类对象永远自顶向下跑构造器链：先让父类把地基打好，子类才能在上面添砖加瓦。',
              },
              {
                name: '场景 2：父类没有无参构造器时必须显式传参',
                code: `class Employee {
    String name;

    Employee(String name) {
        this.name = name;
        System.out.println("Employee: " + name);
    }
}

class Manager extends Employee {
    String department;

    Manager(String name, String department) {
        super(name);
        this.department = department;
        System.out.println("Manager: " + department);
    }
}

public class Org {
    public static void main(String[] args) {
        Manager manager = new Manager("Ada", "研发");
        System.out.println(manager.name + " / " + manager.department);
    }
}`,
                output: 'Employee: Ada\nManager: 研发\nAda / 研发',
                lineNotes: {
                  4: 'Employee 只写了带参构造器，编译器不再赠送默认无参构造器。',
                  13: 'Manager 构造器不能再靠编译器自动补无参 super()，否则找不到匹配入口。',
                  14: '第一条语句必须显式写 super(name)，先把父类的 name 字段初始化妥当。',
                  15: '父类地基打好后，再初始化子类独有的 department 字段。',
                  22: '创建 Manager 时先跑 Employee(name)，再跑 Manager 剩余语句。',
                  23: 'manager 对象肚子里同时装着继承来的 name 和自己的 department。',
                },
                takeaway: '只要父类没留无参构造器，子类构造器第一行就必须亲手写 `super(参数)`，少写或写到第二行都会编译报错。',
              },
            ],
          },
        },
        {
          id: 'c4l1-s4',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '子类会自动继承父类的所有构造器，因此父类有 `Animal(String name)` 时，子类什么都不写就能直接 `new Dog("旺财")`。',
            answer: false,
            explanation: '构造器不参与继承！`Dog` 必须自己声明 `Dog(String name)` 构造器，并在第一行写 `super(name)` 把参数转交给父类构造器。',
          },
        },
        {
          id: 'c4l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '执行 `new Child()` 创建子类对象时，请按实际发生的先后顺序排列以下四个阶段：',
            lines: [
              '父类字段初始化与父类实例初始化块',
              '父类构造器体执行',
              '子类字段初始化与子类实例初始化块',
              '子类构造器体（super 之后的语句）执行',
            ],
            explanation: '进入子类构造器后第一件事就是通过 `super(...)` 往上找父类：先把父类的字段和构造器体（一楼）全部跑完，再跑子类自己的字段初始化，最后执行子类构造器里 `super(...)` 后面的代码（二楼）。',
          },
        },
        {
          id: 'c4l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c4l1-student',
            task: '实现 `Person`（name 字段、接收 name 的构造器）与 `Student extends Person`（增加 school 字段，构造器调用 super）。读入姓名与学校，输出 `name@school`。',
            io: `输入：两行文本（姓名、学校）
输出：name@school
样例：输入 Ada 和 MIT → 输出 Ada@MIT
约束：Student 必须通过 super 初始化 name。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static class Person {
        String name;

        Person(String name) {
            // 保存 name
        }
    }

    static class Student extends Person {
        String school;

        Student(String name, String school) {
            // 调用父类构造器，再保存 school
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Student student = new Student(scanner.nextLine(), scanner.nextLine());
        System.out.println(student.name + "@" + student.school);
    }
}`,
            hints: [
              '概念回顾：构造器不会被继承；子类构造器第一行必须先帮父类完成初始化。',
              '解题方向：Person 构造器写 this.name = name；Student 构造器第一行写 super(name)，第二行写 this.school = school。',
              '关键语法：`super(name);` 必须放在 `Student` 构造器第一行。',
            ],
            tests: [
              {
                label: '普通学生',
                kind: 'normal',
                stdin: 'Ada\nMIT\n',
                expectedStdout: 'Ada@MIT\n',
              },
              {
                label: '空学校名',
                kind: 'edge',
                stdin: 'Bob\n\n',
                expectedStdout: 'Bob@\n',
              },
              {
                label: '中文姓名',
                kind: 'tricky',
                stdin: '李雷\n北大\n',
                expectedStdout: '李雷@北大\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static class Person {
        String name;

        Person(String name) {
            this.name = name;
        }
    }

    static class Student extends Person {
        String school;

        Student(String name, String school) {
            super(name);
            this.school = school;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Student student = new Student(scanner.nextLine(), scanner.nextLine());
        System.out.println(student.name + "@" + student.school);
    }
}`,
            answerWhy:
              'Student 构造器第一行调用 super(name) 先把 Person 那一层的 name 字段填好，接着初始化自己的 school，因此通过 student.name 就能直接读到继承来的姓名。',
          },
        },
        {
          id: 'c4l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '`extends` 代表“子类是一种父类（is-a）”：子类继承父类的可访问字段与方法，但构造器绝不继承。',
              },
              {
                kind: 'general',
                text: '盖二楼必须先打好一楼地基：子类构造器第一条语句必须是 `super(...)`（不写则由编译器自动补无参 `super()`）。',
              },
              {
                kind: 'general',
                text: '完整初始化顺序固定为：父类字段/初始化块 → 父类构造器 → 子类字段/初始化块 → 子类构造器；父类无无参构造器时子类必须显式 `super(参数)`。',
              },
              {
                kind: 'scenario',
                text: 'Animal / Dog 演示了自顶向下的构造链；Employee / Manager 演示了父类只有带参构造器时的强制 super(name) 调用。',
              },
            ],
          },
        },
        {
          id: 'c4l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'class Parent { Parent(int x) { ... } }\nclass Child extends Parent { Child() { } }',
                why: 'Parent 写了带参构造器后就没有默认无参构造器了，Child() 里编译器自动塞入的无参 super() 找不到目标，直接编译失败。',
                right: '在 Child() 第一行显式写 `super(0);`，或给 Parent 补一个无参构造器。',
              },
              {
                wrong: 'Child() {\n    System.out.println("start");\n    super();\n}',
                why: '地基没打好前不准动工：`super(...)` 必须是子类构造器的第一条语句。',
                right: '把 `super();` 挪到构造器的第一行。',
              },
              {
                wrong: '以为父类的 private 字段根本不存在于子类对象内存中。',
                why: '父类的私有字段照样分配在子类对象的“一楼”内存里，只是编译器拦住了子类的直接读写。',
                right: '通过父类暴露的 `public` / `protected` getter 或业务方法操作这些私有状态。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c4l2',
      chapter: 4,
      title: '重写与重载：同名方法的两种关系',
      summary: '重载（Overloading）是在同一个类里给同一个动作开多个不同参数的入口，编译期拍板；重写（Overriding）是子类换掉父类的同名同参实现，运行期发力。',
      steps: [
        {
          id: 'c4l2-s1',
          type: 'goal',
          content: {
            text: '你能一眼区分重载（Overloading）与重写（Overriding），理解“返回类型协变”与“访问权限不可收窄”背后的直觉，并习惯用 @Override 让编译器兜底检查。',
            checklist: ['分清重载看参数清单、编译期拍板', '掌握重写的签名、返回类型与可见性规矩', '会用 @Override 防手滑、用 super.method() 复用父类逻辑'],
          },
        },
        {
          id: 'c4l2-s2',
          type: 'concept',
          content: {
            title: '重载是多开入口，重写是换掉实现',
            paragraphs: [
              '中文里“重载”和“重写”只差一个字，却是两件完全不相干的事。先看**重载（Overloading）**：在同一个类里，方法名一样，但**参数清单（参数类型、个数或顺序）不同**。就像收银台同一个“支付 `pay`”动作，既支持扫二维码 `pay(QrCode)`，也支持刷银行卡 `pay(Card, String pin)`。Go 语言不支持重载（只能起名 `PayByQR`、`PayByCard`），而 Java 允许共用同一个动词——**`javac` 编译时看你手里掏出什么类型的参数，当场就定好调哪个方法了**。',
              '再看**重写（Overriding）**：发生在子类和父类之间，子类觉得父类的某个**同名、同参数清单**的方法不够用，自己重新写一份实现把它替掉（如果只是想在父类动作前后加点料，可以在子类方法里写 `super.方法名()` 先调父类老版本）。',
              '重写既是“接父类的班”，就必须守两条合情合理的规矩：第一，父类承诺返回 `Animal`，子类重写时返回更具体的 `Dog` 完全守约（这在 Java 规范里叫**返回类型协变**）；反过来如果父类承诺返回 `Dog`，子类却只给个宽泛的 `Animal`，调用方按 `Dog` 接手就会翻车，所以绝不允许（注意 `int` 与 `long` 等基本类型没有父子继承关系，返回值必须一模一样）。',
              '第二，父类已经对外公开（`public`）承诺谁都能调的方法，子类重写时不能偷偷把门锁上改成 `private` 或包级可见，否则别人拿着父类引用来调就吃闭门羹了——这就是官方常说的**访问权限不可收窄**（只能保持一致或改得更开放）。此外，`final` 方法禁止重写，`static` 静态方法属于类本身，也不参与重写。',
              '强烈建议每次重写都贴上 `@Override` 注解：它虽然不是语法强制的，但相当于请编译器当免费校对员。万一你手滑把 `speak()` 敲成大写 `Speak()`，没贴 `@Override` 时编译器会以为你在子类里新起了一个毫不相干的方法；贴了 `@Override`，拼错名字或对不上参数当场就会报错提醒你。',
            ],
            table: {
              headers: ['对比维度', '重写（Overriding）', '重载（Overloading）'],
              rows: [
                ['发生位置', '父类与子类之间', '同一个类内（含继承来的方法）'],
                ['方法名与参数清单', '方法名相同，参数清单**必须完全相同**', '方法名相同，参数清单**必须不同**'],
                ['谁来拍板调哪个', 'JVM 运行期（看实际 new 出来的对象是谁）', '`javac` 编译期（看传入实参的声明类型）'],
                ['返回类型限制', '相同或更具体的子类型（**返回类型协变**）', '不做限制（但仅返回类型不同不算重载）'],
                ['访问权限限制', '**访问权限不可收窄**（如父类 public 子类不能改 private）', '无限制'],
              ],
            },
            note: '为什么“只有返回类型不同、参数一模一样”不能算重载？想想调用方如果只写一句 ` doWork(); ` 根本不接返回值，编译器怎么猜你想调返回 `int` 的还是返回 `String` 的？所以直接编译报错。',
          },
        },
        {
          id: 'c4l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：子类重写 speak 换掉父类默认行为',
                code: `class Animal {
    String speak() {
        return "...";
    }
}

class Dog extends Animal {
    @Override
    String speak() {
        return "Woof";
    }
}

public class OverrideDemo {
    public static void main(String[] args) {
        Animal animal = new Dog();
        System.out.println(animal.speak());
    }
}`,
                output: 'Woof',
                lineNotes: {
                  2: '父类 Animal 定义通用的 speak() 签名与兜底实现。',
                  8: '@Override 请编译器核对：父类里确实有同名同参的方法可供重写。',
                  9: '子类保持方法名与空参数列表完全不变，把实现换成狗叫 "Woof"。',
                  16: '虽然左边变量声明成 Animal，但右边真正干活的是 new Dog()，运行期执行 Dog.speak()。',
                },
                takeaway: '重写让“同一句方法调用，落到不同子类对象身上展现出不同行为”——这正是下一节多态的地基。',
              },
              {
                name: '场景 2：重载给同一个动作提供多套参数入口',
                code: `public class OverloadDemo {
    static void show(int x) {
        System.out.println("int " + x);
    }

    static void show(String x) {
        System.out.println("String " + x);
    }

    static void show(int x, int y) {
        System.out.println("int,int " + (x + y));
    }

    public static void main(String[] args) {
        show(7);
        show("7");
        show(3, 4);
    }
}`,
                output: 'int 7\nString 7\nint,int 7',
                lineNotes: {
                  2: '入口 1：接收单个 int。',
                  6: '入口 2：方法名同为 show，但参数类型换成 String，构成重载。',
                  10: '入口 3：接收两个 int，参数个数不同，同样构成重载。',
                  15: '掏出 int 字面量 7，javac 编译时直接绑定到 show(int)。',
                  16: '掏出字符串 "7"，javac 编译时绑定到 show(String)。',
                  17: '掏出两个 int，javac 编译时绑定到 show(int, int)。',
                },
                takeaway: '重载完全是编译期的静态匹配：编译器只看你传进去的参数声明是什么类型，跟运行期多态毫无关系。',
              },
            ],
          },
        },
        {
          id: 'c4l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '下面哪一组父子类方法构成了合法的重写（Overriding）？',
            options: [
              '同一个类里的 `print(int)` 与 `print(String)`',
              '父类 `void run()` 与子类 `void run()`',
              '父类 `int value()` 与子类 `long value()`',
              '父类 `void run()` 与子类 `void run(int speed)`',
            ],
            answerIndex: 1,
            explanation:
              '重写要求在父子类之间、方法名与参数列表完全一致。第 1 项是同一个类里的重载；第 3 项基本类型 int 和 long 没有继承关系，不能协变，编译直接报错；第 4 项参数个数变了，属于重载而不是重写。',
          },
        },
        {
          id: 'c4l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question:
              '同时遇到重载与重写时最考验基本功！阅读下面代码，运行后控制台输出什么？\n```java\nclass Base {\n    String tag(Number n) { return "Base:Number"; }\n}\nclass Sub extends Base {\n    @Override\n    String tag(Number n) { return "Sub:Number"; }\n    String tag(Integer i) { return "Sub:Integer"; }\n}\n// main 中执行：\nBase ref = new Sub();\nSystem.out.println(ref.tag(42));\n```',
            before: '输出：',
            answers: ['Sub:Number'],
            placeholder: '例如 Base:Number',
            explanation:
              '分两步看就清清楚楚：① 重载在编译期拍板：左边引用 `ref` 的声明类型是 `Base`，`Base` 里压根没有 `tag(Integer)`，只有 `tag(Number)`，所以编译器当场定死调用签名 `tag(Number)`；② 重写在运行期发力：右边真身是 `Sub`，它重写了 `tag(Number)`，于是 JVM 执行 `Sub.tag(Number)` 打印出 `Sub:Number`！',
          },
        },
        {
          id: 'c4l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c4l2-greet',
            task: '父类 `Greeter` 的 `greet()` 返回 `hello`；子类 `ChineseGreeter` 重写为 `你好`。读入姓名，输出 `问候, 姓名`。',
            io: `输入：一行姓名
输出：问候语 + ", " + 姓名
样例：输入 Ada → 输出 你好, Ada
约束：必须使用重写并加上 @Override，不能直接改父类。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static class Greeter {
        String greet() {
            return "hello";
        }
    }

    static class ChineseGreeter extends Greeter {
        // 重写 greet
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String name = scanner.nextLine();
        Greeter greeter = new ChineseGreeter();
        System.out.println(greeter.greet() + ", " + name);
    }
}`,
            hints: [
              '概念回顾：重写需要保持方法名和空参数列表一字不差，并贴上 @Override 让编译器校验。',
              '解题方向：在 ChineseGreeter 里写 `@Override String greet() { return "你好"; }`。',
              '关键注解：`@Override`。',
            ],
            tests: [
              {
                label: '普通姓名',
                kind: 'normal',
                stdin: 'Ada\n',
                expectedStdout: '你好, Ada\n',
              },
              {
                label: '空姓名',
                kind: 'edge',
                stdin: '\n',
                expectedStdout: '你好, \n',
              },
              {
                label: '中文姓名',
                kind: 'tricky',
                stdin: '李雷\n',
                expectedStdout: '你好, 李雷\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static class Greeter {
        String greet() {
            return "hello";
        }
    }

    static class ChineseGreeter extends Greeter {
        @Override
        String greet() {
            return "你好";
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String name = scanner.nextLine();
        Greeter greeter = new ChineseGreeter();
        System.out.println(greeter.greet() + ", " + name);
    }
}`,
            answerWhy:
              'ChineseGreeter 保持 `String greet()` 签名不变替换了实现。main 中虽然用父类 Greeter 引用调用，运行期依然会命中子类重写后的版本，返回“你好”。',
          },
        },
        {
          id: 'c4l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '重载（Overloading）是同一个类里“同名不同参”的多入口，`javac` 在编译期看你掏出什么参数就定死调哪个。',
              },
              {
                kind: 'general',
                text: '重写（Overriding）是子类替换父类的“同名同参”方法：返回值允许更具体（返回类型协变），但可见性绝不能偷偷锁紧（访问权限不可收窄）。',
              },
              {
                kind: 'general',
                text: '养成每次重写必贴 `@Override` 的肌肉记忆，防止拼错方法名沦为“悄悄新增方法”；需要保留父类逻辑时先调 `super.method()`。',
              },
              {
                kind: 'scenario',
                text: 'Dog 重写 speak() 在运行期换掉叫声；OverloadDemo 用三个不同参数清单的 show() 在编译期分流调用。',
              },
            ],
          },
        },
        {
          id: 'c4l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'class Dog extends Animal {\n    String Speak() { return "Woof"; }  // 手滑敲成大写 S\n}',
                why: 'Java 大小写敏感，`Speak()` 不是重写而是给 Dog 新加的方法；一旦通过 Animal 引用调用 `speak()`，跑的还是父类的老版本。',
                right: '写成 `String speak()` 并贴上 `@Override`，手滑敲错时编译器会第一时间拦住你。',
              },
              {
                wrong: 'class Child extends Parent {\n    private void run() { ... }  // 父类里是 public void run()\n}',
                why: '父类已经公开承诺能调的方法，子类不能偷偷锁起来（访问权限不可收窄），编译直接失败。',
                right: '子类重写方法同样保持 `public`。',
              },
              {
                wrong: '给子类方法加上 `static`，企图“重写”父类的实例方法（或反过来）。',
                why: '`static` 方法挂在类上，不挂在具体对象真身上，既不能重写实例方法，也不能被实例方法重写。',
                right: '需要运行期多态行为就都定义成普通实例方法，不要掺杂 `static`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c4l3',
      chapter: 4,
      title: '多态：父类引用指向子类对象',
      summary: '左边引用贴的是“岗位工牌”（编译期决定能调哪些方法），右边 new 出来的是“干活真身”（运行期决定跑哪个重写实现）；字段与 static 方法只认左边工牌。',
      steps: [
        {
          id: 'c4l3-s1',
          type: 'goal',
          content: {
            text: '你能用“左边工牌、右边真身”讲透多态的编译期检查与运行期动态分派，避开同名字段隐藏的坑，并熟练写出 JDK 1.8 标准的 instanceof 验身 + 强制转换代码。',
            checklist: ['分清编译期类型（看左边）与运行期对象（看右边）', '知道字段与 static 方法不参与多态', '掌握 JDK 1.8 先 instanceof 判断再 (Type) 强转的标准写法'],
          },
        },
        {
          id: 'c4l3-s2',
          type: 'concept',
          content: {
            title: '左边贴的是岗位工牌，右边坐的是干活真身',
            paragraphs: [
              '初学 OOP 最容易纳闷：明明 new 的是一只狗，干嘛不写 `Dog a = new Dog()`，非要拧巴地写成 `Animal a = new Dog()`？试想你在写宠物医院的接诊台代码，如果函数参数写死 `Dog`，明天抱来一只 `Cat`、后天飞来一只 `Bird`，难道要把接诊代码复制十遍、写满 `if-else`？用统一的 `Animal` 接住所有动物，一套代码就能通吃未来所有新物种——这就是**多态（Polymorphism）**的威力。',
              '怎么一眼看穿 `Animal a = new Dog();` 能干什么、会跑谁的代码？记住这句最好用的口诀：**左边贴的是“岗位工牌”，右边坐的是“干活的真身员工”**。左边的 `Animal` 叫**编译期类型**，`javac` 编译时只查这张工牌：工牌上印了 `speak()` 就放行，没印狗独有的捡飞盘 `fetch()` 就直接红线报错——哪怕工位上坐的真身确实是 `Dog`，编译期也不认！',
              '等编译通过、真正跑起来调 `a.speak()` 时，JVM 看的是右边 `new` 出来的**运行期实际对象**：工位上坐的是 `Dog` 真身就跑 `Dog.speak()`，换成 `Cat` 真身就跑 `Cat.speak()`。这种“编译看左边工牌定权限，运行看右边真身找实现”的机制，官方术语叫**动态分派（Dynamic Dispatch）**。',
              '如果你写过 Go，会发现这和 Go 的 `interface` 异曲同工：只不过 Go 是“隐式实现”（只要结构体方法对得上就自动算数，且没有类继承），而 Java 必须显式写明 `extends Animal` 或 `implements` 接口签字认领，父类/接口这张“工牌”才能挂到它身上。',
              '特别留神一个高频面试坑：**多态只对可重写的实例方法有效，字段和 `static` 方法完全不讲多态！** 如果父子类各自声明了同名的 `name` 字段（这叫**字段隐藏 Field Hiding**，不是重写），或者定义了同名 `static` 方法，访问时一律只看左边挂的是什么工牌，编译期就直接定死了。',
              '那如果业务上非要让这只 `Animal` 去捡飞盘（调用子类独有方法）怎么办？在 **JDK 1.8** 中必须老老实实分两步走：先用 `if (a instanceof Dog)` **验明正身**（哪怕 `a` 是 `null` 也会安全返回 `false`，不会崩），确认真身确实是 `Dog` 后，再写 `Dog dog = (Dog) a;` **强制向下转型**，换回 `Dog` 工牌去调 `dog.fetch()`。不验身直接硬转，一旦真身其实是只 `Cat`，运行期当场炸出 `ClassCastException`！',
            ],
            table: {
              headers: ['通过父类引用 ref 访问', '谁说了算', '口诀与实际结果'],
              rows: [
                ['能不能点出某个方法名', '左边工牌（编译期类型）', '`Animal a = new Dog();` 直接写 `a.fetch()` 编译报错'],
                ['重写方法到底跑哪版代码', '右边真身（运行期实际对象）', '`a.speak()` 动态分派到真身 `Dog.speak()`'],
                ['读取同名字段 `ref.name`', '左边工牌（编译期类型）', '字段不参与多态，拿到的是父类那一层声明的字段'],
                ['调用 `static` 静态方法', '左边工牌（编译期类型）', '静态方法属于类而非对象真身，编译期直接绑定父类版本'],
              ],
            },
            note: '不要在子类里声明和父类同名的字段！字段隐藏只会给读代码的人挖坑；如果想让“属性”也具备多态效果，把字段设为 `private`，对外提供可重写的 `getName()` 方法。',
          },
        },
        {
          id: 'c4l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：一张 Shape 工牌统一计算所有图形面积',
                code: `class Shape {
    double area() {
        return 0;
    }
}

class Circle extends Shape {
    double radius;

    Circle(double radius) {
        this.radius = radius;
    }

    @Override
    double area() {
        return Math.PI * radius * radius;
    }
}

class Rectangle extends Shape {
    double width;
    double height;

    Rectangle(double width, double height) {
        this.width = width;
        this.height = height;
    }

    @Override
    double area() {
        return width * height;
    }
}

public class ShapeDemo {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(1), new Rectangle(3, 4) };
        for (Shape shape : shapes) {
            System.out.printf("%.2f%n", shape.area());
        }
    }
}`,
                output: '3.14\n12.00',
                lineNotes: {
                  1: '父类 Shape 在“工牌”上登记了统一的 area() 方法。',
                  15: 'Circle 重写 area()，按圆面积公式计算。',
                  30: 'Rectangle 重写 area()，按长方形面积公式计算。',
                  37: 'Shape[] 数组像一排统一工位，既能坐 Circle 真身，也能坐 Rectangle 真身。',
                  38: '循环里全程只拿 Shape 工牌说话，一行 if-else 类型判断都不用写。',
                  39: '运行期动态分派：第一轮跑 Circle.area()，第二轮跑 Rectangle.area()。',
                },
                takeaway: '以后新增三角形 Triangle，只需让它 extends Shape 实现 area()，下面遍历算总面积的代码一行都不用改！',
              },
              {
                name: '场景 2：方法看右边真身，字段却只认左边工牌',
                code: `class Parent {
    String name = "parent";

    String who() {
        return "parent()";
    }
}

class Child extends Parent {
    String name = "child";

    @Override
    String who() {
        return "child()";
    }
}

public class FieldDispatch {
    public static void main(String[] args) {
        Parent ref = new Child();
        System.out.println(ref.name);
        System.out.println(ref.who());
    }
}`,
                output: 'parent\nchild()',
                lineNotes: {
                  2: 'Parent 一楼声明了一个 name 字段。',
                  10: 'Child 二楼又声明了同名 name 字段——这只是“字段隐藏”，不是重写。',
                  13: 'Child 重写了实例方法 who()。',
                  20: '左边挂的是 Parent 工牌，右边坐的是 Child 真身。',
                  21: '读字段只认左边 Parent 工牌，直接掏出一楼的 "parent"。',
                  22: '调实例方法看右边 Child 真身，动态分派执行 "child()"。',
                },
                takeaway: '只有可重写的实例方法才享受运行期动态分派；直接读字段和调 static 方法全都只按左边引用类型静态解析。',
              },
              {
                name: '场景 3：JDK 1.8 先 instanceof 验身再强转调独有方法',
                code: `class Animal {
    void speak() {
        System.out.println("...");
    }
}

class Dog extends Animal {
    @Override
    void speak() {
        System.out.println("Woof");
    }

    void fetch() {
        System.out.println("捡回飞盘!");
    }
}

public class DowncastDemo {
    public static void main(String[] args) {
        Animal pet = new Dog();
        pet.speak();
        if (pet instanceof Dog) {
            Dog dog = (Dog) pet;
            dog.fetch();
        }
    }
}`,
                output: 'Woof\n捡回飞盘!',
                lineNotes: {
                  13: 'fetch() 是 Dog 独有的方法，Animal 工牌上并没有登记它。',
                  20: 'pet 左边挂的是 Animal 工牌，如果直接写 pet.fetch() 编译会报错。',
                  22: 'JDK 1.8 标准第一步：用 instanceof 检查 pet 指向的真身是不是 Dog（若为 null 则安全返回 false）。',
                  23: 'JDK 1.8 标准第二步：验明正身后，用 (Dog) pet 强制向下转型，换回 Dog 引用。',
                  24: '拿着 Dog 引用，就能名正言顺调用独有的 fetch() 了。',
                },
                takeaway: '向下转型前永远先写 `if (x instanceof Target)` 护体，确认无误再 `Target t = (Target) x;` 强转，彻底杜绝 ClassCastException。',
              },
            ],
          },
        },
        {
          id: 'c4l3-lab',
          type: 'lab',
          content: {
            labId: 'polymorphism-dispatch',
            title: '多态分派仪：编译看左边，运行看右边',
            intro: '自由组合左边的引用类型与右边 new 出来的实际对象，分别测试调用重写方法、子类独有方法和同名字段，看看 javac 编译期和 JVM 运行期各自怎么判。',
          },
        },
        {
          id: 'c4l3-s4',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '`Parent ref = new Child();` 执行后，`ref.name` 一定会读到 `Child` 类中声明的同名字段 `name`。',
            answer: false,
            explanation: '字段不参与动态分派！`ref` 左边挂的编译期类型是 `Parent`，因此 `ref.name` 直接读取 `Parent` 那一层声明的字段；`Child` 的同名字段只是把父类字段隐藏了。',
          },
        },
        {
          id: 'c4l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question:
              '把“字段访问”和“重写方法访问字段”放在一起对比，写出下面代码的输出结果：\n```java\nclass Parent {\n    int val = 10;\n    int getVal() { return val; }\n}\nclass Child extends Parent {\n    int val = 20;\n    @Override\n    int getVal() { return val; }\n}\n// main 中执行：\nParent p = new Child();\nSystem.out.println(p.val + ":" + p.getVal());\n```',
            before: '输出：',
            answers: ['10:20'],
            placeholder: '格式如 10:10',
            explanation:
              '`p.val` 是直接通过引用读字段，只认左边 `Parent` 工牌，拿到 `10`；`p.getVal()` 是调用重写的实例方法，运行期动态分派到右边真身 `Child.getVal()`，而在 `Child` 类内部读 `val` 自然是它自己的 `20`，因此输出 `10:20`。',
          },
        },
        {
          id: 'c4l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c4l3-sounds',
            task: '父类 `Animal` 的 `sound()` 返回 `...`；`Dog` 返回 `Woof`，`Cat` 返回 `Meow`。读入 n 与 n 个类型（dog / cat），用 Animal 数组按顺序输出叫声。',
            io: `输入：n，随后 n 个单词（dog / cat）
输出：每个动物一行叫声
样例：输入 "2 dog cat" → 输出 Woof 换行 Meow
约束：用父类引用数组 Animal[] 保存不同子类对象。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static class Animal {
        String sound() {
            return "...";
        }
    }

    static class Dog extends Animal {
        @Override
        String sound() {
            return "Woof";
        }
    }

    static class Cat extends Animal {
        @Override
        String sound() {
            return "Meow";
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Animal[] animals = new Animal[n];
        // 根据类型创建对象放入数组，再统一遍历输出 sound()
    }
}`,
            hints: [
              '概念回顾：Animal[] 数组里既能装 new Dog()，也能装 new Cat()，遍历时统一调 animal.sound() 就会自动按真身发声。',
              '解题方向：第一个循环读入 type，用 `"dog".equals(type)` 判断放 Dog 还是 Cat；第二个循环用增强 for 打印 `animal.sound()`。',
              '关键技巧：字符串内容比较记得用 `.equals(...)`，别用 `==`。',
            ],
            tests: [
              {
                label: '一只狗一只猫',
                kind: 'normal',
                stdin: '2 dog cat\n',
                expectedStdout: 'Woof\nMeow\n',
              },
              {
                label: '只有一只狗',
                kind: 'edge',
                stdin: '1 dog\n',
                expectedStdout: 'Woof\n',
              },
              {
                label: '两只猫一只狗',
                kind: 'tricky',
                stdin: '3 cat cat dog\n',
                expectedStdout: 'Meow\nMeow\nWoof\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static class Animal {
        String sound() {
            return "...";
        }
    }

    static class Dog extends Animal {
        @Override
        String sound() {
            return "Woof";
        }
    }

    static class Cat extends Animal {
        @Override
        String sound() {
            return "Meow";
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        Animal[] animals = new Animal[n];
        for (int i = 0; i < n; i++) {
            String type = scanner.next();
            animals[i] = "dog".equals(type) ? new Dog() : new Cat();
        }
        for (Animal animal : animals) {
            System.out.println(animal.sound());
        }
    }
}`,
            answerWhy:
              '存进去之后，输出循环完全不需要关心第 i 个位置到底是狗还是猫，统一调 `animal.sound()`，JVM 在运行期自动按每个位置的真身派发到 `Dog.sound()` 或 `Cat.sound()`。',
          },
        },
        {
          id: 'c4l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '多态核心口诀：左边引用是“岗位工牌”（编译期决定能点出哪些方法），右边对象是“干活真身”（运行期动态分派决定跑哪个重写实现）。',
              },
              {
                kind: 'general',
                text: '只有可重写的实例方法才有多态；字段访问与 `static` 方法都在编译期按左边引用类型定死。',
              },
              {
                kind: 'general',
                text: 'JDK 1.8 调用子类独有方法前，必须先 `if (x instanceof Sub)` 验身，再 `Sub s = (Sub) x;` 强制转换；`null instanceof Sub` 永远安全返回 `false`。',
              },
              {
                kind: 'scenario',
                text: 'Shape[] 统一算面积无需 if-else；Parent/Child 揭开字段隐藏与方法分派的反差；DowncastDemo 演示安全向下转型。',
              },
            ],
          },
        },
        {
          id: 'c4l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'Animal a = new Dog();\na.fetch();  // fetch 是 Dog 独有的方法',
                why: '编译期只看左边 `Animal` 工牌，`Animal` 里没声明 `fetch()`，javac 直接拦下报错。',
                right: '若该行为所有动物都有，应抽到父类；若确属 Dog 独有，先 `if (a instanceof Dog)` 再 `((Dog) a).fetch()`。',
              },
              {
                wrong: 'Animal a = new Cat();\nDog d = (Dog) a;',
                why: '编译期虽然能骗过编译器，但运行期真身是 `Cat`，硬套 `Dog` 工牌当场抛出 `ClassCastException`。',
                right: '强转前一律加上 `if (a instanceof Dog)` 检查。',
              },
              {
                wrong: '通过父类引用调用 `static` 方法，指望它跑子类的同名 `static` 方法。',
                why: '`static` 方法归类所有，不走运行期对象的动态分派，永远按左边引用类型绑定。',
                right: '静态方法直接用 `类名.方法名()` 调用；需要多态分派就写成普通实例方法。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c4l4',
      chapter: 4,
      title: 'final 与抽象类',
      summary: 'final 负责“焊死不准改”（锁变量赋值、禁方法重写、禁类被继承）；抽象类是“半成品家族模板”，共享公共字段与骨架，把留空步骤交由子类填空。',
      steps: [
        {
          id: 'c4l4-s1',
          type: 'goal',
          content: {
            text: '你能分清 final 贴在变量、方法和类上的不同封锁效果，理解抽象类作为“半成品家族模板”的定位，并用 final + abstract 写出经典的模板方法。',
            checklist: ['分清 final 引用“锁指向但不锁对象内部内容”', '理解抽象类为什么不能直接 new 却能拥有字段和构造器', '会用 final 焊死主流程、用 abstract 留出子类填空题'],
          },
        },
        {
          id: 'c4l4-s2',
          type: 'concept',
          content: {
            title: '焊死规矩的 final，与留空填词的抽象模板',
            paragraphs: [
              '先看专管“不准变”的 `final` 关键字，它贴在不同地方代表三种封锁：**贴在变量上**代表“一次定终身”，赋值一次后不能再改；**贴在方法上**代表“祖传规矩不准子类重写”；**贴在类上**代表“绝后，谁也不准 `extends` 继承它”（比如 JDK 里的 `String` 就是 `final class`，防止任何人造出一个会偷偷变内容的假字符串子类）。',
              '新手最容易误解的是 **`final` 修饰引用变量**：比如 `final List<String> list = new ArrayList<>();`，这把锁只锁住 `list` 这根绳子**不能再改拴到别的 List 对象上**，但绳子那头拴着的 `ArrayList` 肚子里照样可以随便 `add`、`remove`！如果你想要列表内容本身只读，在 JDK 1.8 里得靠 `Collections.unmodifiableList(...)` 给它套一层防改外壳。',
              '再看和 `final` 形成鲜明互补的**抽象类（`abstract class`）**。上一节写 `Shape` 时，我们在父类里胡乱写了个 `double area() { return 0; }` 充数——仔细一想，“一个既不是圆也不是方的泛泛图形”怎么算面积？而且万一谁手滑 `new Shape()` 造出个幽灵图形，或者新写个子类忘了重写 `area()` 直接拿 `0` 去结账，全是隐患！',
              '把 `Shape` 声明成 `abstract class Shape`，把 `area()` 写成没有大括号方法体的 `abstract double area();`，这两个痛点瞬间消失：**抽象类是“半成品家族模板”**——① 编译器严禁任何人直接 `new Shape()` 造半成品；② 凡是 `extends Shape` 的普通子类，**必须**把所有 `abstract` 抽象方法这道“填空题”补齐，漏写一个都不让编译通过！',
              '同时，抽象类又是一个货真价实的父类：它可以像普通类一样**保存公共字段、提供构造器给子类 `super(...)` 打地基、写好通用的具体方法**（比如各种银行账户的基类 `BaseAccount`，大家都有 `balance` 余额字段和流水号，只有算利息的公式各自不同）。把 `final` 和 `abstract` 强强联手，就得到了工程里极常用的**模板方法模式（Template Method）**：父类用 `final` 方法把“打表头 → 填正文 → 打表尾”的主干流程焊死，中间的“填正文”留成 `abstract` 方法让子类各自发挥，既防篡改流程又开放定制。',
            ],
            table: {
              headers: ['修饰符写法', '贴在哪里', '大白话效果'],
              rows: [
                ['`final` 变量', '字段 / 局部变量 / 参数', '只能赋值一次（引用变量只锁指向，不锁对象内部元素修改）'],
                ['`final` 方法', '实例方法', '焊死实现，子类禁止重写（`@Override` 会直接报错）'],
                ['`final` 类', '类声明（如 `String`）', '禁止任何类 `extends` 继承它'],
                ['`abstract` 类', '类声明', '半成品模板，不能直接 `new`，但可包含字段、构造器、具体方法与抽象方法'],
                ['`abstract` 方法', '抽象类内的方法', '只有签名没有方法体 `{}`，强制非抽象子类必须重写补齐'],
              ],
            },
            note: '`final`（绝不准重写）和 `abstract`（必须被子类重写实现）是水火不容的死对头，绝不可能同时贴在同一个方法或类上。',
          },
        },
        {
          id: 'c4l4-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：抽象类既强制子类填空，又共享现成代码',
                code: `abstract class Shape {
    abstract double area();

    String label() {
        return "shape";
    }
}

class Square extends Shape {
    private final double side;

    Square(double side) {
        this.side = side;
    }

    @Override
    double area() {
        return side * side;
    }
}

public class AbstractDemo {
    public static void main(String[] args) {
        Shape shape = new Square(3);
        System.out.println(shape.area());
        System.out.println(shape.label());
    }
}`,
                output: '9.0\nshape',
                lineNotes: {
                  1: 'Shape 是抽象类：不能直接 new Shape()，专职当家族模板和引用工牌。',
                  2: '抽象方法没有大括号方法体，强制每个具体图形子类必须给出面积算法。',
                  4: '抽象类里照样能写现成的具体方法供所有子类直接白嫖复用。',
                  10: 'final 字段在构造器里赋好初值后就彻底锁定，正方形边长不再被意外篡改。',
                  24: '虽然不能 new Shape()，但拿 Shape 当左边的多态引用工牌接住 new Square(3) 完全合法。',
                  25: '运行期动态分派到 Square 填好的 area() 实现。',
                  26: '直接调用从抽象父类继承来的现成 label() 方法。',
                },
                takeaway: '抽象类消除了父类里没法写的“假默认实现”，让编译器替你盯紧每一个子类必须把核心方法补齐。',
              },
              {
                name: '场景 2：final + abstract 打造防篡改的模板方法',
                code: `abstract class Report {
    final void render() {
        System.out.println("== 报表 ==");
        body();
        System.out.println("== 结束 ==");
    }

    abstract void body();
}

class SalesReport extends Report {
    @Override
    void body() {
        System.out.println("销售额: 1200");
    }
}

public class TemplateDemo {
    public static void main(String[] args) {
        new SalesReport().render();
    }
}`,
                output: '== 报表 ==\n销售额: 1200\n== 结束 ==',
                lineNotes: {
                  2: 'render() 加了 final：表头和表尾的标准工序被父类焊死，任何子类休想跳过或改顺序。',
                  4: '主流程中间留出一个钩子调用 body()，运行期会自动跳去执行当前子类填好的内容。',
                  8: 'body() 声明为 abstract，逼着每个报表子类只管专心填自己的业务数据。',
                  13: 'SalesReport 只需关心正文打印什么，不用重复写表头表尾。',
                  20: '调用父类的 final render()，一套骨架稳稳跑出完整报表。',
                },
                takeaway: '当多个业务“大流程一模一样，只有中间一两步各有各的算法”时，用抽象类的模板方法能省掉大量复制粘贴。',
              },
            ],
          },
        },
        {
          id: 'c4l4-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '关于 Java 抽象类（`abstract class`），下面哪句描述是准确的？',
            options: [
              '抽象类可以直接通过 `new` 创建实例',
              '抽象类里面只能写没有方法体的抽象方法，不能写普通字段和具体方法',
              '抽象类不能直接 `new`，但可以拥有字段、构造器和具体方法供子类复用',
              '继承了抽象类的子类自己也必须声明为抽象类',
            ],
            answerIndex: 2,
            explanation:
              '抽象类是“半成品家族模板”：不能直接 `new` 实例化，但里面完全可以放共享字段、供子类 `super(...)` 调用的构造器以及现成的具体方法；子类只要把所有抽象方法都实现了，就是能正常 `new` 的具体类。',
          },
        },
        {
          id: 'c4l4-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '写下 `final List<String> tags = new ArrayList<>();` 之后，再执行 `tags.add("java")` 会触发编译错误。',
            answer: false,
            explanation:
              '`final` 修饰引用变量时，锁死的只是“`tags` 不能再重新赋值为另一个 List 对象”，那个 `ArrayList` 实例内部的元素增删完全不受影响。在 JDK 1.8 中若要列表内容也禁止修改，需要用 `Collections.unmodifiableList(...)` 包装。',
          },
        },
        {
          id: 'c4l4-s5',
          type: 'coding',
          content: {
            exerciseId: 'c4l4-salary',
            task: '抽象类 `Employee` 声明抽象方法 `salary()`；`HourlyEmployee` 用小时数 × 时薪实现。读入小时数与时薪，输出工资。',
            io: `输入：两个整数（小时数、时薪）
输出：工资
样例：输入 10 20 → 输出 200
约束：用抽象类与抽象方法；结果为 int。`,
            skeleton: `import java.util.Scanner;

public class Main {
    static abstract class Employee {
        abstract int salary();
    }

    static class HourlyEmployee extends Employee {
        private final int hours;
        private final int rate;

        HourlyEmployee(int hours, int rate) {
            this.hours = hours;
            this.rate = rate;
        }

        @Override
        int salary() {
            // 返回小时数 × 时薪
            return 0;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Employee employee = new HourlyEmployee(scanner.nextInt(), scanner.nextInt());
        System.out.println(employee.salary());
    }
}`,
            hints: [
              '概念回顾：抽象父类 Employee 规定了所有员工都必须能算工资，具体怎么算由各工种子类填空。',
              '解题方向：在 HourlyEmployee.salary() 中直接返回 `hours * rate`。',
              '关键点：hours 和 rate 都是 final 字段，构造器赋好初值后安全只读。',
            ],
            tests: [
              {
                label: '普通工时',
                kind: 'normal',
                stdin: '10 20\n',
                expectedStdout: '200\n',
              },
              {
                label: '零工时',
                kind: 'edge',
                stdin: '0 50\n',
                expectedStdout: '0\n',
              },
              {
                label: '奇数的乘积',
                kind: 'tricky',
                stdin: '3 7\n',
                expectedStdout: '21\n',
              },
            ],
            answer: `import java.util.Scanner;

public class Main {
    static abstract class Employee {
        abstract int salary();
    }

    static class HourlyEmployee extends Employee {
        private final int hours;
        private final int rate;

        HourlyEmployee(int hours, int rate) {
            this.hours = hours;
            this.rate = rate;
        }

        @Override
        int salary() {
            return hours * rate;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Employee employee = new HourlyEmployee(scanner.nextInt(), scanner.nextInt());
        System.out.println(employee.salary());
    }
}`,
            answerWhy:
              'Employee 作为抽象模板规定了 `int salary()` 契约，HourlyEmployee 补齐计时薪资公式。main 拿着抽象父类引用调用，运行期动态分派到 HourlyEmployee 的实现。',
          },
        },
        {
          id: 'c4l4-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '`final` 三把锁：锁变量只能赋值一次（引用不改指向），锁方法不准子类重写，锁类不准被继承。',
              },
              {
                kind: 'general',
                text: '抽象类是“半成品家族模板”：不能直接 `new`，但能存公共字段、写构造器和具体方法，并用 `abstract` 方法逼具体子类把留空逻辑补齐。',
              },
              {
                kind: 'general',
                text: '模板方法模式用 `final` 方法锁死固定流程骨架，把可变环节抽成 `abstract` 方法交给子类填空。',
              },
              {
                kind: 'scenario',
                text: 'Shape/Square 演示了抽象契约与现成方法复用；Report/SalesReport 演示了固定报表头尾、开放正文定制。',
              },
            ],
          },
        },
        {
          id: 'c4l4-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'final abstract void run();',
                why: '`final` 不准子类重写，`abstract` 又要求子类必须重写实现，自相矛盾，编译器直接拒绝。',
                right: '按设计意图二选一：焊死流程用 `final`，留给子类填空用 `abstract`。',
              },
              {
                wrong: 'Shape s = new Shape();  // Shape 是 abstract class',
                why: '抽象类是还没填完空的半成品，不能直接实例化。',
                right: '`new` 一个填完所有抽象方法的具体子类（如 `Shape s = new Square(3);`）。',
              },
              {
                wrong: 'final List<String> names = new ArrayList<>();\n// 以为加了 final 别人就往 names 里加不了元素了',
                why: '`final` 只锁住 `names` 变量不能再指向别的 List，原 ArrayList 依然能自由 `add` / `remove`。',
                right: '在 JDK 1.8 中需要真正只读的列表时，用 `Collections.unmodifiableList(Arrays.asList("Ada", "Bob"))` 包装。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c4l5',
      chapter: 4,
      title: '接口、默认方法与抽象类的选择',
      summary: '抽象类是“是什么家族模板”（共享状态与骨架，单继承）；接口是“具备什么能力合同”（跨物种签多份合同）。JDK 1.8 引入 default 与 static 方法让老接口也能平滑升级。',
      steps: [
        {
          id: 'c4l5-s1',
          type: 'goal',
          content: {
            text: '你能用“家族模板 vs 能力合同”一眼分清何时用抽象类、何时用接口，并讲透 JDK 1.8 接口的全部能力（抽象方法、全局常量、default 默认方法与 static 静态方法）。',
            checklist: ['记住接口抽象方法默认 public abstract、字段默认 public static final', '理解 JDK 1.8 为什么必须引入 default 默认方法', '能按“是否需要共享实例字段状态”在抽象类和接口间做架构选型'],
          },
        },
        {
          id: 'c4l5-s2',
          type: 'concept',
          content: {
            title: '家族模板 vs 能力合同，以及 JDK 1.8 接口大升级',
            paragraphs: [
              '刚学完抽象类，紧接着又冒出来一个**接口（`interface`）**，很多人会懵：它俩都能写没方法体的抽象方法，到底要两个干嘛？用一句大白话就能彻底分清：**抽象类是“你是什么家族的半成品模板（is-a）”，而接口是“你具备什么本事的能力合同（can-do）”**。',
              '打个比方：储蓄卡账户、信用卡账户都继承自 `BaseAccount` **抽象类**——它们是一家人，肚子里都得共享 `balance` 余额字段、`accountNo` 流水号和构造器；但Java 为了避免多继承导致内存字段冲突，规定**一个类只能 `extends` 一个亲爹**。那如果“商城订单”、“飞机票”、“会员卡”这几个八竿子打不着的类，都想接入收银台支持付款，或者都能扔进排序器比大小呢？让它们各自签一份 `Payable` 或 `Comparable` **接口合同**（`implements`）就行了！接口里不存任何实例可变状态，所以**一个类可以同时签多份合同**（`class Order implements Payable, Comparable<Order>, Serializable`）。',
              '签接口合同时得记住两条潜规则：接口里写的抽象方法，哪怕你不敲修饰符，编译器也默认它是 **`public abstract`**（所以实现类重写时**必须显式写上 `public`**，漏写就会因为收窄权限报错！）；接口里写的变量，默认统统是 **`public static final` 全局静态常量**，接口肚子里绝不可能存每个对象各有一份的实例字段。',
              '重点来了：**为什么 JDK 1.8 要打破“接口不能写方法体”的老规矩，重磅引入 `default` 默认方法与 `static` 静态方法？** 这背后有一段真实的工程历史：JDK 1.8 引入了革命性的 Lambda 与 Stream 流，官方急需给服役了十几年的老接口 `Collection`、`List` 加上 `.stream()`、`.forEach()`、`.removeIf()`。可如果直接往 `List` 接口里加抽象方法，全世界几百万个自己写了 `class MyList implements List` 的老项目一升级 JDK 1.8，就会因为“没实现新方法”瞬间全部编译崩溃！',
              '为了不把全世界的老代码弄报错，JDK 1.8 给接口加上了 **`default` 默认方法**：接口自己带上一份现成的兜底实现（默认方法内部可以调用接口的其他抽象方法），老实现类一行代码不改就能直接白嫖 `.stream()` 和 `.forEach()`，有特殊需求的实现类也可以随时重写它！同时 JDK 1.8 还允许接口直接定义 **`static` 静态工具方法**（例如 `Comparator.comparing(...)`），直接用 `接口名.方法名()` 调用。万一一个类同时签了 `A`、`B` 两份合同，俩接口偏偏有同名同参的 `default` 方法，编译器不会瞎猜，会要求你在类里亲自重写拍板（可用 `A.super.方法名()` 点名调哪一份）。',
            ],
            table: {
              headers: ['对比维度', '抽象类（`abstract class`）', '接口（JDK 1.8 `interface`）'],
              rows: [
                ['核心定位', '是什么家族模板（`is-a`，血缘复用）', '具备什么能力合同（`can-do`，跨类型接入）'],
                ['数量限制', '单继承（只能 `extends` 一个父类）', '多实现（可 `implements` 多份接口合同）'],
                ['能不能存状态字段', '可以有任意实例字段（如 `balance`）和静态字段', '不能有实例字段！所有字段隐式为 `public static final` 常量'],
                ['有没有构造器', '有（供子类 `super(...)` 初始化公共状态）', '没有构造器'],
                ['支持的方法种类', '抽象方法 + 具体方法（可用 `final` 锁骨架）', '`public abstract` 抽象方法 + `default` 默认方法 + `static` 静态方法'],
              ],
            },
            note: '选型口诀：需要共享实例字段（状态）、需要构造器或需要 `protected` 内部方法时，选**抽象类**；需要定义跨物种通用能力、需要多实现解耦调用方时，优先选**接口**。',
          },
        },
        {
          id: 'c4l5-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：不同支付渠道签同一份 Payment 合同',
                code: `interface Payment {
    void pay(int cents);
}

class Alipay implements Payment {
    @Override
    public void pay(int cents) {
        System.out.println("支付宝: " + cents);
    }
}

class WechatPay implements Payment {
    @Override
    public void pay(int cents) {
        System.out.println("微信: " + cents);
    }
}

public class PaymentDemo {
    public static void main(String[] args) {
        Payment[] payments = { new Alipay(), new WechatPay() };
        for (Payment payment : payments) {
            payment.pay(500);
        }
    }
}`,
                output: '支付宝: 500\n微信: 500',
                lineNotes: {
                  2: '接口里没写修饰符，pay 隐式就是 public abstract 抽象方法。',
                  7: '实现类履约时必须显式写上 public！少写会变成包级权限，因收窄权限而编译失败。',
                  12: '微信支付和支付宝无需继承同一个亲爹，只要都签了 Payment 合同就能同台工作。',
                  21: '收银台只认 Payment 合同工牌，把不同实现类统一装进数组。',
                  23: '运行期按实际对象动态分派，各自走各自的扣款通道。',
                },
                takeaway: '接口把“调用方需要什么能力”和“底层到底是谁在干活”彻底解耦，这和 Go 里面向 interface 编程的思想完全相通。',
              },
              {
                name: '场景 2：JDK 1.8 接口的 default 默认方法与 static 静态方法',
                code: `interface Greeter {
    String name();

    default String greet() {
        return "你好, " + name();
    }

    static boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }
}

class User implements Greeter {
    @Override
    public String name() {
        return "Ada";
    }
}

public class DefaultDemo {
    public static void main(String[] args) {
        User user = new User();
        if (Greeter.hasText(user.name())) {
            System.out.println(user.greet());
        }
    }
}`,
                output: '你好, Ada',
                lineNotes: {
                  2: '核心抽象方法 name()，签合同的实现类必须亲自提供。',
                  4: 'JDK 1.8 default 默认方法：自带方法体，还能直接调用上面的抽象方法 name()。',
                  8: 'JDK 1.8 接口 static 静态方法：挂在接口名下的工具函数，不随实现类被重写。',
                  13: 'User 只实现了 name()，完全没写 greet()，也照样能编译通过！',
                  23: '直接通过 `接口名.静态方法()` 调用 Greeter.hasText(...)。',
                  24: 'user 自动获得接口赠送的 default 方法 greet()，平滑升级零侵入。',
                },
                takeaway: 'JDK 1.8 的 `default` 方法正是 `List.forEach`、`Collection.stream` 能无缝加进老接口而不弄崩旧代码的幕后功臣。',
              },
            ],
          },
        },
        {
          id: 'c4l5-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在架构设计时，下面哪种场景更应该优先选择**接口（`interface`）**而不是抽象类？',
            options: [
              '几个子类必须共享同一个可变的 `balance` 实例字段与带参构造器',
              '几个互不相干的类都要支持“可导出为 CSV”的能力，且这些类原本已经有各自的父类了',
              '需要用 `protected` 字段加 `final` 方法锁死一套内部状态流转骨架',
              '需要保存每个实例对象独有的数据库连接状态',
            ],
            answerIndex: 1,
            explanation:
              'Java 类是单继承，这些类既然已经有了各自的父类，就没法再 `extends` 一个新的抽象类了；而且“可导出为 CSV”是典型的跨物种能力合同（can-do），不涉及共享可变实例字段，用接口支持多实现最合适。其余三项都涉及实例状态或构造器，只能由抽象类承担。',
          },
        },
        {
          id: 'c4l5-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question:
              '在 JDK 1.8 中，类 `Worker` 同时实现了接口 `A` 和 `B`（`class Worker implements A, B`），而 `A` 与 `B` 恰好都有同名无参的 `default String role()` 默认方法。此时 `Worker` 必须重写 `role()` 解决冲突；如果想在重写方法里点名调用接口 `A` 的默认实现，横线处该填什么？',
            before: 'return ',
            after: ';',
            answers: ['A.super.role()'],
            placeholder: '填入调用表达式',
            explanation:
              '当多实现的两个接口出现同名同参 `default` 方法冲突时，编译器强制实现类重写拍板；在重写方法内部使用 `接口名.super.方法名()`（即 `A.super.role()`）即可精准调用指定父接口的默认实现。',
          },
        },
        {
          id: 'c4l5-s5',
          type: 'coding',
          content: {
            exerciseId: 'c4l5-shape',
            task: '定义接口 `Shape`（`double area()`），实现 `Circle` 与 `Rectangle`。读入类型与参数，输出面积，保留两位小数。',
            io: `输入：类型 + 参数
- circle 半径
- rect 宽 高
输出：面积（两位小数）
样例：输入 "circle 1" → 输出 3.14
约束：用接口统一处理；使用 Locale.ROOT 格式化。`,
            skeleton: `import java.util.Locale;
import java.util.Scanner;

public class Main {
    interface Shape {
        double area();
    }

    static class Circle implements Shape {
        private final double radius;

        Circle(double radius) {
            this.radius = radius;
        }

        public double area() {
            // πr²
            return 0;
        }
    }

    static class Rectangle implements Shape {
        private final double width;
        private final double height;

        Rectangle(double width, double height) {
            this.width = width;
            this.height = height;
        }

        public double area() {
            // 宽 × 高
            return 0;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String type = scanner.next();
        Shape shape = type.equals("circle")
                ? new Circle(scanner.nextDouble())
                : new Rectangle(scanner.nextDouble(), scanner.nextDouble());
        System.out.println(String.format(Locale.ROOT, "%.2f", shape.area()));
    }
}`,
            hints: [
              '概念回顾：接口方法隐式为 public abstract，实现类的 area() 必须保持 public。',
              '解题方向：Circle 返回 `Math.PI * radius * radius`；Rectangle 返回 `width * height`。',
              '关键 API：`Math.PI`、`String.format(Locale.ROOT, "%.2f", value)`。',
            ],
            tests: [
              {
                label: '单位圆',
                kind: 'normal',
                stdin: 'circle 1\n',
                expectedStdout: '3.14\n',
              },
              {
                label: '矩形',
                kind: 'normal',
                stdin: 'rect 3 4\n',
                expectedStdout: '12.00\n',
              },
              {
                label: '半径为 0',
                kind: 'edge',
                stdin: 'circle 0\n',
                expectedStdout: '0.00\n',
              },
              {
                label: '小数边长的矩形',
                kind: 'tricky',
                stdin: 'rect 2 2.5\n',
                expectedStdout: '5.00\n',
              },
            ],
            answer: `import java.util.Locale;
import java.util.Scanner;

public class Main {
    interface Shape {
        double area();
    }

    static class Circle implements Shape {
        private final double radius;

        Circle(double radius) {
            this.radius = radius;
        }

        public double area() {
            return Math.PI * radius * radius;
        }
    }

    static class Rectangle implements Shape {
        private final double width;
        private final double height;

        Rectangle(double width, double height) {
            this.width = width;
            this.height = height;
        }

        public double area() {
            return width * height;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String type = scanner.next();
        Shape shape = type.equals("circle")
                ? new Circle(scanner.nextDouble())
                : new Rectangle(scanner.nextDouble(), scanner.nextDouble());
        System.out.println(String.format(Locale.ROOT, "%.2f", shape.area()));
    }
}`,
            answerWhy:
              'main 方法只认 Shape 这份接口合同调用 shape.area()，与底下是圆还是矩形彻底解耦。格式化传入 Locale.ROOT 确保任何语言环境下小数点都是英文句点 "."。',
          },
        },
        {
          id: 'c4l5-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '抽象类是“是什么家族模板”（共享可变字段、构造器与骨架，单继承）；接口是“具备什么能力合同”（跨类型解耦，一个类可同时签多份合同）。',
              },
              {
                kind: 'general',
                text: '接口里的抽象方法默认是 `public abstract`（实现类重写必须写 `public`），字段默认是 `public static final` 静态常量。',
              },
              {
                kind: 'general',
                text: 'JDK 1.8 为接口引入了 `default` 默认方法（为了给 `List`/`Collection` 平滑加上 `.stream()` 等新能力而不弄崩存量实现类）与 `static` 静态方法。',
              },
              {
                kind: 'scenario',
                text: 'Payment 合同让支付宝与微信支付无缝接入同一收银台；Greeter 演示了 default 默认实现与接口 static 工具方法的配合。',
              },
            ],
          },
        },
        {
          id: 'c4l5-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'class Alipay implements Payment {\n    void pay(int cents) { ... }  // 漏写了 public\n}',
                why: '接口方法默认就是 `public`，实现类不写修饰符会退化成包级可见，触犯“访问权限不可收窄”红线，直接编译报错。',
                right: '实现接口方法时永远显式写上 `public void pay(int cents)`。',
              },
              {
                wrong: '在接口里写 `int count = 0;`，指望每个实现类对象各有一份并随时 `count++`。',
                why: '接口里所有字段默认都是 `public static final` 全局常量，既不属于单个实例，也绝不允许重新赋值。',
                right: '把需要变化的实例状态字段放到具体实现类或抽象基类里。',
              },
              {
                wrong: '同时实现的两个接口 A 和 B 都有 `default void run()`，实现类却不管不问。',
                why: '两份合同的默认条款打架了，编译器不敢替你二选一，会直接报错。',
                right: '在实现类里显式重写 `public void run()`，内部可写 `A.super.run();` 或自定义逻辑拍板。',
              },
            ],
          },
        },
      ],
    },
  ],
}

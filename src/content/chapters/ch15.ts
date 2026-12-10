import type { Chapter } from '../../types/content'

export const chapter15: Chapter = {
  id: 'chapter-15',
  number: 15,
  title: '框架底座：反射、动态代理与 Maven 工程',
  subtitle: '为什么学 Spring 常觉得像“黑魔法”？先把反射、注解、动态代理和 Maven 这几层窗户纸捅破，后面看框架源码就像看白话文。',
  lessons: [
    {
      id: 'c15l1',
      chapter: 15,
      title: '反射与运行时注解：框架怎么“看穿”你的类',
      summary: '框架打包成 jar 时根本不知道你未来会写什么类；它靠反射在运行期动态造对象、塞属性，靠 RUNTIME 注解识别你的意图。',
      steps: [
        {
          id: 'c15l1-s1',
          type: 'goal',
          content: {
            text: '你能解释为什么框架不能直接写 `new`，掌握用 `Class<?>` 反射创建对象与读写私有字段，并能自定义运行时注解实现迷你属性自动注入。',
            checklist: [
              '分清获取 `Class<?>` 的三种方式及适用时机',
              '知道操作 `private` 成员前必须调用 `setAccessible(true)`',
              '记住框架注解必须声明 `@Retention(RetentionPolicy.RUNTIME)`',
            ],
          },
        },
        {
          id: 'c15l1-s2',
          type: 'concept',
          content: {
            title: '捅破第一层窗户纸：为什么框架没法写 new？',
            paragraphs: [
              '平时写业务代码，我们都是“正向调用”：明知道有个 `OrderService`，直接动手 `new OrderService()`。但仔细想一想：Spring 框架早在几年前就已经编译打包成 `.jar` 了，框架作者怎么可能未卜先知你今天会写一个叫 `OrderService` 还是 `PayService` 的类？',
              '秘密就在 JVM 的类加载机制里。任何一个类被加载进内存时，JVM 都会为它生成唯一一张“类说明书”对象——`java.lang.Class<?>`。这张说明书里完整记录了这个类的类名、包名、所有构造器（`Constructor`）、所有字段（`Field`）、所有方法（`Method`）以及贴在上面的注解。',
              '**反射（Reflection）**就是反着来：哪怕编译期连你的类名都没见过，只要运行期给我一个类名字符串或类对象，我就能顺着 `Class<?>` 说明书动态调构造器造出实例，甚至往 `private` 字段里塞值！这就是 Spring IoC 容器帮你造对象、做依赖注入、Jackson 把 JSON 转成任意 Java 对象的底层底座。',
            ],
            table: {
              headers: ['获取 Class<?> 的方式', '代码示例', '典型使用场景'],
              rows: [
                ['`类名.class`', '`OrderService.class`', '编译期已知具体类型，最安全高效（如 `ctx.getBean(OrderService.class)`）'],
                ['`对象.getClass()`', '`obj.getClass()`', '手里只有对象引用，想看它运行时的真实身份（常用来识别代理替身）'],
                ['`Class.forName("全类名")`', '`Class.forName("com.acme.OrderService")`', '手里只有配置文件里的类名字符串，由框架在运行期动态加载'],
              ],
            },
            note: '在 JDK 1.8 中，推荐统一用 `clazz.getDeclaredConstructor().newInstance()` 通过无参构造器造对象，比老旧的 `clazz.newInstance()` 异常处理更规范。',
          },
        },
        {
          id: 'c15l1-s3',
          type: 'concept',
          content: {
            title: '运行时注解：贴在代码上的“机器可读便利贴”',
            paragraphs: [
              '光有反射还差一步：你的类里有 5 个字段、8 个方法，框架怎么知道哪个字段要注入配置值，哪个方法要在启动后自动执行？答案是贴**注解（Annotation）**。',
              '请牢记一句话：**注解本身只是一张不干活的便利贴，真正干活的是用反射去撕便利贴的框架代码**。没有对应的反射处理器，贴再多注解也只是空气。',
              '用 `@interface` 自定义注解时，最关键的是用 `@Retention` 指定这张便利贴能活到什么时候。**如果不写 `@Retention`，默认只活到 `.class` 文件（`CLASS`），JVM 一加载进内存就把它丢掉了**——此时运行期反射去读只会拿到 `null`！所以凡是给框架在运行期读取的注解，必须显式加上 `@Retention(RetentionPolicy.RUNTIME)`。',
            ],
            table: {
              headers: ['保留策略 RetentionPolicy', '存活阶段', '运行期反射能否读到', '典型代表'],
              rows: [
                ['`SOURCE`', '仅源码阶段，编译完即丢弃', '不能', '`@Override`、`@SuppressWarnings`'],
                ['`CLASS`（默认值）', '写入 `.class` 字节码，类加载进 JVM 时丢弃', '不能（最容易踩的坑！）', '部分字节码增强标记'],
                ['`RUNTIME`', '一直保留在 JVM 内存中', '能（`getAnnotation` 可读）', '`@Autowired`、`@Service`、`@RestController`'],
              ],
            },
            note: '配合 `@Target` 可以限制便利贴能贴在哪里：`ElementType.TYPE`（类/接口）、`FIELD`（字段）、`METHOD`（方法）、`PARAMETER`（参数）。',
          },
        },
        {
          id: 'c15l1-s4',
          type: 'example',
          content: {
            intro: '先看反射如何只凭 `Class<?>` 造对象并改写私有字段，再亲手用 15 行代码复刻一个迷你版 `@InjectValue` 注解注入器。',
            scenarios: [
              {
                name: '场景 1：反射动态造对象并突破 private 字段',
                code: `import java.lang.reflect.Field;
import java.lang.reflect.Method;

class SmsClient {
    private String endpoint = "127.0.0.1";

    public String send(String phone) {
        return "send to " + phone + " via " + endpoint;
    }
}

public class ReflectBasicDemo {
    public static void main(String[] args) throws Exception {
        Class<?> clazz = Class.forName("SmsClient");
        Object instance = clazz.getDeclaredConstructor().newInstance();

        Field field = clazz.getDeclaredField("endpoint");
        field.setAccessible(true);
        field.set(instance, "sms.prod.internal");

        Method method = clazz.getDeclaredMethod("send", String.class);
        Object reply = method.invoke(instance, "1380000");
        System.out.println(reply);
    }
}`,
                output: 'send to 1380000 via sms.prod.internal',
                lineNotes: {
                  5: '`endpoint` 是 `private` 字段，外部普通代码既看不见也没法直接改。',
                  14: '只凭类名字符串拿到 `SmsClient` 的 `Class<?>` 说明书。',
                  15: '找到无参构造器并动态创建实例，全程没有出现 `new SmsClient()`。',
                  17: '`getDeclaredField` 能拿到本类声明的任意字段（包括 `private`）；注意 `getField` 只能拿 `public` 字段。',
                  18: '`setAccessible(true)` 是破门钥匙：关闭访问权限检查，否则下一行修改私有字段会抛 `IllegalAccessException`。',
                  19: '把 `"sms.prod.internal"` 塞进 `instance` 对象的 `endpoint` 字段里。',
                  21: '按方法名 `"send"` 和参数类型列表 `String.class` 精确查找方法。',
                  22: '反射调用 `instance.send("1380000")` 并接住返回值。',
                },
                takeaway: '框架之所以能操作你的私有 `@Autowired` 字段，并不是绕过了 JVM，而是用 `getDeclaredField` 搭配 `setAccessible(true)` 拿到了合法反射通道。',
              },
              {
                name: '场景 2：自定义 @InjectValue 注解 + 迷你注入引擎',
                code: `import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Field;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.FIELD)
@interface InjectValue {
    String value();
}

class AppConfigCard {
    @InjectValue("OrderCenter")
    private String appName;

    @InjectValue("8088")
    private int port;

    private String env = "default";

    public String summary() {
        return appName + ":" + port + " [" + env + "]";
    }
}

public class MiniSpringValueDemo {
    static void injectAll(Object bean) throws Exception {
        for (Field field : bean.getClass().getDeclaredFields()) {
            InjectValue ann = field.getAnnotation(InjectValue.class);
            if (ann == null) {
                continue;
            }
            field.setAccessible(true);
            if (field.getType() == int.class) {
                field.setInt(bean, Integer.parseInt(ann.value()));
            } else {
                field.set(bean, ann.value());
            }
        }
    }

    public static void main(String[] args) throws Exception {
        AppConfigCard card = new AppConfigCard();
        injectAll(card);
        System.out.println(card.summary());
    }
}`,
                output: 'OrderCenter:8088 [default]',
                lineNotes: {
                  7: '必须声明 `RUNTIME`，否则第 30 行 `getAnnotation` 永远返回 `null`。',
                  8: '限定 `@InjectValue` 只能贴在字段上，贴错位置编译期直接报错。',
                  10: '注解属性写成无参方法形式；名字叫 `value` 时，使用时可省略 `value =` 直接写 `@InjectValue("OrderCenter")`。',
                  20: '`env` 没有贴注解，注入引擎应当跳过它，保留原值 `"default"`。',
                  29: '扫描对象所属类的全部字段。',
                  30: '检查字段上有没有贴 `@InjectValue` 便利贴。',
                  35: '根据目标字段是 `int` 还是 `String` 做类型转换后塞进去——Spring 的 `@Value` 底层也是这套思路！',
                },
                takeaway: '看清这 15 行 `injectAll`，Spring 的 `@Value` 和 `@Autowired` 就不再神秘了：本质就是“扫字段 → 读 RUNTIME 注解 → 反射塞值”。',
              },
            ],
          },
        },
        {
          id: 'c15l1-s5',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '小王自定义了一个注解 `@interface MyTag { String value(); }` 但没写 `@Retention`，运行期调用 `field.getAnnotation(MyTag.class)` 会发生什么？',
            options: [
              '正常读到 MyTag 注解实例',
              '返回 null，因为默认保留策略是 CLASS，加载进 JVM 时注解已被丢弃',
              '编译直接报错，Java 强制所有注解必须写 @Retention',
              '运行时抛出 IllegalAccessException',
            ],
            answerIndex: 1,
            explanation: '不写 `@Retention` 时默认是 `RetentionPolicy.CLASS`，字节码里有但 JVM 运行期不保留，反射 `getAnnotation` 只会返回 `null`。给框架运行期读取的注解必须显式标 `@Retention(RetentionPolicy.RUNTIME)`。',
          },
        },
        {
          id: 'c15l1-s6',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '通过反射拿到类的 `private` 字段对象 `field` 后，在调用 `field.set(obj, val)` 之前，必须先调用哪个方法关闭访问权限检查？',
            before: 'field.',
            after: '(true);',
            answers: ['setAccessible'],
            placeholder: '填写方法名',
            explanation: '读写 `private` 字段或调用 `private` 构造器/方法前，必须先执行 `field.setAccessible(true)`，否则会抛出 `IllegalAccessException`。',
          },
        },
        {
          id: 'c15l1-s7',
          type: 'coding',
          content: {
            exerciseId: 'c15l1-mini-inject',
            task: '补全迷你配置注入器 `inject(Object target, Map<String, String> env)`：扫描 `target` 的所有声明字段，凡是贴了 `@BindEnv` 注解的字段，优先从 `env` 中按 `ann.key()` 取值注入；若 `env` 中不存在该键，则注入 `ann.defaultValue()`。需同时支持 `String` 和 `int` 类型字段，未贴注解的字段保持原值不变。',
            io: `输入：第一行整数 n，随后 n 行形如 key=value 的环境配置
输出：注入完成后的 DbConfig. format() 字符串
样例：输入 2 行 host=db.prod 与 port=5432 → 输出 db.prod:5432 (v1)
约束：使用反射 getDeclaredFields / getAnnotation / setAccessible(true)。`,
            skeleton: `import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Field;
import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.FIELD)
@interface BindEnv {
    String key();
    String defaultValue();
}

class DbConfig {
    @BindEnv(key = "host", defaultValue = "127.0.0.1")
    private String host;

    @BindEnv(key = "port", defaultValue = "3306")
    private int port;

    private String version = "v1";

    public String format() {
        return host + ":" + port + " (" + version + ")";
    }
}

public class Main {
    static void inject(Object target, Map<String, String> env) throws Exception {
        // TODO: 遍历 target 所属类的所有声明字段，读取 @BindEnv 注解并注入对应值（注意区分 int.class 与 String）
    }

    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        int n = Integer.parseInt(scanner.nextLine().trim());
        Map<String, String> env = new HashMap<String, String>();
        for (int i = 0; i < n; i++) {
            String line = scanner.nextLine();
            int eq = line.indexOf('=');
            if (eq > 0) {
                env.put(line.substring(0, eq).trim(), line.substring(eq + 1).trim());
            }
        }
        DbConfig cfg = new DbConfig();
        inject(cfg, env);
        System.out.println(cfg.format());
    }
}`,
            hints: [
              '概念回顾：用 `target.getClass().getDeclaredFields()` 才能拿到 `private` 字段；没有贴 `@BindEnv` 的字段 `field.getAnnotation(BindEnv.class)` 为 `null`，直接跳过。',
              '解题方向：对贴了注解的字段先 `field.setAccessible(true)`，再用 `env.containsKey(ann.key()) ? env.get(ann.key()) : ann.defaultValue()` 算出字符串值。',
              '关键 API：若 `field.getType() == int.class`，用 `field.setInt(target, Integer.parseInt(val))`（或 `field.set` 传 `Integer`）；否则 `field.set(target, val)`。',
            ],
            tests: [
              {
                label: '环境配置覆盖默认值',
                kind: 'normal',
                stdin: '2\nhost=db.prod\nport=5432\n',
                expectedStdout: 'db.prod:5432 (v1)\n',
              },
              {
                label: '空环境全部走注解默认值',
                kind: 'edge',
                stdin: '0\n',
                expectedStdout: '127.0.0.1:3306 (v1)\n',
              },
              {
                label: '未贴注解的同名字段不得被篡改',
                kind: 'tricky',
                stdin: '2\nport=6379\nversion=v999\n',
                expectedStdout: '127.0.0.1:6379 (v1)\n',
              },
            ],
            answer: `import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Field;
import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.FIELD)
@interface BindEnv {
    String key();
    String defaultValue();
}

class DbConfig {
    @BindEnv(key = "host", defaultValue = "127.0.0.1")
    private String host;

    @BindEnv(key = "port", defaultValue = "3306")
    private int port;

    private String version = "v1";

    public String format() {
        return host + ":" + port + " (" + version + ")";
    }
}

public class Main {
    static void inject(Object target, Map<String, String> env) throws Exception {
        for (Field field : target.getClass().getDeclaredFields()) {
            BindEnv ann = field.getAnnotation(BindEnv.class);
            if (ann == null) {
                continue;
            }
            field.setAccessible(true);
            String raw = env.containsKey(ann.key()) ? env.get(ann.key()) : ann.defaultValue();
            if (field.getType() == int.class) {
                field.setInt(target, Integer.parseInt(raw));
            } else {
                field.set(target, raw);
            }
        }
    }

    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        int n = Integer.parseInt(scanner.nextLine().trim());
        Map<String, String> env = new HashMap<String, String>();
        for (int i = 0; i < n; i++) {
            String line = scanner.nextLine();
            int eq = line.indexOf('=');
            if (eq > 0) {
                env.put(line.substring(0, eq).trim(), line.substring(eq + 1).trim());
            }
        }
        DbConfig cfg = new DbConfig();
        inject(cfg, env);
        System.out.println(cfg.format());
    }
}`,
            answerWhy:
              '`getDeclaredFields()` 获取类自身声明的所有字段，`getAnnotation(BindEnv.class)` 精准过滤出带运行时注解的字段（因此 `version` 不会被 `env` 中的同名键污染），再配合 `setAccessible(true)` 和按字段类型转换完成注入。',
          },
        },
        {
          id: 'c15l1-s8',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '反射让框架能在运行期顺着 `Class<?>` 动态造对象、调方法、塞字段，彻底摆脱了编译期写死 `new 具体类()` 的束缚。',
              },
              {
                kind: 'general',
                text: '注解本身不带任何执行逻辑，它只是给反射代码看的标签；凡是要在运行期被框架读取的注解，必须标上 `@Retention(RetentionPolicy.RUNTIME)`。',
              },
              {
                kind: 'general',
                text: '查找本类私有成员要用 `getDeclaredField` / `getDeclaredMethod`（带 `Declared`），并在访问前调用 `setAccessible(true)`。',
              },
              {
                kind: 'scenario',
                text: '刚才手写的 15 行 `@BindEnv` 注入器，放大到工程级就是 Spring `@Value` 和 `@Autowired` 装配属性的核心套路。',
              },
            ],
          },
        },
        {
          id: 'c15l1-s9',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'Class.getField("endpoint") 去拿 private 字段',
                why: '`getField` 和 `getMethod` 只能查找 `public` 成员（含父类继承的 `public` 成员），拿私有字段会直接抛 `NoSuchFieldException`。',
                right: 'clazz.getDeclaredField("endpoint") 配合 field.setAccessible(true)',
              },
              {
                wrong: '@interface MyInject { String value(); } // 忘了写 @Retention',
                why: '默认保留策略是 `RetentionPolicy.CLASS`，JVM 加载类时直接丢弃注解，运行期 `getAnnotation` 永远拿到 `null`，排查起来极易抓狂。',
                right: '@Retention(RetentionPolicy.RUNTIME)\n@interface MyInject { String value(); }',
              },
              {
                wrong: '在每秒百万次的高频热点循环里反复执行 Class.forName 和 getDeclaredMethod',
                why: '反射查找元数据和安全检查比直接方法调用慢得多；框架通常只在**启动阶段**做反射扫描并把 `Method` / `Field` 缓存起来。',
                right: '将 Class / Method / Field 缓存复用，日常普通业务代码优先直接正常调用，不要滥用反射炫技。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c15l2',
      chapter: 15,
      title: '动态代理：不改原方法一行代码，怎么在前后“包一层”',
      summary: '用“明星 + 经纪人”理解代理模式：运行期动态织入代理替身，正是 Spring AOP 切面与 @Transactional 声明式事务的魔法真身。',
      steps: [
        {
          id: 'c15l2-s1',
          type: 'goal',
          content: {
            text: '你能用“原始对象 + 代理替身”讲清动态代理的工作流程，会用 JDK `Proxy.newProxyInstance` 编写拦截逻辑，并清楚 JDK 接口代理与 CGLIB 子类代理的差异与限制。',
            checklist: [
              '会用 `Proxy.newProxyInstance` 与 `InvocationHandler` 在方法前后加逻辑',
              '记住 `InvocationHandler` 里必须 `method.invoke(target, args)` 而不能传 `proxy`',
              '能说清为什么 CGLIB 代理没法拦截 `final` 类和 `final` / `private` 方法',
            ],
          },
        },
        {
          id: 'c15l2-s2',
          type: 'concept',
          content: {
            title: '捅破第二层窗户纸：真明星与门外的经纪人',
            paragraphs: [
              '设想项目里有 100 个业务方法，技术负责人要求：每个方法执行前验权限、计时，正常跑完提交数据库事务并打印耗时，抛异常时自动回滚事务。如果去这 100 个方法头尾复制粘贴 `try-catch` 和计时代码，业务代码瞬间烂成一锅粥！',
              '怎么做到**一行原业务代码都不改**，却在它外面“包一层”？想想现实里的**明星（原始目标对象 Target）**和**经纪人（代理对象 Proxy）**：明星只管在屋里专心唱歌（写纯粹业务代码）；经纪人站在门外对外接活，和明星拥有完全相同的业务名片（实现同一个接口，或是明星的子类）。',
              '外界调用方拿到的其实是**经纪人（Proxy）**的电话！当你调用 `service.pay()` 时：先由经纪人接单做前置检查、开事务 → 经纪人转身进屋喊真明星干活 `method.invoke(target, args)` → 真明星干完活后，经纪人再做后置日志、提交事务并把结果交还给你。',
            ],
            note: '如果真明星要写 100 个，难道经纪人也要手写 100 个类吗？不用！**动态代理**就是让 JVM 在运行期内存里自动帮你把“经纪人类”的字节码捏造出来。',
          },
        },
        {
          id: 'c15l2-s3',
          type: 'concept',
          content: {
            title: '两大门派：JDK 原生接口代理 vs CGLIB 子类代理',
            paragraphs: [
              'Java 生态里有两套主流动态代理方案，Spring AOP 和 `@Transactional` 底层同时集成了这两套武器：',
              '第一套是 JDK 自带的 `java.lang.reflect.Proxy`：它在运行期动态生成一个形如 `com.sun.proxy.$Proxy0` 的新类，**去 `implements` 目标类实现的接口**，把所有接口方法都转发给你的 `InvocationHandler`。正因如此，**JDK 动态代理强制要求目标类必须有接口**，且返回值只能强转成接口类型，不能强转成原实现类！',
              '第二套是 Spring 内置的 **CGLIB** 字节码库：万一你的 `OrderService` 根本没写接口怎么办？CGLIB 直接在运行期动态生成一个形如 `OrderService$$EnhancerBySpringCGLIB` 的**子类**，`extends OrderService` 并重写里面的公开方法！因为靠的是“继承 + 方法重写”，Java 语法铁律立刻生效：**`final` 类不能被继承，`final`、`private`、`static` 方法不能被子类重写，所以它们统统无法被 CGLIB 代理拦截！**',
            ],
            table: {
              headers: ['对比维度', 'JDK 原生动态代理', 'CGLIB 动态代理（Spring Boot 2.x 默认）'],
              rows: [
                ['生成替身的方式', '动态实现与目标相同的**接口**（兄弟关系）', '动态继承目标类生成**子类**（父子关系）'],
                ['是否要求有接口', '必须有接口，无接口无法使用', '不需要接口，普通类直接代理'],
                ['代理对象的类名特征', '`$Proxy0`、`$Proxy1` ...', '`类名$$EnhancerBySpringCGLIB$$...`'],
                ['致命禁区', '不能把代理对象强转成原实现类（报 `ClassCastException`）', '目标类不能是 `final`，方法不能是 `final` / `private` / `static`'],
              ],
            },
            note: 'Spring Boot 2.x 默认将 `spring.aop.proxy-target-class` 设为 `true`（默认走 CGLIB），这样不管你写没写接口都能统一代理；这也意味着写 Spring Bean 时千万别手痒给类或事务方法加 `final`！',
          },
        },
        {
          id: 'c15l2-s4',
          type: 'example',
          content: {
            intro: '场景 1 用 JDK 动态代理给业务接口无侵入加上调用审计；场景 2 演示代理如何在不碰原代码的情况下做参数风控拦截与结果增强。',
            scenarios: [
              {
                name: '场景 1：JDK 动态代理无侵入包裹业务方法',
                code: `import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.Arrays;

interface OrderApi {
    String placeOrder(String sku, int count);
}

class OrderApiImpl implements OrderApi {
    @Override
    public String placeOrder(String sku, int count) {
        return "ORDER#" + sku + "x" + count;
    }
}

public class JdkProxyDemo {
    public static void main(String[] args) {
        final OrderApi target = new OrderApiImpl();

        OrderApi proxy = (OrderApi) Proxy.newProxyInstance(
                OrderApi.class.getClassLoader(),
                new Class<?>[]{OrderApi.class},
                new InvocationHandler() {
                    @Override
                    public Object invoke(Object proxyObj, Method method, Object[] methodArgs) throws Throwable {
                        System.out.println("[log] enter " + method.getName() + " args=" + Arrays.toString(methodArgs));
                        Object result = method.invoke(target, methodArgs);
                        System.out.println("[log] exit " + method.getName() + " ret=" + result);
                        return result;
                    }
                }
        );

        String orderNo = proxy.placeOrder("BOOK", 2);
        System.out.println("caller got: " + orderNo);
        System.out.println("isProxyClass: " + Proxy.isProxyClass(proxy.getClass()));
    }
}`,
                output: `[log] enter placeOrder args=[BOOK, 2]
[log] exit placeOrder ret=ORDER#BOOKx2
caller got: ORDER#BOOKx2
isProxyClass: true`,
                lineNotes: {
                  12: '真明星 `OrderApiImpl` 里只有一行纯粹业务代码，没有任何日志污染。',
                  19: '先造出屋里的真对象 `target`。',
                  21: '`Proxy.newProxyInstance` 三要素：① 类加载器、② 经纪人要实现的接口数组、③ 拦截处理器 `InvocationHandler`。',
                  24: '`InvocationHandler` 是单方法函数式接口，在 JDK 1.8 下也可以直接写成 Lambda：`(proxyObj, method, methodArgs) -> { ... }`。',
                  28: '核心放行动作：把调用转交给真对象 `target`（千万别把第一个参数 `proxyObj` 传进去，否则会无限递归调自己！）。',
                  35: '调用方调 `proxy.placeOrder(...)` 时，自动先走 `invoke` 里的前后日志逻辑。',
                  37: '`Proxy.isProxyClass` 验证调用方手里拿的确实是运行期动态生成的代理类。',
                },
                takeaway: '原实现类 `OrderApiImpl` 一行未改，外部只要通过代理对象调用任何接口方法，都会自动经过 `InvocationHandler` 的统一关卡。',
              },
              {
                name: '场景 2：用 Lambda 写代理门卫（参数拦截 + 返回值脱敏）',
                code: `import java.lang.reflect.Proxy;

interface PaymentGateway {
    String pay(int cents);
}

class RealPaymentGateway implements PaymentGateway {
    @Override
    public String pay(int cents) {
        return "PAID:" + cents;
    }
}

public class ProxyGuardDemo {
    static PaymentGateway wrapWithRiskControl(final PaymentGateway target, final int limitCents) {
        return (PaymentGateway) Proxy.newProxyInstance(
                PaymentGateway.class.getClassLoader(),
                new Class<?>[]{PaymentGateway.class},
                (proxy, method, methodArgs) -> {
                    int cents = (Integer) methodArgs[0];
                    if (cents <= 0 || cents > limitCents) {
                        return "REJECTED:" + cents;
                    }
                    Object raw = method.invoke(target, methodArgs);
                    return "[SAFE]" + raw;
                }
        );
    }

    public static void main(String[] args) {
        PaymentGateway gateway = wrapWithRiskControl(new RealPaymentGateway(), 5000);
        System.out.println(gateway.pay(1200));
        System.out.println(gateway.pay(9999));
    }
}`,
                output: `[SAFE]PAID:1200
REJECTED:9999`,
                lineNotes: {
                  19: '`InvocationHandler` 是函数式接口，用 JDK 1.8 Lambda 写起来非常紧凑。',
                  21: '前置风控检查：金额不合法或超限时直接拦截返回，屋里的 `RealPaymentGateway` 根本不会被执行！',
                  24: '风控通过才放行调用 `target`。',
                  25: '拿到原返回值后还能二次包装加工再返回给调用方。',
                },
                takeaway: '代理不仅能在前后“旁观打日志”，还能直接决定**放不放行**、改不改入参与返回值——权限框架拦未登录请求、缓存框架命中缓存直接返回，全靠这一招。',
              },
            ],
          },
        },
        {
          id: 'c15l2-s5',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在 Spring Boot 2.7 中，使用 CGLIB 为一个没有实现接口的 `PayService` 生成动态代理时，下列哪种方法**无法**被代理增强？',
            options: [
              'public void createPay(long orderId)',
              'public String queryStatus(String tradeNo)',
              'public final void settleAccount()',
              'protected void auditLog()',
            ],
            answerIndex: 2,
            explanation: 'CGLIB 通过在运行期动态生成 `PayService` 的**子类**并重写方法来实现代理拦截。Java 语法规定 `final` 方法禁止子类重写，因此 `public final void settleAccount()` 无法被代理拦截（`private` 和 `static` 方法同理）。',
          },
        },
        {
          id: 'c15l2-s6',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在 `InvocationHandler` 的 `invoke(Object proxy, Method method, Object[] args)` 方法中，为了执行原业务逻辑，应当写 `method.invoke(proxy, args)`。',
            answer: false,
            explanation: '`proxy` 参数是门外的代理替身本身！如果写 `method.invoke(proxy, args)`，就等于让经纪人又给自己打电话，瞬间无限递归直到爆出 `StackOverflowError`。必须传入被包裹的真实目标对象 `method.invoke(target, args)`。',
          },
        },
        {
          id: 'c15l2-s7',
          type: 'coding',
          content: {
            exerciseId: 'c15l2-jdk-proxy',
            task: '补全 `createProxy(final Calculator target)`：使用 `Proxy.newProxyInstance` 生成 `Calculator` 代理。每次调用先打印 `[before] <方法名>(<a>, <b>)`；若方法名为 `"divide"` 且除数 `b == 0`，不调用原对象，打印 `[blocked] div by zero` 并返回 `0`；否则放行调用 `target`，打印 `[after] <方法名> -> <返回值>` 并返回该结果。',
            io: `输入：一行，包含方法名（add 或 divide）以及两个整数 a、b
输出：代理拦截日志与最终 result=<返回值>
样例：输入 "add 12 8" →
[before] add(12, 8)
[after] add -> 20
result=20`,
            skeleton: `import java.lang.reflect.Proxy;
import java.util.Scanner;

interface Calculator {
    int add(int a, int b);
    int divide(int a, int b);
}

class BasicCalculator implements Calculator {
    @Override
    public int add(int a, int b) {
        return a + b;
    }

    @Override
    public int divide(int a, int b) {
        return a / b;
    }
}

public class Main {
    static Calculator createProxy(final Calculator target) {
        // TODO: 用 Proxy.newProxyInstance 为 target 生成动态代理，完成前置日志、除零拦截与后置日志
        return target;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String op = scanner.next();
        int a = scanner.nextInt();
        int b = scanner.nextInt();

        Calculator calc = createProxy(new BasicCalculator());
        int res = "divide".equals(op) ? calc.divide(a, b) : calc.add(a, b);
        System.out.println("result=" + res);
    }
}`,
            hints: [
              '概念回顾：`Proxy.newProxyInstance(Calculator.class.getClassLoader(), new Class<?>[]{Calculator.class}, (proxy, method, methodArgs) -> { ... })`，返回值强转为 `(Calculator)`。',
              '解题方向：`method.getName()` 拿方法名，`(Integer) methodArgs[0]` 与 `(Integer) methodArgs[1]` 拿 `a` 和 `b`。先打印 `[before] ...`，再判断 `"divide".equals(name) && b == 0`。',
              '关键 API：正常放行时 `Object ret = method.invoke(target, methodArgs);`，打印 `[after] ` + name + ` -> ` + ret 后 `return ret;`。',
            ],
            tests: [
              {
                label: '正常加法拦截与放行',
                kind: 'normal',
                stdin: 'add 12 8\n',
                expectedStdout: '[before] add(12, 8)\n[after] add -> 20\nresult=20\n',
              },
              {
                label: '除零被代理短路拦截',
                kind: 'edge',
                stdin: 'divide 15 0\n',
                expectedStdout: '[before] divide(15, 0)\n[blocked] div by zero\nresult=0\n',
              },
              {
                label: '负数正常除法放行',
                kind: 'tricky',
                stdin: 'divide -20 4\n',
                expectedStdout: '[before] divide(-20, 4)\n[after] divide -> -5\nresult=-5\n',
              },
            ],
            answer: `import java.lang.reflect.Proxy;
import java.util.Scanner;

interface Calculator {
    int add(int a, int b);
    int divide(int a, int b);
}

class BasicCalculator implements Calculator {
    @Override
    public int add(int a, int b) {
        return a + b;
    }

    @Override
    public int divide(int a, int b) {
        return a / b;
    }
}

public class Main {
    static Calculator createProxy(final Calculator target) {
        return (Calculator) Proxy.newProxyInstance(
                Calculator.class.getClassLoader(),
                new Class<?>[]{Calculator.class},
                (proxy, method, methodArgs) -> {
                    String name = method.getName();
                    int a = (Integer) methodArgs[0];
                    int b = (Integer) methodArgs[1];
                    System.out.println("[before] " + name + "(" + a + ", " + b + ")");
                    if ("divide".equals(name) && b == 0) {
                        System.out.println("[blocked] div by zero");
                        return 0;
                    }
                    Object ret = method.invoke(target, methodArgs);
                    System.out.println("[after] " + name + " -> " + ret);
                    return ret;
                }
        );
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String op = scanner.next();
        int a = scanner.nextInt();
        int b = scanner.nextInt();

        Calculator calc = createProxy(new BasicCalculator());
        int res = "divide".equals(op) ? calc.divide(a, b) : calc.add(a, b);
        System.out.println("result=" + res);
    }
}`,
            answerWhy:
              '`BasicCalculator.divide` 里根本没有写 `if (b == 0)`，但动态代理在 `method.invoke(target, methodArgs)` 之前截获了危险参数并短路返回 `0`，直观展示了代理层对目标对象的保护与增强能力。',
          },
        },
        {
          id: 'c15l2-s8',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '动态代理的核心思想是“偷梁换柱”：给外部调用方发一个门外的代理替身，所有调用先过替身的前后拦截逻辑，再转发给屋里的真实对象。',
              },
              {
                kind: 'general',
                text: 'JDK 动态代理基于**实现接口**（目标必须有接口，只能按接口类型接收）；CGLIB 动态代理基于**继承生成子类**（无需接口，但无法代理 `final` 类和 `final` / `private` 方法）。',
              },
              {
                kind: 'general',
                text: '只有**穿过代理替身外壳**的调用才会被拦截；一旦进了目标对象内部直接用 `this.xxx()` 调自己，就绕过了门外的经纪人——记住这一点，下一章学 Spring AOP 和第 18 章学事务避坑时你会豁然开朗！',
              },
              {
                kind: 'scenario',
                text: '计算器代理在不改 `BasicCalculator` 源码的前提下完成了出入参日志和除零熔断，正是 Spring AOP 环绕通知的微缩原版。',
              },
            ],
          },
        },
        {
          id: 'c15l2-s9',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'OrderApiImpl proxy = (OrderApiImpl) Proxy.newProxyInstance(...);',
                why: 'JDK 动态代理生成的 `$Proxy0` 继承自 `java.lang.reflect.Proxy` 并实现了 `OrderApi` 接口，它和 `OrderApiImpl` 是平级兄弟不是父子，强转成实现类必抛 `ClassCastException`！',
                right: 'OrderApi proxy = (OrderApi) Proxy.newProxyInstance(...); // 永远用接口类型接收',
              },
              {
                wrong: 'Object ret = method.invoke(proxy, methodArgs); // 在 InvocationHandler 里把 proxy 传了进去',
                why: '对代理对象 `proxy` 调方法会再次触发 `InvocationHandler.invoke`，形成死循环直至 `StackOverflowError`。',
                right: 'Object ret = method.invoke(target, methodArgs); // 传入被包装的原始对象 target',
              },
              {
                wrong: '给需要加 Spring 切面或 @Transactional 的业务方法随手加上 private 或 final',
                why: '无论接口代理还是 CGLIB 子类重写，都无法拦截 `private` 方法，CGLIB 也无法重写 `final` 方法，会导致切面和事务静默失效且不报错！',
                right: '需要被框架代理增强的业务方法一律保持非 final 的 public 方法。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c15l3',
      chapter: 15,
      title: 'Maven 与标准工程结构：告别单文件编程',
      summary: '对标 Go 的 go.mod 与 Python 的 pyproject.toml：用 pom.xml 管理 GAV 坐标与传递依赖，遵守全国统一的 src/main 目录约定。',
      steps: [
        {
          id: 'c15l3-s1',
          type: 'goal',
          content: {
            text: '你能看懂并编写 Maven `pom.xml` 的 GAV 坐标与依赖配置，熟记标准工程目录结构，掌握传递依赖冲突的排查排除方法，并会从类路径安全读取配置资源。',
            checklist: [
              '记住 `groupId`、`artifactId`、`version` 三坐标与 `src/main/java`、`src/main/resources` 目录分工',
              '理解 Maven 依赖冲突“最短路径优先、同路径先声明优先”与 `<exclusions>` 排障',
              '知道打包后读配置文件必须走 `ClassLoader.getResourceAsStream` 而不能写死 `src/...` 文件路径',
            ],
          },
        },
        {
          id: 'c15l3-s2',
          type: 'concept',
          content: {
            title: '对标 go.mod 与 pyproject.toml：Maven 到底管哪两件事？',
            paragraphs: [
              '前面单文件练手时一切很轻松，但真实企业项目动辄几百个类，还要引 Spring Web、Jackson、数据库驱动、单元测试库——而且 A 包依赖 B 包，B 包又依赖 C 包和 D 包。要是靠手工下载 `.jar` 拼 `-cp`，不出半天就会掉进漏包和版本打架的地狱。',
              '**Maven** 就是 Java 后端最普及的工程管家（根目录放一份 `pom.xml`），它核心干两件大事：**① 统一全天下 Java 项目的目录长相**，接手任何公司的 Maven 项目一眼就知道代码和配置在哪；**② 自动下载管理依赖树与构建生命周期**（`mvn compile` 编译、`mvn test` 跑单测、`mvn clean package` 打包成 `.jar`）。',
              '在 `pom.xml` 里，全世界任何一个库都靠 **GAV 三坐标** 唯一定位：`groupId`（组织或公司反写域名，如 `org.springframework.boot`）、`artifactId`（模块名，如 `spring-boot-starter-web`）、`version`（版本号，如 `2.7.18`）。',
            ],
            table: {
              headers: ['工程要素', 'Java (Maven)', 'Go (Go Modules)', 'Python (Modern)'],
              rows: [
                ['项目清单文件', '`pom.xml`', '`go.mod`', '`pyproject.toml` / `requirements.txt`'],
                ['包唯一定位', '`groupId` + `artifactId` + `version`', '模块路径 + 版本（如 `gin@v1.9.1`）', '包名 + 版本（如 `fastapi==0.110.0`）'],
                ['正式源码目录', '`src/main/java`', '包目录（`.go` 源文件）', '包目录（`src/` 或同名包）'],
                ['配置文件目录', '`src/main/resources`（打包进类路径根）', '自定（或 `embed` 嵌入）', '包内资源数据'],
                ['测试代码目录', '`src/test/java`（打包生产时自动剥离）', '同目录 `*_test.go`', '`tests/`'],
                ['编译打包产物', '`target/*.jar`（切勿提交进 Git）', '编译出的二进制可执行文件', '`dist/*.whl`'],
              ],
            },
            note: '国内使用 Maven 强烈建议在 `~/.m2/settings.xml` 中配置阿里云 Maven 镜像源（`maven.aliyun.com`），拉取依赖速度能从几十分钟缩短到几秒。',
          },
        },
        {
          id: 'c15l3-s3',
          type: 'concept',
          content: {
            title: '依赖范围（Scope）、版本冲突仲裁与类路径读配置',
            paragraphs: [
              '在 `<dependency>` 里可以通过 `<scope>` 控制依赖在哪个阶段生效：默认的 `compile` 全程有效；`test` 只在跑 `src/test/java` 测试时有效（如 JUnit、`spring-boot-starter-test`，绝不会打进线上生产包）；`runtime` 表示编译期代码不直接 `import` 它、运行期才反射加载（最典型的就是 **MySQL / H2 数据库驱动**，业务编译只认 JDK 自带的 `java.sql.Connection` 接口！）。',
              '当项目同时引了库 B 和库 C，B 间接依赖了 `jackson:2.11.0`，C 间接依赖了 `jackson:2.13.5`，JVM 同一个类加载器只能加载其中一个版本！Maven 怎么裁决？记住两条铁律：**① 依赖路径最短者优先**；**② 路径长度相同时，`pom.xml` 里先声明者优先**。如果意外选了老版本导致运行时报 `NoSuchMethodError` 或 `ClassNotFoundException`，先敲 `mvn dependency:tree` 查清是谁带进来的，再用 `<exclusions>` 把老版本精准剪掉！',
              '还要特别注意读取 `src/main/resources/app.properties` 的姿势：一旦执行 `mvn package` 打成 `app.jar` 放到服务器上跑，磁盘上根本没有 `src/main/resources` 这个文件夹（文件已经被压进 jar 包内部根目录了）！必须用类加载器 `ClassLoader.getResourceAsStream("app.properties")` 按流读取，配合 `java.util.Properties` 解析。',
            ],
            table: {
              headers: ['常见故障 / 需求', '原因剖析', '标准工程解法'],
              rows: [
                ['运行时报 `NoSuchMethodError`', '传递依赖冲突，老版本 jar 因路径更短或声明更早把新版本顶掉了', '`mvn dependency:tree` 定位后用 `<exclusions>` 排除老包，或在 `<dependencyManagement>` 锁定新版本'],
                ['线上 `java -jar` 报 `FileNotFoundException`', '代码写了 `new File("src/main/resources/xxx")` 硬路径', '改用 `ClassLoader.getResourceAsStream("xxx")` 或 Spring 的 `ClassPathResource`'],
                ['Properties 读中文乱码', '`Properties.load(InputStream)` 按历史规范默认用 ISO-8859-1 解码', '包一层 `new InputStreamReader(in, StandardCharsets.UTF_8)` 再传给 `load`'],
              ],
            },
          },
        },
        {
          id: 'c15l3-s4',
          type: 'example',
          content: {
            intro: '场景 1 用代码直观还原 Maven“最短路径优先、同深先声明优先”的依赖版本仲裁过程；场景 2 演示标准 UTF-8 `Properties` 配置流读取与 `${...}` 占位符替换。',
            scenarios: [
              {
                name: '场景 1：还原 Maven 传递依赖冲突仲裁规则',
                code: `import java.util.Arrays;
import java.util.List;

class DepCandidate {
    final String chain;
    final String version;
    final int depth;

    DepCandidate(String chain, String version, int depth) {
        this.chain = chain;
        this.version = version;
        this.depth = depth;
    }
}

public class MavenMediationDemo {
    static DepCandidate resolveWinner(List<DepCandidate> candidates) {
        DepCandidate winner = candidates.get(0);
        for (int i = 1; i < candidates.size(); i++) {
            DepCandidate cur = candidates.get(i);
            if (cur.depth < winner.depth) {
                winner = cur;
            }
        }
        return winner;
    }

    public static void main(String[] args) {
        List<DepCandidate> beforeExclude = Arrays.asList(
                new DepCandidate("App -> LibC -> LibD -> jackson", "2.13.5", 3),
                new DepCandidate("App -> LegacySdk -> jackson", "2.9.0", 2)
        );
        DepCandidate w1 = resolveWinner(beforeExclude);
        System.out.println("排除前胜出: " + w1.version + " (来自 " + w1.chain + ")");

        List<DepCandidate> afterExclude = Arrays.asList(
                new DepCandidate("App -> LibC -> LibD -> jackson", "2.13.5", 3),
                new DepCandidate("App -> AuthSdk -> jackson", "2.12.0", 2),
                new DepCandidate("App -> PaySdk -> jackson", "2.13.5", 2)
        );
        DepCandidate w2 = resolveWinner(afterExclude);
        System.out.println("同深度胜出: " + w2.version + " (先声明的 " + w2.chain + ")");
    }
}`,
                output: `排除前胜出: 2.9.0 (来自 App -> LegacySdk -> jackson)
同深度胜出: 2.12.0 (先声明的 App -> AuthSdk -> jackson)`,
                lineNotes: {
                  21: '严格小于 `<` 才替换：完美对应“路径更短者胜出；深度相同时保留先声明的那一个”！',
                  29: '虽然 `2.13.5` 先出现，但它的传递深度是 3，而 `LegacySdk` 带进来的老版本 `2.9.0` 深度只有 2。',
                  33: '`2.9.0` 因为路径更短直接把 `2.13.5` 挤掉了——这就是实战中引了个老 SDK 突然导致新框架报 `NoSuchMethodError` 的真凶！',
                  38: '`AuthSdk` 和 `PaySdk` 深度都是 2，由于 `AuthSdk` 在 `pom.xml` 里写在前面，所以 `2.12.0` 胜出。',
                },
                takeaway: '遇到莫名其妙的 `NoSuchMethodError` 先别怀疑人生，十有八九是传递依赖里某个路径更短的老 jar 包赢了仲裁；`mvn dependency:tree` 一看便知。',
              },
              {
                name: '场景 2：用 Properties 读取 UTF-8 配置流并解析占位符',
                code: `import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Properties;

public class ClasspathPropsDemo {
    public static void main(String[] args) throws Exception {
        String rawFile = "app.title=订单中心\\n"
                + "app.host=10.0.1.9\\n"
                + "app.port=8080\\n";

        InputStream in = new ByteArrayInputStream(rawFile.getBytes(StandardCharsets.UTF_8));
        Properties props = new Properties();
        try (InputStreamReader reader = new InputStreamReader(in, StandardCharsets.UTF_8)) {
            props.load(reader);
        }

        String title = props.getProperty("app.title");
        String addr = props.getProperty("app.host") + ":" + props.getProperty("app.port");
        String timeout = props.getProperty("app.timeout", "3000");
        System.out.println(title + " -> " + addr + " (timeout=" + timeout + "ms)");
    }
}`,
                output: '订单中心 -> 10.0.1.9:8080 (timeout=3000ms)',
                lineNotes: {
                  13: '用内存字节流模拟 `ClassLoader.getResourceAsStream("application.properties")` 返回的输入流。',
                  15: '包一层 `InputStreamReader(in, StandardCharsets.UTF_8)`，彻底杜绝中文配置值变成乱码。',
                  21: '`getProperty(key, defaultValue)` 在键缺失时优雅回退到默认值 `"3000"`，不会返回 `null`。',
                },
                takeaway: '流式读取 + UTF-8 `InputStreamReader` + `getProperty` 默认值兜底，是 Java 读取 `.properties` 资源的标准安全写法。',
              },
            ],
          },
        },
        {
          id: 'c15l3-s5',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '把 Maven 项目通过 `mvn clean package` 打包成 `app.jar` 部署到生产服务器后，要读取 `src/main/resources/mail.properties`，应该怎么做？',
            options: [
              'new FileInputStream("src/main/resources/mail.properties")',
              'new FileInputStream("target/classes/mail.properties")',
              '通过 ClassLoader.getResourceAsStream("mail.properties") 从类路径读取输入流',
              '把文件放进 src/test/resources 再用 File 读取',
            ],
            answerIndex: 2,
            explanation: '打包后服务器上只有一个独立的 `app.jar` 文件，磁盘上既没有 `src/main/resources` 也没有 `target/classes` 目录。`src/main/resources` 下的文件会被打进 jar 包的类路径根目录，必须通过 `ClassLoader.getResourceAsStream("mail.properties")` 按流读取。',
          },
        },
        {
          id: 'c15l3-s6',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '在 `pom.xml` 的 `<dependency>` 中，为了把某个第三方库顺带引入的冲突旧版传递依赖剪掉，应该在外层包裹哪个复数标签？',
            before: '<',
            after: '><exclusion>...</exclusion></...>',
            answers: ['exclusions'],
            placeholder: '填写 XML 标签名',
            explanation: 'Maven 中排除传递依赖的写法是在 `<dependency>` 内写 `<exclusions><exclusion><groupId>...</groupId><artifactId>...</artifactId></exclusion></exclusions>`。',
          },
        },
        {
          id: 'c15l3-s7',
          type: 'coding',
          content: {
            exerciseId: 'c15l3-gav-props',
            task: '读入 n 行 Maven/Spring 风格配置文本并用 `Properties.load(new StringReader(...))` 解析。补全 `resolve(Properties props, String template)` 方法，把字符串中所有 `${key}` 占位符替换为 `props` 中对应的值（若该 `key` 不存在则替换为 `"MISSING"`）。最后依次输出解析后的 `gav=`（模板 `${groupId}:${artifactId}:${version}`）和 `endpoint=`（对 `props.getProperty("service.url", "MISSING")` 做占位符解析后的结果）。',
            io: `输入：第一行整数 n，随后 n 行 Properties 格式键值（可能含空格）
输出：两行，分别为 gav=... 与 endpoint=...
样例：
5
groupId=com.acme
artifactId=order-service
version=1.0.0
host=10.0.0.8
service.url=http://\${host}:8080/\${artifactId}
→ 输出：
gav=com.acme:order-service:1.0.0
endpoint=http://10.0.0.8:8080/order-service`,
            skeleton: `import java.io.StringReader;
import java.util.Properties;
import java.util.Scanner;

public class Main {
    static String resolve(Properties props, String template) {
        // TODO: 将 template 中所有形如 \${key} 的占位符替换为 props.getProperty(key, "MISSING")
        return template;
    }

    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        int n = Integer.parseInt(scanner.nextLine().trim());
        StringBuilder raw = new StringBuilder();
        for (int i = 0; i < n; i++) {
            raw.append(scanner.nextLine()).append("\\n");
        }

        Properties props = new Properties();
        props.load(new StringReader(raw.toString()));

        String gav = resolve(props, "\${groupId}:\${artifactId}:\${version}");
        String endpoint = resolve(props, props.getProperty("service.url", "MISSING"));
        System.out.println("gav=" + gav);
        System.out.println("endpoint=" + endpoint);
    }
}`,
            hints: [
              '概念回顾：`Properties.load(new StringReader(...))` 会自动处理 `=` 两端的空白字符，比自己手写 `split("=")` 更稳妥。',
              '解题方向：用游标 `cursor` 循环调用 `template.indexOf("${", cursor)` 找左边界，再用 `template.indexOf("}", start + 2)` 找右边界。',
              '关键 API：普通片段用 `sb.append(template.substring(cursor, start))` 追加；占位符名 `key = template.substring(start + 2, end)`，用 `props.getProperty(key, "MISSING")` 取值追加，随后将 `cursor` 移到 `end + 1`。',
            ],
            tests: [
              {
                label: '完整 GAV 与 URL 多占位符联动解析',
                kind: 'normal',
                stdin: '5\ngroupId=com.acme\nartifactId=order-service\nversion=1.0.0\nhost=10.0.0.8\nservice.url=http://${host}:8080/${artifactId}\n',
                expectedStdout: 'gav=com.acme:order-service:1.0.0\nendpoint=http://10.0.0.8:8080/order-service\n',
              },
              {
                label: '缺失属性自动回退为 MISSING',
                kind: 'edge',
                stdin: '3\ngroupId=org.demo\nartifactId=core\nservice.url=http://${host}/api\n',
                expectedStdout: 'gav=org.demo:core:MISSING\nendpoint=http://MISSING/api\n',
              },
              {
                label: '等号两侧含空白且无占位符纯文本',
                kind: 'tricky',
                stdin: '4\ngroupId = io.shop\nartifactId = gateway\nversion = 2.7.18\nservice.url = https://api.shop.io/v1\n',
                expectedStdout: 'gav=io.shop:gateway:2.7.18\nendpoint=https://api.shop.io/v1\n',
              },
            ],
            answer: `import java.io.StringReader;
import java.util.Properties;
import java.util.Scanner;

public class Main {
    static String resolve(Properties props, String template) {
        StringBuilder sb = new StringBuilder();
        int cursor = 0;
        while (cursor < template.length()) {
            int start = template.indexOf("\${", cursor);
            if (start == -1) {
                sb.append(template.substring(cursor));
                break;
            }
            int end = template.indexOf("}", start + 2);
            if (end == -1) {
                sb.append(template.substring(cursor));
                break;
            }
            sb.append(template.substring(cursor, start));
            String key = template.substring(start + 2, end);
            sb.append(props.getProperty(key, "MISSING"));
            cursor = end + 1;
        }
        return sb.toString();
    }

    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        int n = Integer.parseInt(scanner.nextLine().trim());
        StringBuilder raw = new StringBuilder();
        for (int i = 0; i < n; i++) {
            raw.append(scanner.nextLine()).append("\\n");
        }

        Properties props = new Properties();
        props.load(new StringReader(raw.toString()));

        String gav = resolve(props, "\${groupId}:\${artifactId}:\${version}");
        String endpoint = resolve(props, props.getProperty("service.url", "MISSING"));
        System.out.println("gav=" + gav);
        System.out.println("endpoint=" + endpoint);
    }
}`,
            answerWhy:
              '`Properties.load` 原生兼容 `key = value` 空白规则；双指针扫描 `${` 与 `}` 既纯正兼容 JDK 1.8，又避免了正则替换时 `$` 特殊字符转义的隐蔽陷阱——Maven 的 `pom.xml` 属性替换和 Spring 的 `@Value("${...}")` 底层也是这套占位符解析思想。',
          },
        },
        {
          id: 'c15l3-s8',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: 'Maven 用 `groupId` + `artifactId` + `version` 三坐标定位全球唯一的依赖包，用 `src/main/java`、`src/main/resources`、`src/test/java` 统一了所有 Java 工程的目录约定。',
              },
              {
                kind: 'general',
                text: '传递依赖发生版本冲突时，Maven 按“最短路径优先，同路径先声明优先”仲裁；排查 `NoSuchMethodError` 第一时间跑 `mvn dependency:tree` 并用 `<exclusions>` 剪断老包。',
              },
              {
                kind: 'general',
                text: '打包成 `.jar` 后源码目录不复存在，读取 `src/main/resources` 下的配置文件必须走类加载器 `getResourceAsStream`，且读中文 `Properties` 记得指定 UTF-8 `Reader`。',
              },
              {
                kind: 'scenario',
                text: '你刚才实现的 `${key}` 占位符解析器，正是 Maven `<properties>` 变量复用与 Spring 配置文件变量引用的共同原型。',
              },
            ],
          },
        },
        {
          id: 'c15l3-s9',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '把 target/ 编译产物目录连同几十兆的 .jar 包一起 git add 提交进仓库',
                why: '`target/` 是每次编译自动生成的临时产物，提交进 Git 会让仓库体积暴涨且引发二进制冲突。',
                right: '在 .gitignore 中加入 target/，只提交 pom.xml 和 src/ 源码目录。',
              },
              {
                wrong: 'new File("src/main/resources/application.properties")',
                why: '在 IDE 里因为当前工作目录恰好是项目根目录所以“看似能跑”，一旦打包成 `app.jar` 发到线上服务器运行立即报 `FileNotFoundException`！',
                right: 'Thread.currentThread().getContextClassLoader().getResourceAsStream("application.properties")',
              },
              {
                wrong: '把单元测试库 JUnit 写成默认 compile 范围，或者在 src/main/java 里去 import src/test/java 的类',
                why: '`src/main` 是正式生产代码，绝不能反向依赖测试代码；测试依赖应加 `<scope>test</scope>` 避免污染生产 jar 包。',
                right: '测试库显式声明 <scope>test</scope>，公用工具类放在 src/main/java 下供两端使用。',
              },
            ],
          },
        },
      ],
    },
  ],
}

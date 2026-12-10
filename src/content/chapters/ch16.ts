import type { Chapter } from '../../types/content'

export const chapter16: Chapter = {
  id: 'chapter-16',
  number: 16,
  title: 'Spring 核心：IoC 容器、依赖注入与 AOP',
  subtitle: '有了第 15 章的反射和动态代理打底，你会发现 Spring 最核心的三大件——IoC 容器、依赖注入（DI）和切面（AOP）一点都不玄乎。',
  lessons: [
    {
      id: 'c16l1',
      chapter: 16,
      title: '控制反转（IoC）与 Bean 容器：把造对象的权力交出去',
      summary: '以前是每个类自己到处 new 依赖；现在请来 Spring 大管家（ApplicationContext）统一造好保管，这些被管家托管的对象就叫 Bean。',
      steps: [
        {
          id: 'c16l1-s1',
          type: 'goal',
          content: {
            text: '破除对“控制反转（IoC）”和“Bean”这两个词的陌生感，启动你的第一个真实 Spring 容器（`AnnotationConfigApplicationContext`），并分清什么时候贴 `@Component`、什么时候写 `@Bean` 方法。',
            checklist: [
              '用一句人话讲清“控制反转（IoC）”到底反转了什么',
              '知道 @Component / @Service / @Repository / @Controller 四兄弟的关系',
              '掌握“自家代码贴 @Component，第三方库类写 @Configuration + @Bean”的分工',
            ],
          },
        },
        {
          id: 'c16l1-s2',
          type: 'concept',
          content: {
            title: '别被名词唬住：什么是“控制反转（IoC）”和“Bean”？',
            paragraphs: [
              '假设你要写一个下单服务 `OrderService`，它得调支付网关 `PayClient` 和短信客户端 `SmsClient`。如果不借用框架，你只能在 `OrderService` 里面亲手写 `private PayClient pay = new WechatPayClient("密钥A", 3000);`。一旦下周老板说“改成支付宝，顺便超时改成 5000ms”，项目里凡是写了 `new WechatPayClient(...)` 的二十几个类你全得翻出来改一遍——这就是**自己动手 `new` 带来的硬编码死绑**。',
              '**控制反转（Inversion of Control，简称 IoC）** 说的就是一件特别朴素的事：**把“谁来造对象、怎么把零件组装起来”的控制权，从你的业务代码手里收走，反转交给一个专门的大管家——Spring IoC 容器（核心接口叫 `ApplicationContext`）！** 你只管给类贴张便利贴说“管家，这个类归你管”，管家启动时就会用第 15 章学的**反射**统一把对象造好、存进它的池子里。',
              '至于老听人挂在嘴边的 **Bean（豆子）**，更没啥神秘的：**凡是由 Spring 容器负责创建、装配和管理的 Java 对象，就叫一个 Spring Bean**；你自己私下写 `new User()` 没交给容器管的，就只是普通对象，不是 Bean。',
            ],
            table: {
              headers: ['往容器里登记 Bean 的两种方式', '怎么写', '什么时候用它'],
              rows: [
                ['贴组件注解（最省事）', '在类头上贴 `@Component`（或 `@Service` / `@Repository` / `@Controller`）', '**你自己写的业务类**，能直接在源码上贴注解时'],
                ['配置类工厂方法', '在 `@Configuration` 类里写一个带 `@Bean` 的方法，`return new Xxx(...)`', '**第三方 jar 包里的类**（比如数据库连接池 `DataSource`、`Jedis`），你改不了人家源码没法贴 `@Component`，或者创建前要做复杂定制初始化时'],
              ],
            },
            note: '`@Service`（业务层）、`@Repository`（数据访问层）、`@Controller`（Web 层）底层全都是组合了 `@Component` 的“换皮便利贴”！对 IoC 容器来说它们都会被注册成 Bean，拆成不同名字主要是让人一眼看懂这个类在哪一层干活（其中 `@Repository` 还会额外触发数据库异常自动翻译）。',
          },
        },
        {
          id: 'c16l1-s3',
          type: 'example',
          content: {
            intro: '下面的代码真实引入了 `org.springframework.context.*`，你可以直接点右上角「直接运行」或改代码试跑！',
            scenarios: [
              {
                name: '场景 1：启动真实 Spring 容器，托管并取出 @Service Bean',
                code: `package demo;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Service;

public class IocHelloDemo {
    @Service
    static class GreetingService {
        public String greet(String user) {
            return "Hello, " + user + " (from Spring Bean)";
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(GreetingService.class)) {
            GreetingService s1 = ctx.getBean(GreetingService.class);
            GreetingService s2 = ctx.getBean(GreetingService.class);
            System.out.println(s1.greet("JDK 1.8"));
            System.out.println("两次取出是同一个实例吗？" + (s1 == s2));
        }
    }
}`,
                output: 'Hello, JDK 1.8 (from Spring Bean)\n两次取出是同一个实例吗？true',
                lineNotes: {
                  7: '贴上 `@Service` 便利贴，声明这是一个归 Spring 管理的业务组件。',
                  15: '启动基于注解的 Spring 容器（实现了 `AutoCloseable`，放进 `try (...)` 用完优雅关闭）。',
                  17: '全程没有写 `new GreetingService()`！而是向管家按类型要：`ctx.getBean(GreetingService.class)`。',
                  20: '`s1 == s2` 为 `true`：容器默认每个 Bean 只造唯一一份存放在单例池里，大家反复拿都是同一个实例。',
                },
                takeaway: '**体验角色转变**：你不再是到处 `new` 对象的泥瓦匠，而是向 `ApplicationContext` 按类型点菜的调用方。',
              },
              {
                name: '场景 2：用 @Configuration + @Bean 把“改不了源码的外部类”装进容器',
                code: `package demo;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

public class BeanConfigDemo {
    static class ThirdPartyMailer {
        private final String smtpHost;

        ThirdPartyMailer(String smtpHost) {
            this.smtpHost = smtpHost;
        }

        public String send(String to) {
            return "via " + smtpHost + " -> " + to;
        }
    }

    @Configuration
    static class MailConfig {
        @Bean
        public ThirdPartyMailer mailer() {
            return new ThirdPartyMailer("smtp.corp.local");
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(MailConfig.class)) {
            ThirdPartyMailer mailer = ctx.getBean(ThirdPartyMailer.class);
            System.out.println(mailer.send("dev@corp.local"));
        }
    }
}`,
                output: 'via smtp.corp.local -> dev@corp.local',
                lineNotes: {
                  8: '模拟第三方 jar 包里的 `ThirdPartyMailer`：假设你没法打开它的 `.class` 去贴 `@Component`，而且它的构造器还需要传服务器地址。',
                  20: '`@Configuration` 声明这是一个“专门给容器写装配配方的配置类”（替代了上古时代的 `beans.xml`！）。',
                  22: '贴上 `@Bean` 后，Spring 启动时会自动调用 `mailer()` 方法，把 `return` 出来的对象收进容器保管（默认 Bean 名字就是方法名 `"mailer"`）。',
                },
                takeaway: '**记住分工口诀**：自己写的类贴 `@Service / @Component`；引别人 jar 包里的工具类写 `@Configuration + @Bean`。',
              },
            ],
          },
        },
        {
          id: 'c16l1-lab',
          type: 'lab',
          content: {
            labId: 'spring-ioc-aop',
            title: 'Spring IoC 容器装配车间与代理透视镜',
            intro: '依次点击容器启动的 5 个阶段，看看一个类是怎么从字节码定义变成单例池里的 Bean 的；也可以切换上方开关提前看看加了切面后容器里装的替身是谁。',
          },
        },
        {
          id: 'c16l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '项目引入了一个第三方开源加密库里的 `AesCipher` 类（在只读 jar 包里，且构造器必须传入密钥字符串），你想把它交给 Spring 容器统一管理，应该怎么做？',
            options: [
              '解压第三方 jar 包，反编译加上 `@Component` 再重新打包',
              '新建一个 `@Configuration` 配置类，在里面写一个带 `@Bean` 的方法 `return new AesCipher(secretKey);`',
              '没法交给 Spring 管理，每次用时只能自己 `new`',
              '给调用它的 `Controller` 贴两个 `@Service`',
            ],
            answerIndex: 1,
            explanation: '这正是 `@Configuration` + `@Bean` 存在的头号理由！你可以在 `@Bean` 方法里自由编写任意构造参数与初始化代码，然后把造好的实例交给 Spring 容器托管。',
          },
        },
        {
          id: 'c16l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '在 `@Configuration` 配置类中定义方法 `@Bean public RedisClient primaryRedis() { ... }`（未显式指定 `@Bean("...")` 名称属性），该 Bean 在 Spring 容器里的默认名称（beanName）是什么？',
            answers: ['primaryRedis'],
            placeholder: '填写默认 Bean 名称',
            explanation: '`@Bean` 方法默认直接拿**方法名**（这里是 `primaryRedis`）作为该 Bean 在容器里的名字；而贴在类上的 `@Service class OrderService` 默认拿**首字母小写的类名**（`orderService`）作为名字。',
          },
        },
        {
          id: 'c16l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c16l1-ioc-beans',
            task: '在 `AppConfig` 配置类中用 `@Bean` 注册一个前缀为传入字符串 `prefix` 的 `IdFormatter` Bean，从 `AnnotationConfigApplicationContext` 容器中按类型取出该 Bean，格式化输入的数字并输出。',
            io: `输入：一个前缀单词和一个整数（如 ORD 42）
输出：<前缀>-<整数>（如 ORD-42）
样例：输入 ORD 42 → 输出 ORD-42
约束：必须在 @Configuration 类中通过 @Bean 注册 IdFormatter，并用 ctx.getBean(IdFormatter.class) 获取。`,
            skeleton: `package demo;

import java.util.Scanner;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

public class Main {
    static String configuredPrefix;

    static class IdFormatter {
        private final String prefix;

        IdFormatter(String prefix) {
            this.prefix = prefix;
        }

        String format(int num) {
            return prefix + "-" + num;
        }
    }

    @Configuration
    static class AppConfig {
        // 用 @Bean 方法返回一个使用 configuredPrefix 创建的 IdFormatter
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        configuredPrefix = scanner.next();
        int num = scanner.nextInt();

        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(AppConfig.class)) {
            // 从容器中获取 IdFormatter Bean 并打印 format(num) 的结果
        }
    }
}`,
            hints: [
              '概念回顾：在 `@Configuration` 类里给方法贴上 `@Bean`，方法返回的对象就会被注册进 Spring 容器。',
              '解题方向：`AppConfig` 中写 `@Bean public IdFormatter idFormatter() { return new IdFormatter(configuredPrefix); }`。',
              '关键 API：`ctx.getBean(IdFormatter.class).format(num)`。',
            ],
            tests: [
              {
                label: '订单号前缀',
                kind: 'normal',
                stdin: 'ORD 42\n',
                expectedStdout: 'ORD-42\n',
              },
              {
                label: '编号为 0',
                kind: 'edge',
                stdin: 'USR 0\n',
                expectedStdout: 'USR-0\n',
              },
              {
                label: '长前缀与多位数',
                kind: 'tricky',
                stdin: 'PAY_JDK8 1024\n',
                expectedStdout: 'PAY_JDK8-1024\n',
              },
            ],
            answer: `package demo;

import java.util.Scanner;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

public class Main {
    static String configuredPrefix;

    static class IdFormatter {
        private final String prefix;

        IdFormatter(String prefix) {
            this.prefix = prefix;
        }

        String format(int num) {
            return prefix + "-" + num;
        }
    }

    @Configuration
    static class AppConfig {
        @Bean
        public IdFormatter idFormatter() {
            return new IdFormatter(configuredPrefix);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        configuredPrefix = scanner.next();
        int num = scanner.nextInt();

        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(AppConfig.class)) {
            IdFormatter formatter = ctx.getBean(IdFormatter.class);
            System.out.println(formatter.format(num));
        }
    }
}`,
            answerWhy:
              '`AppConfig` 通过 `@Bean` 把 `IdFormatter` 的构造过程收归容器管理，`main` 只需向 `ctx.getBean(IdFormatter.class)` 按类型索取即可使用。',
          },
        },
        {
          id: 'c16l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**一句话记住 IoC 与 Bean**：把到处手写 `new` 的权力移交给 Spring `ApplicationContext` 大管家就叫 **IoC（控制反转）**；被管家造出来管着的对象就叫 **Bean**。',
              },
              {
                kind: 'general',
                text: '**两套登记姿势**：自己写的业务类按职责贴 `@Service / @Repository / @Controller / @Component`；第三方库类或复杂定制初始化写 `@Configuration + @Bean`。',
              },
              {
                kind: 'general',
                text: '**警惕私自 new 脱管**：一个类就算贴了 `@Service`，如果你在代码里自己写 `new OrderService()` 而不是从容器拿，它就脱离了管家，里面的依赖注入和后面要学的事务/AOP **统统不会生效**！',
              },
              {
                kind: 'scenario',
                text: '`GreetingService` 与 `ThirdPartyMailer` 分别演示了注解组件与 `@Bean` 工厂方法进入容器并作为单例复用的完整过程。',
              },
            ],
          },
        },
        {
          id: 'c16l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '@Service\nclass OrderService { ... }\n// 调用处却自己手写：\nOrderService svc = new OrderService();',
                why: '新手头号大坑！你自己 `new` 出来的对象跟 Spring 容器半毛钱关系都没有，容器既没机会给它塞 `@Autowired` 依赖（里面全是 `null`！），也没法给它套事务代理！',
                right: '必须让调用方也交由 Spring 托管注入（或从 `ctx.getBean(OrderService.class)` 获取）。',
              },
              {
                wrong: '在默认无名包（没写 package）的类上贴无参 @ComponentScan',
                why: '无参 `@ComponentScan` 默认扫描当前类所在的包；如果当前是根空包 `""`，Spring 会试图把类路径下所有第三方 jar 包里的几万个类扫个底朝天！',
                right: '永远把项目代码放在明确的多级包名下（如 `package com.acme.app;`）。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c16l2',
      chapter: 16,
      title: '依赖注入（DI）：构造器注入、@Autowired 与多实现抉择',
      summary: 'IoC 是大管家接管对象，DI 就是管家看你缺啥零件自动给你塞进来；强烈养成“final 字段 + 构造器注入”的现代习惯。',
      steps: [
        {
          id: 'c16l2-s1',
          type: 'goal',
          content: {
            text: '搞懂 IoC 和 DI 其实是一枚硬币的两面，掌握 Spring 官方最推荐的**构造器注入**，并学会在同一个接口有多个实现类时用 `@Primary` 和 `@Qualifier` 精准点将。',
            checklist: [
              '明白为什么 Spring 官方推荐“构造器注入”胜过在字段上直接贴 @Autowired',
              '记住：当类只有唯一一个构造器时，连 @Autowired 注解都可以省略不写',
              '遇到 NoUniqueBeanDefinitionException 能立刻用 @Qualifier 或 @Primary 化解',
            ],
          },
        },
        {
          id: 'c16l2-s2',
          type: 'concept',
          content: {
            title: '管家送货上门：为什么“构造器注入”完胜“字段贴 @Autowired”？',
            paragraphs: [
              '很多教程喜欢把 IoC 和 **DI（Dependency Injection，依赖注入）** 拆成两套高深理论，其实它俩说的就是同一件事的两个角度：从权力归属看叫“控制反转（IoC）”，从管家具体干的动作看——发现 `OrderService` 需要一个 `PayGateway`，管家自动从容器里找出造好的 `PayGateway` 塞给 `OrderService`——这个**“按需塞零件”的动作就叫依赖注入（DI）**！',
              '往类里塞零件最常见有两种写法：老代码爱在私有字段头上直接贴 `@Autowired private PayGateway pay;`（字段注入，底层靠反射 `setAccessible(true)` 硬塞）；但 **Spring 官方文档从 4.3 / 5.x（对应 JDK 1.8）起就强烈推荐改用「构造器注入」**：把字段声明成 **`private final PayGateway pay;`**，由构造器接收参数！（而且**只要这个类只有 1 个构造器，连 `@Autowired` 都可以省掉不写**，Spring 自动认它！）',
              '为什么构造器注入好这么多？三条硬道理：① 字段能加 **`final`**，对象一旦建好依赖就绝不会被篡改成 `null`；② 写单元测试时**根本不用启动笨重的 Spring 容器**，直接 `new OrderService(mockPay)` 0.01 秒就能跑测试；③ 万一你不小心写出了“A 依赖 B、B 又依赖 A”的循环坏味道，构造器注入在启动第一秒就会明明白白报警提醒你解耦！',
              '那如果 `PayGateway` 接口底下同时注册了 `WechatPay` 和 `Alipay` 两个 Bean，管家按类型找发现俩都能匹配，就会犯难报 **`NoUniqueBeanDefinitionException`**。破局就两招：① 给其中一个常用款贴 **`@Primary`**（“没特别点名时默认上我”）；② 在注入参数旁贴 **`@Qualifier("bean名字")`**（“这次点名道姓就要它”！注意 `@Qualifier` 点名的优先级高于 `@Primary`）。',
            ],
            table: {
              headers: ['注入姿势', '代码示例', '推荐度与理由'],
              rows: [
                ['**构造器注入（首选！）**', '`private final Pay p; OrderService(Pay p) { this.p = p; }`', '**五星推荐**：支持 `final`、绝不空指针、脱离 Spring 也能直接 `new` 测'],
                ['字段注入（老项目常见）', '`@Autowired private Pay p;`', '不推荐新写：没法加 `final`，脱离反射容器直接 `new` 时字段是 `null`'],
                ['Setter 注入', '`@Autowired public void setPay(Pay p) { ... }`', '仅用于“可有可无的可选依赖”（配 `@Autowired(required = false)`）'],
              ],
            },
            note: '有时你还会见到 JDK 标准包里的 `@Resource`（`javax.annotation.Resource`）：`@Autowired` 默认**先按类型（byType）**找，多个时再配合 `@Qualifier` 按名字挑；而 `@Resource` 默认**先按字段/属性名字（byName）**找，找不到再退回按类型找。团队里统一用 **构造器注入 + `@Qualifier`** 最清晰规范。',
          },
        },
        {
          id: 'c16l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：单构造器免写 @Autowired，清爽完成 final 依赖装配',
                code: `package demo;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;

public class ConstructorDiDemo {
    @Repository
    static class TaxRateRepo {
        public double currentRate() {
            return 0.13;
        }
    }

    @Service
    static class InvoiceService {
        private final TaxRateRepo repo;

        public InvoiceService(TaxRateRepo repo) {
            this.repo = repo;
        }

        public String calcTax(double amount) {
            return String.format("税额=%.2f", amount * repo.currentRate());
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(TaxRateRepo.class, InvoiceService.class)) {
            InvoiceService service = ctx.getBean(InvoiceService.class);
            System.out.println(service.calcTax(100.0));
        }
    }
}`,
                output: '税额=13.00',
                lineNotes: {
                  17: '`private final` 锁死依赖引用，编译期就保证构造器绝对不会漏掉初始化它。',
                  19: '整个 `InvoiceService` 只有这一个构造器，Spring 4.3+ 自动识别并把容器里的 `TaxRateRepo` 传进来，连 `@Autowired` 都不用贴！',
                  30: '注意容器注册顺序甚至不用你操心：就算先把 `InvoiceService.class` 写在前面，Spring 也会聪明地先把依赖的 `TaxRateRepo` 造好再注入。',
                },
                takeaway: '**干净的业务类长相**：除了头顶一张 `@Service`，类里面全是纯粹的 Java `final` 字段与构造器，几乎看不见框架侵入痕迹。',
              },
              {
                name: '场景 2：一接口双实现——@Primary 设默认首选 + @Qualifier 点名切换',
                code: `package demo;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public class MultiImplDiDemo {
    interface PayGateway {
        String pay(int yuan);
    }

    @Component("wechat")
    @Primary
    static class WechatPay implements PayGateway {
        public String pay(int yuan) {
            return "微信扣款:" + yuan;
        }
    }

    @Component("alipay")
    static class Alipay implements PayGateway {
        public String pay(int yuan) {
            return "支付宝扣款:" + yuan;
        }
    }

    @Service
    static class CheckoutService {
        private final PayGateway defaultPay;
        private final PayGateway explicitPay;

        public CheckoutService(
                PayGateway defaultPay,
                @Qualifier("alipay") PayGateway explicitPay) {
            this.defaultPay = defaultPay;
            this.explicitPay = explicitPay;
        }

        public void run() {
            System.out.println("默认通道 -> " + defaultPay.pay(50));
            System.out.println("点名通道 -> " + explicitPay.pay(50));
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                WechatPay.class, Alipay.class, CheckoutService.class)) {
            ctx.getBean(CheckoutService.class).run();
        }
    }
}`,
                output: '默认通道 -> 微信扣款:50\n点名通道 -> 支付宝扣款:50',
                lineNotes: {
                  15: '`WechatPay` 贴了 `@Primary`：当注入点只写了接口类型 `PayGateway` 没点名时，管家默认递上它。',
                  36: '第二个参数贴了 `@Qualifier("alipay")` 点名要支付宝，优先级压过 `@Primary`，精准拿到 `Alipay`！',
                  30: '小彩蛋：如果你写 `List<PayGateway> allGateways` 或 `Map<String, PayGateway> gatewayMap` 作为构造器参数，Spring 还会自动把**所有**实现类一次性打包成列表或字典全塞给你（做策略模式神技）！',
                },
                takeaway: '**策略模式神技**：在构造器里注入 `Map<String, PayGateway> map`，就能直接用 `map.get(channel).pay(...)` 消灭一整串 `if-else`！',
              },
            ],
          },
        },
        {
          id: 'c16l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '容器里同时有 `SmsNotifier` 和 `EmailNotifier` 两个类都实现了 `Notifier` 接口（都没加 `@Primary`），此时 `OrderService` 构造器只写了 `OrderService(Notifier notifier)`，启动容器时会发生什么？',
            options: [
              '随机挑一个注入，每次启动碰运气',
              '按类名字母顺序自动选 `EmailNotifier`',
              '启动直接报错抛出 `NoUniqueBeanDefinitionException`（预期 1 个 Bean，却找到了 2 个）',
              '注入 `null`',
            ],
            answerIndex: 2,
            explanation: 'Spring 绝不瞎猜！按类型找到多个候选且没有 `@Primary` 和 `@Qualifier` 指明意向（参数名也没对上某个特定 beanName）时，启动期就会果断抛 `NoUniqueBeanDefinitionException` 逼你明确指定。',
          },
        },
        {
          id: 'c16l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '如果 Bean `A` 贴了 `@Primary`，Bean `B` 的名字叫 `"fast"`，在注入点写 `@Qualifier("fast") MyApi api` 时，最终注入的是 `B` 而不是 `A`。',
            answer: true,
            explanation: '`@Primary` 的含义是“没点名时的备选默认值”；一旦调用方用 `@Qualifier("fast")` 明确点名了，点名的优先级永远高于默认首选！',
          },
        },
        {
          id: 'c16l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c16l2-di-qualifier',
            task: '容器中有 `"vip"`（打 8 折：`price * 80 / 100`）和 `"normal"`（原价：`price`）两个 `DiscountPolicy` 实现。请用**构造器注入 + `@Qualifier("vip")`** 为 `PriceService` 注入 VIP 折扣策略，计算并输出折后整数价格。',
            io: `输入：一个整数原价（如 200）
输出：按 vip 策略折算后的整数价格（如 160）
样例：输入 200 → 输出 160
约束：在 PriceService 构造器参数上使用 @Qualifier("vip") 消除多实现冲突。`,
            skeleton: `package demo;

import java.util.Scanner;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public class Main {
    interface DiscountPolicy {
        int apply(int price);
    }

    @Component("normal")
    static class NormalPolicy implements DiscountPolicy {
        public int apply(int price) {
            return price;
        }
    }

    @Component("vip")
    static class VipPolicy implements DiscountPolicy {
        public int apply(int price) {
            return price * 80 / 100;
        }
    }

    @Service
    static class PriceService {
        private final DiscountPolicy policy;

        // 编写构造器，使用 @Qualifier("vip") 指定注入 VipPolicy
        public PriceService(DiscountPolicy policy) {
            this.policy = policy;
        }

        public int quote(int price) {
            return policy.apply(price);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int price = scanner.nextInt();
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                NormalPolicy.class, VipPolicy.class, PriceService.class)) {
            System.out.println(ctx.getBean(PriceService.class).quote(price));
        }
    }
}`,
            hints: [
              '概念回顾：如果不加 `@Qualifier`，初始代码启动时就会因为存在 `normal` 和 `vip` 两个实现而报 `NoUniqueBeanDefinitionException`（你可以直接点「运行测试」亲眼看看这个报错！）。',
              '解题方向：在构造器参数 `DiscountPolicy policy` 前面加上 `@Qualifier("vip")` 即可。',
              '关键写法：`public PriceService(@Qualifier("vip") DiscountPolicy policy)`。',
            ],
            tests: [
              {
                label: '200 打八折',
                kind: 'normal',
                stdin: '200\n',
                expectedStdout: '160\n',
              },
              {
                label: '0 元边界',
                kind: 'edge',
                stdin: '0\n',
                expectedStdout: '0\n',
              },
              {
                label: '155 整数八折 (124)',
                kind: 'tricky',
                stdin: '155\n',
                expectedStdout: '124\n',
              },
            ],
            answer: `package demo;

import java.util.Scanner;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public class Main {
    interface DiscountPolicy {
        int apply(int price);
    }

    @Component("normal")
    static class NormalPolicy implements DiscountPolicy {
        public int apply(int price) {
            return price;
        }
    }

    @Component("vip")
    static class VipPolicy implements DiscountPolicy {
        public int apply(int price) {
            return price * 80 / 100;
        }
    }

    @Service
    static class PriceService {
        private final DiscountPolicy policy;

        public PriceService(@Qualifier("vip") DiscountPolicy policy) {
            this.policy = policy;
        }

        public int quote(int price) {
            return policy.apply(price);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int price = scanner.nextInt();
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                NormalPolicy.class, VipPolicy.class, PriceService.class)) {
            System.out.println(ctx.getBean(PriceService.class).quote(price));
        }
    }
}`,
            answerWhy:
              '`@Qualifier("vip")` 明确告知容器从两个 `DiscountPolicy` Bean 中选取名称为 `"vip"` 的实例传入构造器，消除了多候选歧义并保持了 `final` 字段不可变性。',
          },
        },
        {
          id: 'c16l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**养成构造器注入肌肉记忆**：`private final` 字段 + 单构造器（免写 `@Autowired`），兼顾不可变性、防空指针与零容器极速单元测试。',
              },
              {
                kind: 'general',
                text: '**多实现解冲突三板斧**：全局默认首选贴 `@Primary`；特定位置点名贴 `@Qualifier("name")`；全都要做成策略表直接注入 `Map<String, MyInterface>`。',
              },
              {
                kind: 'general',
                text: '**静态字段不能 @Autowired**：`@Autowired static Foo foo;` 是无效的（Spring 管的是实例依赖，不是类的静态变量）！',
              },
              {
                kind: 'scenario',
                text: '发票算税展示了零侵入的单构造器注入；支付通道与折扣策略展示了同接口多实现下的精准分流。',
              },
            ],
          },
        },
        {
          id: 'c16l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '@Service\npublic class UserService {\n    @Autowired\n    private UserRepo repo;\n\n    public UserService() {\n        repo.init(); // 空指针 NullPointerException！\n    }\n}',
                why: '**极其经典的生命周期坑**！字段注入是“先调完无参构造器造出空对象，**然后**再用反射塞 `@Autowired` 字段”！所以跑无参构造器那会儿 `repo` 还是 `null`！改用构造器注入（或下一节的 `@PostConstruct`）就不会踩这个坑！',
                right: '改用构造器参数传入 `UserService(UserRepo repo)`，或把初始化逻辑放进 `@PostConstruct` 方法。',
              },
              {
                wrong: '@Autowired\nprivate static ConfigService config; // 静态字段永远是 null！',
                why: 'Spring 依赖注入针对的是 Bean 实例成员，会直接跳过 `static` 字段。',
                right: '把使用方也声明为普通 Spring Bean，通过实例构造器正常注入。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c16l3',
      chapter: 16,
      title: 'Bean 的作用域与生命周期：单例 Bean 里千万别乱放状态字段',
      summary: 'Spring Bean 默认全站共用唯一一个单例——要是把当前登录用户或购物车金额写成 Service 的成员变量，A 用户和 B 用户并发进来当场串单！',
      steps: [
        {
          id: 'c16l3-s1',
          type: 'goal',
          content: {
            text: '理解为什么 Spring 默认把 Bean 设计成单例（`singleton`）以及由此带来的**“无状态（Stateless）铁律”**，对比多例（`prototype`）的区别，掌握 `@PostConstruct` / `@PreDestroy` 生命周期钩子。',
            checklist: [
              '分清 singleton（全容器唯一一份）和 prototype（每次获取新建一份）',
              '刻骨铭心记住：单例 Controller / Service 里绝不能放跟单次请求绑定的可变成员变量',
              '知道构造器 → 依赖注入 → @PostConstruct → 使用 → @PreDestroy 的先后顺序',
            ],
          },
        },
        {
          id: 'c16l3-s2',
          type: 'concept',
          content: {
            title: '全店共用同一位收银员：单例 Bean 的“无状态铁律”',
            paragraphs: [
              '在 Spring 和 Spring Boot 里，所有 `@Controller`、`@Service`、`@Repository` 默认的作用域（Scope）都是 **`singleton`（单例）**——也就是说，服务器启动时只造 **1 个** `OrderService` 对象，接下来一天涌进来 100 万次用户请求（由几十个 Tomcat 线程并发调用），**大家调的全都是内存里这同一个 `OrderService` 实例**！',
              '为什么要这么设计？因为 `OrderService` 本身只是一堆业务方法（像一台计算器），复用同一个实例不用每次请求都 `new` 一串对象再让 GC 拼命回收，性能极高！',
              '**但这也引出了写 Spring 最重要的一条生死红线——单例 Bean 必须是无状态的（Stateless）！** 如果你在 `@Service class CartService` 里面手欠定义了一个可变成员变量 `private int currentTotal = 0;`，张三的请求线程刚算到一半把 `currentTotal` 改成 `500`，李四的请求线程同时进来一把改成了 `12`，张三结账时直接按 12 块买走了 500 块的货！**跟某次具体请求相关的数据，必须放在方法局部变量或参数返回值里（住在各自线程私有的栈帧上！回扣第 14 章！），绝不能放进单例 Bean 的成员变量！**',
              '如果你确实需要一个“每次要都给我 `new` 一个全新独立副本”的对象，可以贴上 **`@Scope("prototype")`（原型/多例）**。另外，想在“对象造完了、所有依赖也塞齐了”那一刻自动跑一段预热逻辑（比如加载字典表），在方法上贴 **`@PostConstruct`**（来自 JDK 1.8 标准包 `javax.annotation.PostConstruct`）；容器关闭前想释放资源则贴 **`@PreDestroy`**。',
            ],
            table: {
              headers: ['作用域 @Scope', '什么时候造对象', '容器里存几份', '容器关门时调不调 @PreDestroy'],
              rows: [
                ['`singleton`（默认）', '容器启动时就提前造好并预热', '全容器**唯一 1 份**', '**调**（管家负责到底）'],
                ['`prototype`（多例）', '每次有人调 `getBean` 时才临时 `new`', '要几次就新造几份', '**不调！**（管家造完交给你就不管售后了）'],
              ],
            },
            note: '把单个单例 Bean 的一生排成一条直线：**① 调构造器造空壳 → ② 注入依赖（若用构造器注入则 ①② 一步合成）→ ③ 调 `@PostConstruct` 初始化方法 → ④ 就绪对外服务 → ⑤ 容器关闭时调 `@PreDestroy` 销毁方法**。',
          },
        },
        {
          id: 'c16l3-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：@PostConstruct 预热只读字典 + @PreDestroy 优雅收尾',
                code: `package demo;

import java.util.HashMap;
import java.util.Map;
import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;

public class LifecycleHooksDemo {
    @Component
    static class CityDictBean {
        private final Map<String, String> dict = new HashMap<>();

        public CityDictBean() {
            System.out.println("1. 构造器执行");
        }

        @PostConstruct
        public void initDict() {
            dict.put("010", "北京");
            dict.put("021", "上海");
            System.out.println("2. @PostConstruct 字典预热完成");
        }

        public String nameOf(String code) {
            return dict.getOrDefault(code, "未知");
        }

        @PreDestroy
        public void cleanup() {
            System.out.println("4. @PreDestroy 容器关闭前清理");
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(CityDictBean.class)) {
            CityDictBean bean = ctx.getBean(CityDictBean.class);
            System.out.println("3. 业务查询 021=" + bean.nameOf("021"));
        }
    }
}`,
                output: '1. 构造器执行\n2. @PostConstruct 字典预热完成\n3. 业务查询 021=上海\n4. @PreDestroy 容器关闭前清理',
                lineNotes: {
                  13: '注意：在 `@PostConstruct` 里初始化好之后**只读不改**的本地静态字典表，放在单例 Bean 里是完全安全的；危险的是请求运行中还在被多线程乱改的可变业务状态！',
                  19: '`@PostConstruct` 保证在所有依赖都注入完毕后自动触发一次。',
                  31: '走出 `try (...)` 触发 `ctx.close()` 时，容器自动回调单例 Bean 的 `@PreDestroy`。',
                },
                takeaway: '**允许放在单例字段里的三样东西**：① 注入的其他 Bean（`private final XxxRepo repo`）；② `final` 常量/启动预热后只读的配置表；③ 线程安全容器（如 `ConcurrentHashMap`、`AtomicLong`）。',
              },
              {
                name: '场景 2：对比 singleton 单例共享 vs prototype 每次全新实例',
                code: `package demo;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;

public class ScopeCompareDemo {
    @Component
    static class SharedEngine {
    }

    @Component
    @Scope("prototype")
    static class TaskContext {
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                SharedEngine.class, TaskContext.class)) {
            boolean sameSingleton = ctx.getBean(SharedEngine.class) == ctx.getBean(SharedEngine.class);
            boolean samePrototype = ctx.getBean(TaskContext.class) == ctx.getBean(TaskContext.class);
            System.out.println("singleton 两次相等=" + sameSingleton);
            System.out.println("prototype 两次相等=" + samePrototype);
        }
    }
}`,
                output: 'singleton 两次相等=true\nprototype 两次相等=false',
                lineNotes: {
                  9: '不标 `@Scope` 默认就是 `singleton`，两次 `getBean` 拿到同一块内存地址（`true`）。',
                  13: '`@Scope("prototype")` 每次 `getBean` 都重新调构造器造出一个全新对象（`false`）。',
                },
                takeaway: '**重要盲区提醒**：如果在一个**单例** `OrderService` 里直接注入了一个 `prototype` Bean 字段，由于 `OrderService` 只在启动时注入一次，那个字段其实也就固定成了那 1 个实例！真想在单例里每次拿新 `prototype`，得调 `ObjectProvider<TaskContext>.getObject()`。',
              },
            ],
          },
        },
        {
          id: 'c16l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '某同学在 Spring `@RestController class PayController` 里定义了一个成员变量 `private Long currentUserId;`，在接口开头写 `this.currentUserId = req.getUserId();` 随后调后续方法使用。上线高并发时会出什么事？',
            options: [
              '完全正常，Spring 会给每个 HTTP 请求各建一个 `PayController`',
              '**严重的并发串号事故！** `PayController` 默认是全站唯一的 `singleton` 单例，多个用户的请求线程同时读写同一个 `this.currentUserId`，A 用户的钱会扣到 B 用户头上！',
              '编译不通过，`Controller` 里不允许定义字段',
              '触发死锁',
            ],
            answerIndex: 1,
            explanation: '这是刚从脚本语言转 Spring 的开发者最容易犯的一级线上事故！记住：`Controller / Service / Repository` 全是单例，请求级上下文要么顺着方法参数传，要么用线程隔离的 `ThreadLocal`（如 Spring Security 的 `SecurityContextHolder`）。',
          },
        },
        {
          id: 'c16l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'order',
            question: '请将一个默认单例 Spring Bean 从创建到容器关闭的生命周期节点按发生先后排好：',
            lines: [
              '调用构造器实例化对象',
              '完成依赖属性注入（Setter / @Autowired 字段）',
              '自动回调 @PostConstruct 初始化方法',
              'Bean 就绪，供业务方法反复调用',
              '容器 close() 时回调 @PreDestroy 销毁方法',
            ],
            explanation: '先有对象壳 → 再把依赖填齐（所以 `@PostConstruct` 里可以放心大胆地使用所有已注入的 `@Autowired` 依赖！）→ 预热完毕正式营业 → 关门前调 `@PreDestroy` 打扫卫生。',
          },
        },
        {
          id: 'c16l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c16l3-scope-lifecycle',
            task: '为 `ConfigCache` 补上 `@PostConstruct` 初始化方法（在启动时往 `data` 存入 `"env" -> "jdk1.8"` 与 `"mode" -> "prod"`），并为 `DraftBox` 贴上 `@Scope("prototype")` 使其每次 `getBean` 都返回独立的新实例。',
            io: `输入：要查询的配置 key（如 env、mode 或 unknown）
输出：第一行输出查到的配置值（未找到输出 missing），第二行输出两次获取 DraftBox 是否为不同实例（true/false）
样例：输入 env → 输出 jdk1.8 换行 true
约束：使用 @PostConstruct 预热字典，使用 @Scope("prototype") 声明多例。`,
            skeleton: `package demo;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;
import javax.annotation.PostConstruct;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;

public class Main {
    @Component
    static class ConfigCache {
        private final Map<String, String> data = new HashMap<>();

        // 添加 @PostConstruct 方法，存入 ("env", "jdk1.8") 和 ("mode", "prod")

        public String get(String key) {
            return data.getOrDefault(key, "missing");
        }
    }

    @Component
    // 让 DraftBox 成为 prototype 作用域
    static class DraftBox {
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String key = scanner.next();
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                ConfigCache.class, DraftBox.class)) {
            ConfigCache cache = ctx.getBean(ConfigCache.class);
            boolean distinctDrafts = ctx.getBean(DraftBox.class) != ctx.getBean(DraftBox.class);
            System.out.println(cache.get(key));
            System.out.println(distinctDrafts);
        }
    }
}`,
            hints: [
              '概念回顾：贴了 `@PostConstruct` 的无参方法会在 `ConfigCache` 创建完后由容器自动调用一次。',
              '解题方向：在 `ConfigCache` 里写 `@PostConstruct void init() { data.put("env", "jdk1.8"); data.put("mode", "prod"); }`；在 `DraftBox` 头顶加 `@Scope("prototype")`。',
              '关键检查：多例 `DraftBox` 两次 `getBean` 地址不同，因此 `!=` 判断应输出 `true`。',
            ],
            tests: [
              {
                label: '查询 env 配置',
                kind: 'normal',
                stdin: 'env\n',
                expectedStdout: 'jdk1.8\ntrue\n',
              },
              {
                label: '查询 mode 配置',
                kind: 'edge',
                stdin: 'mode\n',
                expectedStdout: 'prod\ntrue\n',
              },
              {
                label: '查询不存在的 key',
                kind: 'tricky',
                stdin: 'other\n',
                expectedStdout: 'missing\ntrue\n',
              },
            ],
            answer: `package demo;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;
import javax.annotation.PostConstruct;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;

public class Main {
    @Component
    static class ConfigCache {
        private final Map<String, String> data = new HashMap<>();

        @PostConstruct
        public void init() {
            data.put("env", "jdk1.8");
            data.put("mode", "prod");
        }

        public String get(String key) {
            return data.getOrDefault(key, "missing");
        }
    }

    @Component
    @Scope("prototype")
    static class DraftBox {
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String key = scanner.next();
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                ConfigCache.class, DraftBox.class)) {
            ConfigCache cache = ctx.getBean(ConfigCache.class);
            boolean distinctDrafts = ctx.getBean(DraftBox.class) != ctx.getBean(DraftBox.class);
            System.out.println(cache.get(key));
            System.out.println(distinctDrafts);
        }
    }
}`,
            answerWhy:
              '容器启动时自动触发 `ConfigCache.init()` 完成只读字典预热；`@Scope("prototype")` 让每次 `ctx.getBean(DraftBox.class)` 都创建全新实例，`!=` 恒为 `true`。',
          },
        },
        {
          id: 'c16l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**单例无状态铁律**：Spring 默认 Bean 全是 `singleton` 单例，严禁在 `Controller / Service / Repository` 成员变量里存放与单次请求/单个用户绑定的可变数据。',
              },
              {
                kind: 'general',
                text: '**初始化写在 @PostConstruct**：凡是需要用到已注入依赖的启动预热逻辑，统一写在 `@PostConstruct` 方法里（不要写在无参构造器里防 NPE，也别在里面做耗时过长的死等卡住启动）。',
              },
              {
                kind: 'general',
                text: '**prototype 不管销毁**：多例 Bean 每次获取新建一份，用完后如果持有外部连接资源需由调用方自己释放，容器不会对它调 `@PreDestroy`。',
              },
              {
                kind: 'scenario',
                text: '城市与环境字典预热展示了安全的单例只读状态；`DraftBox` 展示了按需多例创建的用法。',
              },
            ],
          },
        },
        {
          id: 'c16l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '@Service\npublic class ExportService {\n    private final SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd"); // 线程不安全！\n}',
                why: '老牌 `SimpleDateFormat` 内部维护了可变的 `Calendar` 字段，放在单例 `Service` 里被多线程同时 `.format(...)` 会格式化出错乱的幽灵日期甚至抛异常！',
                right: '在 **JDK 1.8** 里一律改用天生不可变、线程安全的 **`java.time.format.DateTimeFormatter`** + `LocalDate / LocalDateTime`！',
              },
              {
                wrong: '@PostConstruct\npublic void init() {\n    while (true) { pollQueue(); } // 死循环卡死！\n}',
                why: '`@PostConstruct` 是在主线程启动容器的过程中**同步执行**的！你在里面写死循环，整个 Spring 应用就永远卡在启动半路上起不来了！',
                right: '后台常驻轮询任务必须在 `@PostConstruct` 里提交给独立线程池异步运行，让 `init()` 方法立刻返回。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c16l4',
      chapter: 16,
      title: '面向切面编程（AOP）：把横切逻辑干净地抽离出来',
      summary: '动态代理穿上了马甲就叫 AOP——不用碰业务代码半个字，统一给几十个方法套上耗时统计、权限检查或事务；同时看穿“同类 this 自调用失效”的真相。',
      steps: [
        {
          id: 'c16l4-s1',
          type: 'goal',
          content: {
            text: '把“切面、切入点、环绕通知”翻译成大白话，亲手在 JDK 1.8 下写出并跑通 `@Aspect` + `@Around` 拦截器，并从根上搞懂为什么同一个类里写 `this.xxx()` 会让 AOP 失效。',
            checklist: [
              '不再害怕术语：切面(@Aspect)、切入点(Pointcut)、通知(@Around/@Before)',
              '熟练编写最强大通用的 @Around + ProceedingJoinPoint.proceed()',
              '能一眼指出同类自调用、private/final 方法为什么无法被 Spring AOP 拦截',
            ],
          },
        },
        {
          id: 'c16l4-s2',
          type: 'concept',
          content: {
            title: '把第 15 章的动态代理做成自动化流水线：这就是 AOP',
            paragraphs: [
              '第 15 章我们亲手写过 `Proxy.newProxyInstance` 动态代理：不改业务方法一行代码，让“经纪人”在调方法前后打日志、算耗时。如果项目里有 200 个 Service 方法都要统一记审计日志或做权限校验，总不能自己手写 200 个 `InvocationHandler` 吧？**Spring AOP（面向切面编程）就是帮你自动批量套动态代理壳子的机制！**',
              '书上那些绕口的 AOP 术语，翻译成人话其实只有三句话：① **切面（`@Aspect`）**——你写的那份“经纪人工作手册”类；② **切入点表达式（Pointcut）**——手册上写明“要拦哪些类、哪些方法”（比如拦某个包下所有方法 `execution(* demo..*Service.*(..))`，或者更精准优雅地：**谁头上贴了 `@LogAudit` 自定义注解就拦谁 `@annotation(...)`！**）；③ **通知（Advice，比如最全能的 `@Around` 环绕通知）**——拦住以后具体干啥：先干前置动作 → 调 **`pjp.proceed()` 放行真正的原方法** → 拿到返回值后干收尾动作！',
              '理解了“Spring AOP 底层就是动态代理（有接口默认用 JDK Proxy，没接口自动用 CGLIB 继承你的类生成子类替身）”，三个面试与生产必考的 **AOP 失效大坑**根本不用背，一眼就能推理出来：',
              '1. **`final` 类或 `private / final / static` 方法拦不住**：CGLIB 靠继承你的类并**重写（`@Override`）**方法当替身，`private / final / static` 方法压根没法被子类重写！\n2. **没从容器拿、自己 `new` 的对象拦不住**：自己 `new` 的是裸对象，没套代理壳。\n3. **同一个类内部用 `this.innerMethod()` 自调用拦不住**：外部调 `svc.outer()` 进了代理壳，随后走进原始对象内部；原始对象里写 `inner()` 等价于 `this.inner()`——**此时的 `this` 是屋里的原始对象自己，没再出门绕外面的代理替身**，所以贴在 `inner()` 上的切面（和后面第 18 章的 `@Transactional`！）完全不会触发！',
            ],
            table: {
              headers: ['常用通知注解', '执行时机', '能不能阻止原方法执行或改返回值'],
              rows: [
                ['**`@Around`（实战主力！）**', '把原方法包在中间（调 `pjp.proceed()` 前后都能干活，还能 `try-catch` 抓异常）', '**能！** 不调 `proceed()` 就直接拦截挡回，也能替换返回值'],
                ['`@Before`', '进原方法之前跑一眼（比如纯检查参数/权限，不通过直接抛异常）', '只能靠抛异常中断，改不了返回值'],
                ['`@AfterReturning` / `@AfterThrowing`', '原方法正常返回后 / 抛异常后', '只做旁路观察记录'],
                ['`@After`', '类似 `finally`，不管正常还是报错最后都跑一下', '不能改结果'],
              ],
            },
            note: '在纯 Spring 中启用切面只需在配置类贴一张 **`@EnableAspectJAutoProxy`**；到下一章进 **Spring Boot** 后，连这张启用注解都自动帮你配好了，直接写 `@Aspect` + `@Component` 就生效！',
          },
        },
        {
          id: 'c16l4-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：@Aspect + @Around 为所有业务方法无侵入加上前后拦截',
                code: `package demo;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.EnableAspectJAutoProxy;
import org.springframework.context.annotation.Import;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public class AopAroundDemo {
    @Service
    static class PaymentService {
        public String pay(String orderId) {
            System.out.println("执行核心扣款：" + orderId);
            return "OK:" + orderId;
        }
    }

    @Aspect
    @Component
    static class AuditAspect {
        @Around("execution(* demo.AopAroundDemo.PaymentService.*(..))")
        public Object audit(ProceedingJoinPoint pjp) throws Throwable {
            String method = pjp.getSignature().getName();
            System.out.println("[切面前置] 准备调用 " + method);
            Object result = pjp.proceed();
            System.out.println("[切面后置] 拿到结果 " + result);
            return result;
        }
    }

    @Configuration
    @EnableAspectJAutoProxy
    @Import({PaymentService.class, AuditAspect.class})
    static class AppConfig {
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(AppConfig.class)) {
            PaymentService svc = ctx.getBean(PaymentService.class);
            System.out.println("Bean 真实类名含 CGLIB 吗？" + svc.getClass().getName().contains("CGLIB"));
            svc.pay("ORD-100");
        }
    }
}`,
                output: 'Bean 真实类名含 CGLIB 吗？true\n[切面前置] 准备调用 pay\n执行核心扣款：ORD-100\n[切面后置] 拿到结果 OK:ORD-100',
                lineNotes: {
                  22: '切面类必须**同时贴 `@Aspect` 和 `@Component`**（光贴 `@Aspect` 没贴 `@Component` 的话，容器根本不认识它，切面不会生效！）。',
                  25: '`execution(* 类路径.*(..))`：第一个 `*` 表示任意返回类型，第二个 `*` 表示任意方法名，`(..)` 表示任意参数列表。',
                  29: '**核心命门**：`pjp.proceed()` 真正放行去调里面的原始 `PaymentService.pay(...)`，并且**千万记得 `return result;`** 把返回值交还给调用方！',
                  45: '`svc.getClass().getName()` 打印出来包含 `EnhancerBySpringCGLIB`——实锤证明从容器拿出来的真是动态代理替身！',
                },
                takeaway: '**切面必查两件事**：① 切面类有没有同时贴 `@Aspect` + `@Component`；② `@Around` 方法最后有没有把 `pjp.proceed()` 的返回值 `return` 出去！',
              },
              {
                name: '场景 2：亲眼抓现行——同类内部 this 自调用导致 AOP 切面静默失效',
                code: `package demo;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public class SelfCallPitfallDemo {
    @Target(ElementType.METHOD)
    @Retention(RetentionPolicy.RUNTIME)
    @interface Tracked {
    }

    @Service
    static class OrderService {
        public void createAndSend() {
            this.sendCoupon();
        }

        @Tracked
        public void sendCoupon() {
            System.out.println("发券逻辑执行");
        }
    }

    @Aspect
    @Component
    static class TrackAspect {
        @Around("@annotation(demo.SelfCallPitfallDemo.Tracked)")
        public Object around(ProceedingJoinPoint pjp) throws Throwable {
            System.out.println(">>> 切面成功拦截 " + pjp.getSignature().getName());
            return pjp.proceed();
        }
    }

    @Configuration
    @EnableAspectJAutoProxy
    @Import({OrderService.class, TrackAspect.class})
    static class AppConfig {
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(AppConfig.class)) {
            OrderService svc = ctx.getBean(OrderService.class);
            System.out.println("-- 1. 外部直接调 sendCoupon --");
            svc.sendCoupon();
            System.out.println("-- 2. 调 createAndSend（内部 this.sendCoupon 自调用）--");
            svc.createAndSend();
        }
    }
}`,
                output: '-- 1. 外部直接调 sendCoupon --\n>>> 切面成功拦截 sendCoupon\n发券逻辑执行\n-- 2. 调 createAndSend（内部 this.sendCoupon 自调用）--\n发券逻辑执行',
                lineNotes: {
                  23: '祸根在这句 `this.sendCoupon()`（不写 `this.` 直接写 `sendCoupon()` 也是一模一样的！）：已经在原始对象屋子里了，直接调自己跳过门外的代理！',
                  35: '`@annotation(...)` 是实战里特别清爽的切入点写法：不想写长串包名表达式时，自定义一个注解贴哪拦哪！',
                  53: '第一次从外部调代理对象 `svc.sendCoupon()`，切面顺利打印了 `>>> 切面成功拦截`；第二次走 `svc.createAndSend()` 内部自调用，切面**一声没吭被彻底绕过了**！',
                },
                takeaway: '**怎么化解自调用失效？** 最干净的正道是**把被调方法拆到另一个独立的 Service Bean 里**（比如拆出 `CouponService.sendCoupon()` 注入调用），职责更清晰，100% 走代理！',
              },
            ],
          },
        },
        {
          id: 'c16l4-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '小王写了一个切面类 `@Aspect class TimingAspect { @Around("...") public Object log(ProceedingJoinPoint pjp) throws Throwable { pjp.proceed(); return null; } }` 并贴上了 `@Component`，业务方法本来该返回 `"SUCCESS"`，加上切面后调用方拿到的却永远是 `null`，为什么？',
            options: [
              '`@Around` 不支持有返回值的方法',
              '`TimingAspect` 里调了 `pjp.proceed()` 却没接住它的返回值往外 `return`，最后硬写了 `return null;` 把原方法的返回值给吞了！',
              '切入点表达式写错了',
              'JDK 1.8 不支持 CGLIB',
            ],
            answerIndex: 1,
            explanation: '`@Around` 握有生杀大权：调用方拿到的返回值就是你 `@Around` 方法 `return` 出去的东西！放行原方法时一定要写 `Object res = pjp.proceed(); ... return res;`！',
          },
        },
        {
          id: 'c16l4-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '给一个 `private void secretHelper()` 私有方法贴上自定义切面注解，Spring AOP（动态代理模式）也能正常拦截到它的执行。',
            answer: false,
            explanation: '拦不住！无论是 JDK 接口动态代理（接口方法全是 `public`）还是 CGLIB 子类继承代理（子类无法重写父类的 `private` 和 `final` 方法），Spring AOP 都只能拦截 **Spring Bean 上的 `public`（或包/受保护可重写）非 `final` 非 `static` 方法**，规范要求一律只对 `public` 方法做切面。',
          },
        },
        {
          id: 'c16l4-s5',
          type: 'coding',
          content: {
            exerciseId: 'c16l4-aop-around',
            task: '补全 `GuardAspect` 切面：使用 `@Around` 拦截 ` CouponService.redeem(String)` 方法。可以从 `pjp.getArgs()[0]` 取出传入的兑换码 `String code`：若 `code` 去首尾空格后为空（`code.trim().isEmpty()`），**不放行原方法**直接返回 `"BLOCKED"`；否则打印一行 `"LOG:" + code.trim()`，放行调用原方法（建议把 `code.trim()` 作为新参数传给 `pjp.proceed(new Object[]{ code.trim() })` 或原样放行）并返回结果！',
            io: `输入：一行兑换码字符串（可能含首尾空格，也可能是纯空白）
输出：若为空白则只输出 BLOCKED；否则先由切面输出 LOG:<去空白码>，再输出原方法返回的 REDEEMED:<去空白码>
样例：输入 " VIP888 " → 输出 LOG:VIP888 换行 REDEEMED:VIP888；输入 "   " → 输出 BLOCKED
约束：不修改 CouponService 代码，仅在 GuardAspect 的 @Around 中完成校验、清洗参数与日志拦截。`,
            skeleton: `package demo;

import java.util.Scanner;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.EnableAspectJAutoProxy;
import org.springframework.context.annotation.Import;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public class Main {
    @Service
    static class CouponService {
        public String redeem(String code) {
            return "REDEEMED:" + code;
        }
    }

    @Aspect
    @Component
    static class GuardAspect {
        @Around("execution(* demo.Main.CouponService.redeem(..))")
        public Object guard(ProceedingJoinPoint pjp) throws Throwable {
            // 1. 从 pjp.getArgs()[0] 取出 String 参数并 trim()
            // 2. 若为空字符串，直接返回 "BLOCKED"（不调 proceed）
            // 3. 否则打印 "LOG:" + cleaned，调用 pjp.proceed(new Object[]{cleaned}) 并返回结果
            return null;
        }
    }

    @Configuration
    @EnableAspectJAutoProxy
    @Import({CouponService.class, GuardAspect.class})
    static class AppConfig {
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String raw = scanner.hasNextLine() ? scanner.nextLine() : "";
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(AppConfig.class)) {
            CouponService svc = ctx.getBean(CouponService.class);
            System.out.println(svc.redeem(raw));
        }
    }
}`,
            hints: [
              '概念回顾：`pjp.getArgs()` 返回 `Object[]` 参数数组；`pjp.proceed(new Object[]{ cleaned })` 甚至允许切面把清洗后的新参数替换传给原方法！',
              '解题方向：`String cleaned = ((String) pjp.getArgs()[0]).trim();`，若 `cleaned.isEmpty()` 直接 `return "BLOCKED";`。',
              '关键细节：合法时先 `System.out.println("LOG:" + cleaned);`，然后 `return pjp.proceed(new Object[]{ cleaned });`。',
            ],
            tests: [
              {
                label: '带前后空格的有效兑换码',
                kind: 'normal',
                stdin: ' VIP888 \n',
                expectedStdout: 'LOG:VIP888\nREDEEMED:VIP888\n',
              },
              {
                label: '纯空白被切面直接拦截',
                kind: 'tricky',
                stdin: '   \n',
                expectedStdout: 'BLOCKED\n',
              },
              {
                label: '常规无空格兑换码',
                kind: 'edge',
                stdin: 'JAVA8\n',
                expectedStdout: 'LOG:JAVA8\nREDEEMED:JAVA8\n',
              },
            ],
            answer: `package demo;

import java.util.Scanner;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.EnableAspectJAutoProxy;
import org.springframework.context.annotation.Import;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public class Main {
    @Service
    static class CouponService {
        public String redeem(String code) {
            return "REDEEMED:" + code;
        }
    }

    @Aspect
    @Component
    static class GuardAspect {
        @Around("execution(* demo.Main.CouponService.redeem(..))")
        public Object guard(ProceedingJoinPoint pjp) throws Throwable {
            String raw = (String) pjp.getArgs()[0];
            String cleaned = raw == null ? "" : raw.trim();
            if (cleaned.isEmpty()) {
                return "BLOCKED";
            }
            System.out.println("LOG:" + cleaned);
            return pjp.proceed(new Object[]{cleaned});
        }
    }

    @Configuration
    @EnableAspectJAutoProxy
    @Import({CouponService.class, GuardAspect.class})
    static class AppConfig {
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String raw = scanner.hasNextLine() ? scanner.nextLine() : "";
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(AppConfig.class)) {
            CouponService svc = ctx.getBean(CouponService.class);
            System.out.println(svc.redeem(raw));
        }
    }
}`,
            answerWhy:
              '`CouponService` 一行代码未改，`GuardAspect` 在代理外层一举完成了空码拦截、参数 `trim` 清洗和审计日志记录，充分展现了 `@Around` 的横切威力。',
          },
        },
        {
          id: 'c16l4-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**AOP 的适用边界**：凡是跟具体某项业务无关、却要横跨几十个接口重复出现的逻辑（接口耗时监控、操作审计日志、限流鉴权、声明式事务），一律抽成切面。',
              },
              {
                kind: 'general',
                text: '**首选自定义注解切入点**：比起写容易因重构包名失效的 `execution(* a.b.c..*(..))`，定义一个 `@AuditLog` 配合 `@Around("@annotation(...)")` 指哪打哪更稳健。',
              },
              {
                kind: 'general',
                text: '**牢记代理三不拦**：自己 `new` 的不拦、`private / final / static` 方法不拦、同类内部 `this.xxx()` 自调用不拦。',
              },
              {
                kind: 'scenario',
                text: '至此 Spring 核心三驾马车（IoC 容器、DI 注入、AOP 切面）全部打通！下一章直接升级到开箱即用的 **Spring Boot 2.7 与 REST Web 接口开发**！',
              },
            ],
          },
        },
        {
          id: 'c16l4-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '@Aspect\npublic class MyAspect { ... } // 忘了贴 @Component！',
                why: '`@Aspect` 是 AspectJ 的标记，本身**不是** `@Component` 派生注解！没贴 `@Component`（也没 `@Import`）时 Spring 压根不会把它注册进容器，切面静默不工作。',
                right: '同时贴上 `@Aspect` 和 `@Component`。',
              },
              {
                wrong: '@Around("...")\npublic Object around(ProceedingJoinPoint pjp) {\n    try { return pjp.proceed(); }\n    catch (Throwable e) { log.error("err", e); return null; } // 把异常吞了！\n}',
                why: '日志切面好心办坏事把异常 `catch` 吞掉返回 `null`，结果导致外层的 `@Transactional` 事务切面和全局异常处理器全瞎了（以为方法没报错，错误提交了事务）！',
                right: '监控日志切面在 `catch` 记录耗时/状态后，**必须原样 `throw e;` 把异常继续往外抛**！',
              },
            ],
          },
        },
      ],
    },
  ],
}

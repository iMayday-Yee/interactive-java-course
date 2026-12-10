import type { Chapter } from '../../types/content'

export const chapter17: Chapter = {
  id: 'chapter-17',
  number: 17,
  title: 'Spring Boot 2.7 核心与 Web 接口开发',
  subtitle: '传统 Spring 要手动装十几个配件才能发车，Spring Boot 把它变成了出厂即配齐的整车；基于 JDK 1.8 生产黄金搭档 Spring Boot 2.7 吃透自动装配与 REST 接口开发。',
  lessons: [
    {
      id: 'c17l1',
      chapter: 17,
      title: 'Spring Boot 解决了什么痛点：Starter 与自动装配揭秘',
      summary: '揭开 @SpringBootApplication 的三合一底牌，看懂 @ConditionalOnMissingBean“你没配我兜底、你配了我让路”的聪明默契。',
      steps: [
        {
          id: 'c17l1-s1',
          type: 'goal',
          content: {
            text: '明白为什么在 JDK 1.8 项目中首选 **Spring Boot 2.7.x**，拆穿“自动装配”背后的条件注解真相，彻底告别把 Spring Boot 当黑盒的恐惧感。',
            checklist: [
              '知道 JDK 1.8 与 Spring Boot 2.7.x 的版本配套关系（Boot 3.x 强制要求 JDK 17+）',
              '说清 Starter 起步依赖、内嵌 Tomcat 与 AutoConfiguration 三大省事法宝',
              '亲手跑通 @ConditionalOnMissingBean 与 @ConditionalOnProperty 按条件装 Bean',
            ],
          },
        },
        {
          id: 'c17l1-s2',
          type: 'concept',
          content: {
            title: '从“自己买零件攒电脑”到“拆箱通电就能用”',
            paragraphs: [
              '先交代一个做 **JDK 1.8** 项目必知的版本常识：**Spring Boot 2.x 系列（最终长期稳定版为 `2.7.x`，使用 `javax.*` 标准包名）是官方支持 JDK 1.8 的黄金主力版本**；而后来发布的 Spring Boot 3.x 最低门槛直接拉到了 JDK 17。所以在所有基于 JDK 1.8 的企业级系统和课程里，标准拍档就是 **JDK 1.8 + Spring Boot 2.7**！',
              '回想传统 Spring 开发一个 Web 项目有多繁琐：你得去 Maven 里挨个挑版本互相兼容的 `spring-webmvc`、`jackson`、`tomcat` 十几个包，再写一堆配置类注册 `DispatcherServlet`、JSON 转换器、字符编码过滤器，最后打成 `.war` 包丢进外部安装的 Tomcat 里启动。**Spring Boot 并没有发明新的底层框架（底下跑的依然是第 16 章学的那个 Spring 容器！），它只干了三件极其省心的事**：',
              '1. **Starter 起步依赖套餐**：想要写 Web 接口？`pom.xml` 里只要引一个 `spring-boot-starter-web`，它自动把版本严丝合缝对齐的 Spring MVC + Jackson JSON + 内嵌 Tomcat 一揽子全拉下来！\n2. **内嵌服务器 + 可执行 Fat Jar**：Tomcat 直接嵌在你的程序里，启动入口就是一个普通的 `public static void main`，打包后敲一句 `java -jar app.jar` 直接跑起来！\n3. **自动装配（AutoConfiguration · 约定大于配置）**：主启动类头顶那张 `@SpringBootApplication` 其实是个**三合一组合便利贴**——包含 `@SpringBootConfiguration`（我本身是个配置类）+ `@ComponentScan`（自动扫描当前包及子包里的 `@Service/@Controller`）+ **`@EnableAutoConfiguration`（按类路径和配置文件自动帮你装好默认 Bean）**！',
              '自动装配为啥既能“开箱即用”，又允许你随时“自定义替换”？全部秘密就藏在 **`@ConditionalOn...`（条件注解）** 里！比如官方默认配置类上写着 `@ConditionalOnClass(ObjectMapper.class)`（发现你引了 Jackson 包我才生效）和 **`@ConditionalOnMissingBean`**（**“只要发现你自己没写这个类型的 `@Bean`，我就贴心地帮你配个默认的；一旦你自己写了 `@Bean`，我立刻闭嘴退让！”**）。捅破这层纸，自动装配根本没有任何玄学！',
            ],
            table: {
              headers: ['Spring Boot 高频条件注解', '大白话触发规则', '典型用途'],
              rows: [
                ['`@ConditionalOnClass(X.class)`', '类路径（依赖 jar）里存在 `X` 这个类时才装配', '引了 Redis 包才自动配 `RedisTemplate`，没引就不报错跳过'],
                ['**`@ConditionalOnMissingBean`**', '容器里**还没有**用户自己配的同类型 Bean 时才兜底装配', '实现“默认开箱即用 + 用户写 `@Bean` 随时覆盖”的核心法宝'],
                ['`@ConditionalOnProperty(name="...", havingValue="true")`', '配置文件里对应开关打开时才装配', '按配置开关启用定时任务、Swagger 文档或短信网关'],
              ],
            },
            note: '重要目录铁律：Spring Boot 主启动类（比如 `com.acme.shop.ShopApplication`）一定要放在**所有业务包的最顶层父包**下！因为默认 `@ComponentScan` 只往下扫它所在的包和子包（`com.acme.shop.controller`、`com.acme.shop.service`）；如果你把启动类塞进了偏僻的 `com.acme.shop.boot` 子包，旁边的 `service` 包一个都扫不到！',
          },
        },
        {
          id: 'c17l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：亲手复刻自动装配精髓——@ConditionalOnMissingBean 默认兜底与主动退让',
                code: `package demo;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

public class AutoConfigFallbackDemo {
    interface StorageClient {
        String save(String file);
    }

    @Configuration
    static class DefaultStorageAutoConfig {
        @Bean
        @ConditionalOnMissingBean(StorageClient.class)
        public StorageClient localStorage() {
            return file -> "默认本地磁盘存储:" + file;
        }
    }

    @Configuration
    static class CustomOssConfig {
        @Bean
        public StorageClient ossStorage() {
            return file -> "用户自定义阿里云OSS存储:" + file;
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx1 =
                new AnnotationConfigApplicationContext(DefaultStorageAutoConfig.class)) {
            System.out.println("没自定义时 -> " + ctx1.getBean(StorageClient.class).save("a.png"));
        }

        try (AnnotationConfigApplicationContext ctx2 = new AnnotationConfigApplicationContext(
                CustomOssConfig.class, DefaultStorageAutoConfig.class)) {
            System.out.println("有自定义时 -> " + ctx2.getBean(StorageClient.class).save("a.png"));
        }
    }
}`,
                output: '没自定义时 -> 默认本地磁盘存储:a.png\n有自定义时 -> 用户自定义阿里云OSS存储:a.png',
                lineNotes: {
                  16: '真实使用 `spring-boot-autoconfigure` 里的 `@ConditionalOnMissingBean`：只有容器里还没注册任何 `StorageClient` 时，这个默认 Bean 才生效。',
                  32: '第一次只加载自动配置：用户没配，默认本地磁盘存储稳稳顶上！',
                  37: '第二次用户先配了自己的 `CustomOssConfig`：默认配置检测到容器里已经有 `StorageClient` 了，主动礼让跳过，既不报冲突又顺滑替换！',
                },
                takeaway: '**秒懂 Spring Boot 定制套路**：想改掉 Spring Boot 默认的 Jackson 格式、线程池或连接池？自己写个同类型的 `@Bean`，官方默认配置看到 `@ConditionalOnMissingBean` 就自动给你让位了！',
              },
              {
                name: '场景 2：@ConditionalOnProperty 按配置开关动态决定装哪个组件',
                code: `package demo;

import java.util.Collections;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.MapPropertySource;

public class ConditionalPropertyDemo {
    @Configuration
    static class SmsAutoConfig {
        @Bean
        @ConditionalOnProperty(name = "sms.mock", havingValue = "true", matchIfMissing = true)
        public String mockSmsMode() {
            return "沙箱模拟发短信（不扣费）";
        }

        @Bean
        @ConditionalOnProperty(name = "sms.mock", havingValue = "false")
        public String realSmsMode() {
            return "正式运营商通道发短信";
        }
    }

    static void bootWith(String mockFlag) {
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext()) {
            ctx.getEnvironment().getPropertySources().addFirst(
                    new MapPropertySource("mem", Collections.<String, Object>singletonMap("sms.mock", mockFlag)));
            ctx.register(SmsAutoConfig.class);
            ctx.refresh();
            System.out.println("sms.mock=" + mockFlag + " -> " + ctx.getBean(String.class));
        }
    }

    public static void main(String[] args) {
        bootWith("true");
        bootWith("false");
    }
}`,
                output: 'sms.mock=true -> 沙箱模拟发短信（不扣费）\nsms.mock=false -> 正式运营商通道发短信',
                lineNotes: {
                  14: '`matchIfMissing = true` 非常贴心：就算配置文件里忘了写 `sms.mock` 这一行，默认也走安全的“沙箱模拟不扣费”模式！',
                  28: '往容器的 `Environment` 环境里塞入配置项 `sms.mock`，模拟 `application.yml` 里的开关变化。',
                },
                takeaway: '**写插件/公共模块的利器**：利用 `@ConditionalOnProperty` 可以让开发测试环境默认挂载挡板（Mock）组件，生产环境改一行配置自动切换为真实网关。',
              },
            ],
          },
        },
        {
          id: 'c17l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '`@SpringBootApplication` 注解内部最核心是由哪三个注解组合而成的？',
            options: [
              '`@Controller` + `@Service` + `@Repository`',
              '`@SpringBootConfiguration` + `@EnableAutoConfiguration` + `@ComponentScan`',
              '`@Aspect` + `@Transactional` + `@Bean`',
              '`@Value` + `@Primary` + `@Qualifier`',
            ],
            answerIndex: 1,
            explanation: '面试与实战高频必知：`@SpringBootConfiguration`（声明配置源）、`@ComponentScan`（扫你自家写的包组件）、`@EnableAutoConfiguration`（按依赖 jar 包里的自动配置清单和 `@Conditional` 条件装载第三方默认组件）。',
          },
        },
        {
          id: 'c17l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '若 Spring Boot 主启动类放在 `com.acme.order.bootstrap` 包下，而你的 `OrderController` 放在隔壁平级的 `com.acme.order.web` 包下（没额外配 `scanBasePackages`），启动后 `OrderController` 会被自动扫描注册。',
            answer: false,
            explanation: '扫不到！默认 `@ComponentScan` 只扫描主启动类所在的 `com.acme.order.bootstrap` 及其下属子包，隔壁平级的 `web` 包直接被漏掉（访问接口全报 404）！把主启动类上移到父包 `com.acme.order` 下才是标准做法。',
          },
        },
        {
          id: 'c17l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c17l1-conditional-bean',
            task: '为 `FallbackConfig` 中的默认 `Serializer` Bean 补上 `@ConditionalOnMissingBean(Serializer.class)` 注解，使其在没有用户自定义配置时输出 `"DEFAULT:" + text`，而在先加载了 `CustomJsonConfig` 时自动退让输出 `"JSON:" + text`。',
            io: `输入：一个模式词（default 或 custom）和一个数据词（如 hello）
输出：default 模式输出 DEFAULT:<数据词>；custom 模式输出 JSON:<数据词>
样例：输入 custom hello → 输出 JSON:hello
约束：在 FallbackConfig 的 @Bean 方法上使用 @ConditionalOnMissingBean(Serializer.class)。`,
            skeleton: `package demo;

import java.util.Scanner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

public class Main {
    interface Serializer {
        String encode(String text);
    }

    @Configuration
    static class CustomJsonConfig {
        @Bean
        public Serializer jsonSerializer() {
            return text -> "JSON:" + text;
        }
    }

    @Configuration
    static class FallbackConfig {
        @Bean
        // 补上条件注解：仅在容器中还没有 Serializer Bean 时才注册此默认实现
        public Serializer defaultSerializer() {
            return text -> "DEFAULT:" + text;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String mode = scanner.next();
        String payload = scanner.next();

        try (AnnotationConfigApplicationContext ctx = "custom".equals(mode)
                ? new AnnotationConfigApplicationContext(CustomJsonConfig.class, FallbackConfig.class)
                : new AnnotationConfigApplicationContext(FallbackConfig.class)) {
            System.out.println(ctx.getBean(Serializer.class).encode(payload));
        }
    }
}`,
            hints: [
              '概念回顾：如果不加 `@ConditionalOnMissingBean`，在 `custom` 分支同时加载两个配置类时会注册两个 `Serializer` 导致 `ctx.getBean(Serializer.class)` 抛 `NoUniqueBeanDefinitionException`！',
              '解题方向：在 `defaultSerializer()` 的 `@Bean` 下面加上 `@ConditionalOnMissingBean(Serializer.class)`。',
              '关键 API：`@ConditionalOnMissingBean(Serializer.class)`。',
            ],
            tests: [
              {
                label: '使用用户自定义配置覆盖',
                kind: 'normal',
                stdin: 'custom hello\n',
                expectedStdout: 'JSON:hello\n',
              },
              {
                label: '无自定义时启用默认兜底',
                kind: 'tricky',
                stdin: 'default world\n',
                expectedStdout: 'DEFAULT:world\n',
              },
              {
                label: '边界短文本',
                kind: 'edge',
                stdin: 'custom ok\n',
                expectedStdout: 'JSON:ok\n',
              },
            ],
            answer: `package demo;

import java.util.Scanner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

public class Main {
    interface Serializer {
        String encode(String text);
    }

    @Configuration
    static class CustomJsonConfig {
        @Bean
        public Serializer jsonSerializer() {
            return text -> "JSON:" + text;
        }
    }

    @Configuration
    static class FallbackConfig {
        @Bean
        @ConditionalOnMissingBean(Serializer.class)
        public Serializer defaultSerializer() {
            return text -> "DEFAULT:" + text;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String mode = scanner.next();
        String payload = scanner.next();

        try (AnnotationConfigApplicationContext ctx = "custom".equals(mode)
                ? new AnnotationConfigApplicationContext(CustomJsonConfig.class, FallbackConfig.class)
                : new AnnotationConfigApplicationContext(FallbackConfig.class)) {
            System.out.println(ctx.getBean(Serializer.class).encode(payload));
        }
    }
}`,
            answerWhy:
              '`@ConditionalOnMissingBean(Serializer.class)` 让 `FallbackConfig` 具备了 Spring Boot 自动配置类的标准礼仪：缺省时兜底服务，用户提供 `CustomJsonConfig` 时自动让位，保证容器中始终只有唯一生效的 `Serializer`。',
          },
        },
        {
          id: 'c17l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**JDK 1.8 版本锚点**：生产与学习在 JDK 1.8 上统一选用 **Spring Boot 2.7.x**（对应 Spring 5.3 + `javax.*` 命名空间）。',
              },
              {
                kind: 'general',
                text: '**三大提效支柱**：`spring-boot-starter-*` 管依赖版本对齐、内嵌容器管一键 `java -jar` 部署、`@EnableAutoConfiguration` + `@Conditional` 管零样板默认配置。',
              },
              {
                kind: 'general',
                text: '**主类放根包顶层**：把 `@SpringBootApplication` 启动类放在项目基础包最上层，确保所有 `controller / service / repository` 子包都在默认扫描半径内。',
              },
              {
                kind: 'scenario',
                text: '存储客户端与短信沙箱开关演示了 Spring Boot 自动配置“按条件装配、有自定义即退让”的全部核心机制。',
              },
            ],
          },
        },
        {
          id: 'c17l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '// 在 JDK 1.8 的 Maven pom.xml 里写：\n<parent>\n    <groupId>org.springframework.boot</groupId>\n    <artifactId>spring-boot-starter-parent</artifactId>\n    <version>3.2.0</version>\n</parent>',
                why: 'Spring Boot 3.x 编译出的字节码版本号是 `61.0`（Java 17），在 JDK 1.8（`52.0`）下一编译就会报 `UnsupportedClassVersionError`！',
                right: 'JDK 1.8 项目使用 `<version>2.7.18</version>`。',
              },
              {
                wrong: '引了 spring-boot-starter-jdbc 却还没在配置文件里填数据库 URL，结果一启动就报错挂掉！',
                why: '自动装配看到类路径里有 `DataSource` 相关类就会自动尝试初始化数据源，找不到数据库连接串自然启动报错。',
                right: '赶紧配好 `spring.datasource.url`，或者暂时还没用到数据库时先从 `pom.xml` 删掉该 starter（或用 `exclude = DataSourceAutoConfiguration.class` 临时排除）。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c17l2',
      chapter: 17,
      title: '配置管理：application.yml、@Value 与 @ConfigurationProperties',
      summary: '严禁把数据库密码、超时阈值写死在 Java 源码里！零散一两个值用 @Value("${key:默认值}")，成套模块配置用类型安全的配置绑定。',
      steps: [
        {
          id: 'c17l2-s1',
          type: 'goal',
          content: {
            text: '熟练读写 `application.yml` 层级配置，掌握 `@Value("${...:默认值}")` 防启动崩溃技巧，以及把一整组配置优雅映射成强类型 Java 对象的 `Binder / @ConfigurationProperties`。',
            checklist: [
              '掌握 YAML 语法铁律：缩进只用空格不用 Tab，冒号后面必须跟一个空格',
              '养成给 @Value("${key:fallback}") 顺手写冒号默认值的保命习惯',
              '知道松散绑定（max-retry 自动映射进 maxRetry 字段）与多环境 profile 的用法',
            ],
          },
        },
        {
          id: 'c17l2-s2',
          type: 'concept',
          content: {
            title: '把易变参数抽到代码外面：YAML、@Value 与批量绑定',
            paragraphs: [
              '端口号、第三方接口地址、重试次数、开关阈值在不同环境（本地开发 `dev`、测试服 `test`、线上生产 `prod`）各不相同，绝对不能硬写死在 `.java` 里重新编译。Spring Boot 默认启动时会自动去 `src/main/resources/` 目录下加载 **`application.properties`** 或层级更清爽的 **`application.yml`**（注意 YAML 两条军规：**① 只准用空格缩进，严禁敲 Tab；② `key: value` 的冒号后面必须留一个空格**！）。',
              '把配置读进 Java 代码有两种主流姿势：\n① **读零散的一两个值——用 `@Value("${配置键:默认值}")`**：比如 `@Value("${pay.timeout-ms:3000}") private int timeoutMs;`。**强烈建议永远带上冒号 `:` 后面的默认值**——万一运维上线漏配了这个新键，没写默认值的 `@Value("${pay.timeout-ms}")` 会直接导致整个服务启动崩溃（`IllegalArgumentException: Could not resolve placeholder`），带了 `:3000` 就能稳稳按默认值跑起来！',
              '② **读成套的一组模块配置——用 `@ConfigurationProperties(prefix = "pay")`**（底层由 Spring Boot 的 **`Binder`** 引擎驱动）：专门建一个带 `getter/setter` 的 `PayProperties` 类，它能把 `pay.gateway-url`、`pay.max-retry`、`pay.allow-channels`（甚至是 `List` 和 `Map`！）一次性做**松散绑定**（自动把短横线 `max-retry` 对应到驼峰字段 `maxRetry`）并自动转换类型！',
              '多环境切换也极简单：准备 `application-dev.yml` 和 `application-prod.yml`，启动时传参数 `--spring.profiles.active=prod`（或在主配置写 `spring.profiles.active: dev`），就能一键切换整套环境参数！',
            ],
            table: {
              headers: ['对比项', '@Value("${prefix.key:default}")', '@ConfigurationProperties(prefix = "prefix")'],
              rows: [
                ['适合场景', '偶尔读取 1~2 个零散开关或单值', '成套的模块配置（3 个以上字段，或含 `List / Map` 嵌套对象）'],
                ['松散命名支持 (`max-retry` → `maxRetry`)', '不支持，括号里名字必须一字不差', '**支持！** 短横线、下划线、驼峰自动对齐'],
                ['复杂集合 / 嵌套子对象', '很难直接注入复杂对象结构', '**原生支持** `List<String>`、`Map<String, Integer>`、嵌套子类'],
                ['缺失配置项时的表现', '没写 `:默认值` 时启动直接报错崩溃', '字段保持 Java 默认值（或类里写的初始值），温和安全'],
              ],
            },
            note: '配置优先级常识：命令行启动参数（`java -jar app.jar --server.port=9090`）和操作系统环境变量的优先级**高于**打在 jar 包里面的 `application.yml`！所以线上敏感数据库密码通常通过环境变量或配置中心注入，绝不明文提交进 Git 仓库。',
          },
        },
        {
          id: 'c17l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：@Value("${key:默认值}") 读取环境配置与安全兜底',
                code: `package demo;

import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.core.env.MapPropertySource;
import org.springframework.stereotype.Component;

public class ValueInjectDemo {
    @Component
    static class ApiClient {
        private final String baseUrl;
        private final int timeoutMs;

        public ApiClient(
                @Value("\${api.base-url}") String baseUrl,
                @Value("\${api.timeout-ms:2500}") int timeoutMs) {
            this.baseUrl = baseUrl;
            this.timeoutMs = timeoutMs;
        }

        public String info() {
            return baseUrl + " (timeout=" + timeoutMs + "ms)";
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext()) {
            Map<String, Object> props = new HashMap<>();
            props.put("api.base-url", "https://pay.internal");
            ctx.getEnvironment().getPropertySources().addFirst(new MapPropertySource("yml", props));
            ctx.register(ApiClient.class);
            ctx.refresh();

            System.out.println(ctx.getBean(ApiClient.class).info());
        }
    }
}`,
                output: 'https://pay.internal (timeout=2500ms)',
                lineNotes: {
                  17: '`@Value` 同样支持直接贴在构造器参数上，继续保持 `final` 字段的好习惯！',
                  18: '配置里故意没填 `api.timeout-ms`，靠冒号后的 `:2500` 平稳回退并自动转成了 `int` 类型 `2500`。',
                },
                takeaway: '**生产保命细节**：凡是新加的 `@Value` 开关，随手补上 `:默认值`，永远不会因为某个环境漏刷配置导致服务启动失败。',
              },
              {
                name: '场景 2：真实解析 YAML 文本并用 Spring Boot Binder 松散绑定强类型配置类',
                code: `package demo;

import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.PropertySource;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.core.io.ByteArrayResource;

public class YamlBinderDemo {
    public static class MailProps {
        private String smtpHost;
        private int maxRetry = 3;
        private List<String> admins;

        public String getSmtpHost() { return smtpHost; }
        public void setSmtpHost(String smtpHost) { this.smtpHost = smtpHost; }
        public int getMaxRetry() { return maxRetry; }
        public void setMaxRetry(int maxRetry) { this.maxRetry = maxRetry; }
        public List<String> getAdmins() { return admins; }
        public void setAdmins(List<String> admins) { this.admins = admins; }
    }

    public static void main(String[] args) throws Exception {
        String yaml = "mail:\\n"
                + "  smtp-host: smtp.jdk8.org\\n"
                + "  max-retry: 5\\n"
                + "  admins:\\n"
                + "    - ada@jdk8.org\\n"
                + "    - bob@jdk8.org\\n";

        StandardEnvironment env = new StandardEnvironment();
        List<PropertySource<?>> sources = new YamlPropertySourceLoader()
                .load("application.yml", new ByteArrayResource(yaml.getBytes(StandardCharsets.UTF_8)));
        env.getPropertySources().addFirst(sources.get(0));

        MailProps bound = Binder.get(env).bind("mail", MailProps.class).get();
        System.out.println(bound.getSmtpHost() + " retry=" + bound.getMaxRetry() + " admins=" + bound.getAdmins());
    }
}`,
                output: 'smtp.jdk8.org retry=5 admins=[ada@jdk8.org, bob@jdk8.org]',
                lineNotes: {
                  17: '**必看细节**：`@ConfigurationProperties` / `Binder` 给普通 Java 类塞值靠的是调用标准的 **`public setXxx(...)` 方法**，忘了生成 `setter` 字段就会一直是空！',
                  27: 'YAML 里写的是烤串命名 `smtp-host` 和 `max-retry`，`Binder` 自动松散匹配上了驼峰字段 `smtpHost` 和 `maxRetry`！',
                  30: 'YAML 里的 `- 元素` 列表也被自动绑定成了 `List<String> admins`！',
                },
                takeaway: '**看清底层引擎**：你在 Spring Boot 项目里贴 `@ConfigurationProperties(prefix = "mail")`，框架启动时在背后调的正是这段 `YamlPropertySourceLoader` + `Binder.get(env).bind(...)`！',
              },
            ],
          },
        },
        {
          id: 'c17l2-s4',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '在 `@Value("${order.expire-minutes:15}") private int expireMinutes;` 中，如果 `application.yml` 里完全没有配置 `order.expire-minutes` 这一项，容器启动后 `expireMinutes` 的值是多少？',
            answers: ['15'],
            placeholder: '填写整数',
            explanation: '`${键名:默认值}` 中冒号 `:` 右边的 `15` 就是占位符未找到时的回退默认值，Spring 会自动将 `"15"` 转换为 `int` 类型的 `15`。',
          },
        },
        {
          id: 'c17l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '某同学新建了一个 `@Component @ConfigurationProperties(prefix = "oss") public class OssProps { private String bucketName; }`，并在 `application.yml` 正确写了 `oss.bucket-name: my-imgs`，结果运行时 `getBucketName()` 拿到的却是 `null`，最常见的原因是什么？',
            options: [
              'YAML 不支持短横线 `bucket-name`',
              '`OssProps` 类里只写了 `getter`，**忘了写 `public void setBucketName(String bucketName)` 的 `setter` 方法**！',
              'JDK 1.8 不支持 `@ConfigurationProperties`',
              '`bucketName` 必须声明为 `static`',
            ],
            answerIndex: 1,
            explanation: '几乎每个写 Spring Boot 的人都栽过一次！基于 JavaBean 属性绑定的 `@ConfigurationProperties` 默认必须通过 **`public setter`** 写入属性值（除非显式配了 `@ConstructorBinding`）。',
          },
        },
        {
          id: 'c17l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c17l2-config-bind',
            task: '为 `ServiceInfo` 的构造器参数补全 `@Value` 注入：读取 `app.name`（默认值为 `"demo-app"`）和 `app.max-conn`（默认值为 `50`），使得传入配置或配置为空时都能正确输出 `<name>:<maxConn>`。',
            io: `输入：两行，第一行为 app.name 配置值（若输入 - 表示未配置该项），第二行为 app.max-conn 配置值（若输入 - 表示未配置该项）
输出：<name>:<maxConn>
样例：输入 order-svc 和 200 → 输出 order-svc:200；输入 - 和 - → 输出 demo-app:50
约束：使用 @Value("\${key:default}") 语法完成配置读取与默认值回退。`,
            skeleton: `package demo;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.core.env.MapPropertySource;
import org.springframework.stereotype.Component;

public class Main {
    @Component
    static class ServiceInfo {
        private final String name;
        private final int maxConn;

        // 为两个参数添加 @Value 注解：app.name 默认 demo-app，app.max-conn 默认 50
        public ServiceInfo(String name, int maxConn) {
            this.name = name;
            this.maxConn = maxConn;
        }

        public String summary() {
            return name + ":" + maxConn;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String rawName = scanner.next();
        String rawMax = scanner.next();

        Map<String, Object> map = new HashMap<>();
        if (!"-".equals(rawName)) {
            map.put("app.name", rawName);
        }
        if (!"-".equals(rawMax)) {
            map.put("app.max-conn", rawMax);
        }

        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext()) {
            ctx.getEnvironment().getPropertySources().addFirst(new MapPropertySource("test", map));
            ctx.register(ServiceInfo.class);
            ctx.refresh();
            System.out.println(ctx.getBean(ServiceInfo.class).summary());
        }
    }
}`,
            hints: [
              '概念回顾：`@Value("${键名:默认值}")` 在 `Environment` 中找不到该键时会自动采用冒号后的默认值，并支持把数字文本自动转为 `int`。',
              '解题方向：第一个参数加 `@Value("${app.name:demo-app}")`，第二个参数加 `@Value("${app.max-conn:50}")`。',
              '关键检查：注意键名中间的短横线 `app.max-conn` 不要拼错成驼峰。',
            ],
            tests: [
              {
                label: '两项均显式配置',
                kind: 'normal',
                stdin: 'order-svc\n200\n',
                expectedStdout: 'order-svc:200\n',
              },
              {
                label: '两项均未配置（触发默认值）',
                kind: 'edge',
                stdin: '-\n-\n',
                expectedStdout: 'demo-app:50\n',
              },
              {
                label: '只配名字、连接数走默认',
                kind: 'tricky',
                stdin: 'pay-api\n-\n',
                expectedStdout: 'pay-api:50\n',
              },
            ],
            answer: `package demo;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.core.env.MapPropertySource;
import org.springframework.stereotype.Component;

public class Main {
    @Component
    static class ServiceInfo {
        private final String name;
        private final int maxConn;

        public ServiceInfo(
                @Value("\${app.name:demo-app}") String name,
                @Value("\${app.max-conn:50}") int maxConn) {
            this.name = name;
            this.maxConn = maxConn;
        }

        public String summary() {
            return name + ":" + maxConn;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String rawName = scanner.next();
        String rawMax = scanner.next();

        Map<String, Object> map = new HashMap<>();
        if (!"-".equals(rawName)) {
            map.put("app.name", rawName);
        }
        if (!"-".equals(rawMax)) {
            map.put("app.max-conn", rawMax);
        }

        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext()) {
            ctx.getEnvironment().getPropertySources().addFirst(new MapPropertySource("test", map));
            ctx.register(ServiceInfo.class);
            ctx.refresh();
            System.out.println(ctx.getBean(ServiceInfo.class).summary());
        }
    }
}`,
            answerWhy:
              '`@Value` 占位符语法直接从容器 `Environment` 中提取属性值并自动转型为 `String` 与 `int`，当对应键缺失时无缝回退至 `:demo-app` 与 `:50`。',
          },
        },
        {
          id: 'c17l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**单值 @Value，成组 @ConfigurationProperties**：一两个开关用 `@Value("${k:default}")`；三五个以上关联配置建专用 `*Properties` 类（记得配齐 `getter / setter`！）。',
              },
              {
                kind: 'general',
                text: '**YAML 格式防坑两点**：严禁用 Tab 缩进（IDE 默认会自动转空格）、冒号后必须加空格 `port: 8080`（写成 `port:8080` 会被当成一整坨字符串！）。',
              },
              {
                kind: 'general',
                text: '**密码密钥不进代码库**：生产数据库密码、JWT 密钥通过部署机器环境变量（如 `SPRING_DATASOURCE_PASSWORD` 会自动映射到 `spring.datasource.password`！）传入。',
              },
              {
                kind: 'scenario',
                text: '`ApiClient` 与 `MailProps` 分别展示了单值回退注入与 YAML 多层级结构强类型绑定的标准做法。',
              },
            ],
          },
        },
        {
          id: 'c17l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '# application.yml 里写：\nserver:\n  port:8080',
                why: '`port:` 冒号后面漏了空格！YAML 解析器把整行 `"port:8080"` 当成了普通文本而不是键值对，端口配置完全没生效！',
                right: 'server:\n  port: 8080',
              },
              {
                wrong: '# application.properties 里写了：\nuser.username=my_db_user\n// Java 里读 @Value("${user.name}") 以为写错了，结果读出来居然是你的操作系统电脑用户名 "yu"！',
                why: '经典乌龙！JVM 系统属性里本来就自带 `user.name`（当前操作系统登录用户名），且它的优先级比 `application.properties` 高！',
                right: '自定义业务配置永远带上专属前缀（比如 `app.admin-name`），绝不要用 `user.name`、`os.name`、`java.home` 这类系统保留名！',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c17l3',
      chapter: 17,
      title: '用 Spring MVC 写 REST 接口：路由映射与三种接参姿势',
      summary: '前台总调度 DispatcherServlet 帮你接 HTTP 请求，Jackson 帮你自动把 Java 对象和 JSON 互转；你只管认准 @PathVariable、@RequestParam、@RequestBody 三张接参标签。',
      steps: [
        {
          id: 'c17l3-s1',
          type: 'goal',
          content: {
            text: '看清一个 HTTP 请求走进 Spring Boot 到返回 JSON 的完整旅程，熟练使用 `@RestController` + `@GetMapping / @PostMapping` 以及三种接参注解写出地道 REST 接口，并用 `MockMvc` 真实发请求验证。',
            checklist: [
              '明白 @RestController = @Controller + @ResponseBody（返回值直接转 JSON）',
              '一眼分清路径变量(@PathVariable)、URL 查询参数(@RequestParam)、请求体 JSON(@RequestBody)',
              '记住 Jackson 序列化/反序列化普通 Java 对象依赖无参构造器与 public getter/setter',
            ],
          },
        },
        {
          id: 'c17l3-s2',
          type: 'concept',
          content: {
            title: '一条 HTTP 请求是怎么变成 Java 方法参数、又变回 JSON 的？',
            paragraphs: [
              '如果你在 Go 里写过 `Gin` 或标准库 `net/http`，每次接请求都要自己从 `r.URL.Query()` 抠字符串转数字、自己调 `json.NewDecoder(r.Body).Decode(&req)`、最后再调 `json.Marshal` 写回响应流。在 Spring Boot Web（底层是 **Spring MVC**）里，这些脏活累活全被站在大门口的总调度员 **`DispatcherServlet`** 和内置的 **Jackson JSON 引擎**全包了！',
              '你写一个接口类只需在头顶贴 **`@RestController`**（它等价于老式的 `@Controller` + `@ResponseBody`——意思是：“我每个方法 return 出来的 Java 对象别拿去找 HTML 网页模板了，直接让 Jackson 序列化成 JSON 字符串写回 HTTP 响应体！”）。',
              '接着在方法上贴 HTTP 动词路由：`@GetMapping("/books/{id}")`（查）、`@PostMapping("/books")`（增）、`@PutMapping`（改）、`@DeleteMapping`（删）。至于前端从不同位置传过来的参数，对号入座贴下面**三张标签**就行：',
            ],
            table: {
              headers: ['前端传参位置与长相', '贴哪张参数注解', '代码示例'],
              rows: [
                ['嵌在 URL 路径花括号里：`/books/42`', '**`@PathVariable`**', '`@GetMapping("/books/{id}") Book get(@PathVariable long id)`'],
                ['挂在 URL 问号后面：`/books?keyword=java&page=1`', '**`@RequestParam`**', '`List<Book> search(@RequestParam String keyword, @RequestParam(defaultValue = "1") int page)`'],
                ['放在 POST/PUT 请求体里的 JSON：`{"title":"Java8","price":59}`', '**`@RequestBody`**', '`@PostMapping("/books") Book create(@RequestBody CreateBookReq req)`'],
              ],
            },
            note: '**Jackson 转 JSON 的两个必记规矩**：用来接 `@RequestBody` 或做返回值的普通 Java 类（DTO / VO），① 必须有**无参构造器**（不手写有参构造器时默认就有；写了有参构造器记得把无参构造器也补上！）；② 字段必须有 **`public` 的 `getXxx / setXxx` 方法**（或者简化演示时字段标 `public`），否则 Jackson 看不见私有字段，转出来的 JSON 会是空的 `{}` 或报序列化错误！',
          },
        },
        {
          id: 'c17l3-s3',
          type: 'example',
          content: {
            intro: '下面用 Spring 官方测试神器 `MockMvc` 在内存里直接向 `DispatcherServlet` 发起真实 HTTP 请求（无需占用本机网卡端口，经过 100% 真实的路由匹配与 Jackson JSON 转换）！',
            scenarios: [
              {
                name: '场景 1：@GetMapping 同时接 @PathVariable 路径参数与 @RequestParam 查询参数',
                code: `package demo;

import java.nio.charset.StandardCharsets;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

public class RestGetDemo {
    public static class BookView {
        public long id;
        public String title;
        public String lang;

        public BookView(long id, String title, String lang) {
            this.id = id;
            this.title = title;
            this.lang = lang;
        }
    }

    @RestController
    @RequestMapping("/api/books")
    static class BookController {
        @GetMapping("/{id}")
        public BookView detail(
                @PathVariable long id,
                @RequestParam(defaultValue = "zh") String lang) {
            return new BookView(id, "JDK1.8实战", lang);
        }
    }

    public static void main(String[] args) throws Exception {
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new BookController()).build();

        String r1 = mvc.perform(get("/api/books/101"))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        String r2 = mvc.perform(get("/api/books/101").param("lang", "en"))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        System.out.println(r1);
        System.out.println(r2);
    }
}`,
                output: '{"id":101,"title":"JDK1.8实战","lang":"zh"}\n{"id":101,"title":"JDK1.8实战","lang":"en"}',
                lineNotes: {
                  24: '类头上的 `@RequestMapping("/api/books")` 提取公共前缀，下面的 `@GetMapping("/{id}")` 自动拼成完整路径 `/api/books/{id}`。',
                  28: '`@PathVariable long id` 自动把 URL 里的 `"101"` 提取并转成 `long` 类型的 `101`。',
                  29: '`@RequestParam(defaultValue = "zh")`：前端没传 `?lang=...` 时自动填 `"zh"`，而且带了 `defaultValue` 后参数自动变为非必传，绝不会报 400 缺参错！',
                  30: '直接返回 `BookView` 对象，Jackson 自动把它序列化成标准 JSON 字符串！',
                },
                takeaway: '**分页查询标配写法**：`@RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size`，一行省掉所有判空与默认值代码。',
              },
              {
                name: '场景 2：@PostMapping + @RequestBody 接收前端发来的 JSON 对象并返回结果',
                code: `package demo;

import java.nio.charset.StandardCharsets;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class RestPostJsonDemo {
    public static class CreateOrderReq {
        private String sku;
        private int qty;

        public String getSku() { return sku; }
        public void setSku(String sku) { this.sku = sku; }
        public int getQty() { return qty; }
        public void setQty(int qty) { this.qty = qty; }
    }

    public static class OrderResp {
        private final String orderNo;
        private final int totalPrice;

        public OrderResp(String orderNo, int totalPrice) {
            this.orderNo = orderNo;
            this.totalPrice = totalPrice;
        }

        public String getOrderNo() { return orderNo; }
        public int getTotalPrice() { return totalPrice; }
    }

    @RestController
    static class OrderController {
        @PostMapping("/api/orders")
        public OrderResp create(@RequestBody CreateOrderReq req) {
            return new OrderResp("ORD-" + req.getSku(), req.getQty() * 99);
        }
    }

    public static void main(String[] args) throws Exception {
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new OrderController()).build();
        String resp = mvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\\"sku\\":\\"KB87\\",\\"qty\\":2}"))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        System.out.println(resp);
    }
}`,
                output: '{"orderNo":"ORD-KB87","totalPrice":198}',
                lineNotes: {
                  12: '`CreateOrderReq` 保留默认无参构造器并提供 `getter/setter`，Jackson 读取请求 JSON 时自动实例化并填充 `sku` 和 `qty`。',
                  38: '**极其关键的 `@RequestBody`**：如果漏写了 `@RequestBody`，Spring MVC 会以为前端传的是老式表单 `key=val`，结果从 JSON 请求体里啥也读不到（字段全是 `null` 和 `0`）！',
                  46: '前端发 JSON 时请求头必须带上 `Content-Type: application/json`，否则 Spring MVC 会回一个 `HTTP 415 Unsupported Media Type`。',
                },
                takeaway: '**排错秒查表**：调接口报 `404` 查路径拼写和包扫描；报 `405` 查 GET/POST 方法用反了；报 `400` 查缺必传参数或 JSON 格式写歪了；报 `415` 查忘了带 `Content-Type: application/json` 请求头！',
              },
            ],
          },
        },
        {
          id: 'c17l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '前端用 `POST /api/users` 发送了请求头 `Content-Type: application/json` 和请求体 `{"name":"Ada","age":20}`，后端方法写成了 `@PostMapping("/api/users") public void save(UserDTO dto)`（参数前面**忘了加 `@RequestBody`**），会发生什么？',
            options: [
              'Spring 自动猜到是 JSON，照常填好 `"Ada"` 和 `20`',
              '不会报 500，但 Spring 按普通 URL/表单参数去绑定，结果进了方法一看 `dto.getName()` 是 **`null`**、`dto.getAge()` 是 **`0`**！',
              '编译直接报错',
              '返回 HTTP 404',
            ],
            answerIndex: 1,
            explanation: '前后端联调最经典的高频现场！不写 `@RequestBody` 时 Spring MVC 默认按 URL 查询串/表单（`ModelAttribute`）解析，完全不读 JSON Body，导致拿到的对象字段全空！接 JSON 请求体**必贴 `@RequestBody`**，且一个方法最多只能有一个 `@RequestBody` 参数。',
          },
        },
        {
          id: 'c17l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '`@RestController` 其实是 `@Controller` 与哪一个注解的组合简写（写出以 `@` 开头的注解名）？',
            answers: ['@ResponseBody', 'ResponseBody'],
            placeholder: '例如：@Xxx',
            explanation: '`@RestController = @Controller + @ResponseBody`。如果在老项目里只贴了 `@Controller` 却忘了贴 `@ResponseBody`，方法返回字符串 `"ok"` 时 Spring 会去找名叫 `ok.html/ok.jsp` 的网页视图，直接报 404！',
          },
        },
        {
          id: 'c17l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c17l3-rest-controller',
            task: '补全 `CalcController` 的两个 REST 接口：① `GET /calc/{base}?mul=倍数`（`mul` 默认值为 `1`），返回 `ResultDTO(base * mul)`；② `POST /calc/add`，用 `@RequestBody` 接收 `AddReq{ a, b }` JSON，返回 `ResultDTO(a + b)`。',
            io: `输入：由测试驱动传入请求类型（GET 路径+可选查询参数，或 POST JSON 字符串）
输出：MockMvc 请求接口返回的 JSON 字符串，形如 {"result":30}
样例：输入 "GET /calc/10 3" → 请求 /calc/10?mul=3 → 输出 {"result":30}；输入 "POST {\"a\":7,\"b\":8}" → 输出 {"result":15}
约束：在 CalcController 上使用 @RestController、@GetMapping、@PostMapping、@PathVariable、@RequestParam、@RequestBody。`,
            skeleton: `package demo;

import java.nio.charset.StandardCharsets;
import java.util.Scanner;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class Main {
    public static class AddReq {
        public int a;
        public int b;
    }

    public static class ResultDTO {
        public int result;

        public ResultDTO(int result) {
            this.result = result;
        }
    }

    @RestController
    static class CalcController {
        // 1. 实现 @GetMapping("/calc/{base}")：提取路径变量 base 与默认值为 "1" 的查询参数 mul，返回 new ResultDTO(base * mul)

        // 2. 实现 @PostMapping("/calc/add")：用 @RequestBody 接收 AddReq，返回 new ResultDTO(req.a + req.b)
    }

    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        String verb = scanner.next();
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new CalcController()).build();

        MockHttpServletRequestBuilder builder;
        if ("GET".equals(verb)) {
            String path = scanner.next();
            String mul = scanner.next();
            builder = "-".equals(mul) ? get(path) : get(path).param("mul", mul);
        } else {
            String json = scanner.nextLine().trim();
            builder = post("/calc/add").contentType(MediaType.APPLICATION_JSON).content(json);
        }

        String body = mvc.perform(builder).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        System.out.println(body);
    }
}`,
            hints: [
              '概念回顾：路径中的 `{base}` 用 `@PathVariable int base` 接收；URL 问号参数用 `@RequestParam(defaultValue = "1") int mul` 接收。',
              '解题方向：第二个接口贴 `@PostMapping("/calc/add")`，参数写 `@RequestBody AddReq req`，返回 `new ResultDTO(req.a + req.b)`。',
              '关键检查：确认两个接口方法都是 `public` 且返回类型是 `ResultDTO`。',
            ],
            tests: [
              {
                label: 'GET 带路径变量与查询参数',
                kind: 'normal',
                stdin: 'GET /calc/10 3\n',
                expectedStdout: '{"result":30}\n',
              },
              {
                label: 'GET 省略 mul 触发 defaultValue=1',
                kind: 'edge',
                stdin: 'GET /calc/42 -\n',
                expectedStdout: '{"result":42}\n',
              },
              {
                label: 'POST JSON 请求体求和',
                kind: 'tricky',
                stdin: 'POST {"a":7,"b":-2}\n',
                expectedStdout: '{"result":5}\n',
              },
            ],
            answer: `package demo;

import java.nio.charset.StandardCharsets;
import java.util.Scanner;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class Main {
    public static class AddReq {
        public int a;
        public int b;
    }

    public static class ResultDTO {
        public int result;

        public ResultDTO(int result) {
            this.result = result;
        }
    }

    @RestController
    static class CalcController {
        @GetMapping("/calc/{base}")
        public ResultDTO multiply(
                @PathVariable int base,
                @RequestParam(defaultValue = "1") int mul) {
            return new ResultDTO(base * mul);
        }

        @PostMapping("/calc/add")
        public ResultDTO add(@RequestBody AddReq req) {
            return new ResultDTO(req.a + req.b);
        }
    }

    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        String verb = scanner.next();
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new CalcController()).build();

        MockHttpServletRequestBuilder builder;
        if ("GET".equals(verb)) {
            String path = scanner.next();
            String mul = scanner.next();
            builder = "-".equals(mul) ? get(path) : get(path).param("mul", mul);
        } else {
            String json = scanner.nextLine().trim();
            builder = post("/calc/add").contentType(MediaType.APPLICATION_JSON).content(json);
        }

        String body = mvc.perform(builder).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        System.out.println(body);
    }
}`,
            answerWhy:
              '`DispatcherServlet` 自动完成了路径模板提取、查询参数缺省值填充、`@RequestBody` JSON 反序列化以及返回值 `ResultDTO` 到 `{"result":...}` 的序列化。',
          },
        },
        {
          id: 'c17l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**三张接参标签口诀**：路径里抠 ID 用 **`@PathVariable`**，问号后拿筛选分页用 **`@RequestParam`**，POST 收整块 JSON 用 **`@RequestBody`**。',
              },
              {
                kind: 'general',
                text: '**DTO 序列化准备**：出入参 DTO 保持标准无参构造器 + `public getter / setter`，不要在 DTO 里写双向循环引用防止 Jackson 无限递归爆栈。',
              },
              {
                kind: 'general',
                text: '**善用 MockMvc 极速自测**：不用每次改一行代码都苦等全工程重启点 Postman，用 `MockMvc` 在单元测试里半秒就能测完所有接口分支。',
              },
              {
                kind: 'scenario',
                text: '图书详情查询与订单创建接口完整走通了 GET 查询与 POST JSON 交互的标准范式。',
              },
            ],
          },
        },
        {
          id: 'c17l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '@GetMapping("/search")\npublic List<Item> search(@RequestBody SearchFilter filter) // 用 GET 发 @RequestBody！',
                why: '按照 HTTP 规范与绝大多数网关/浏览器/Nginx 代理的行为，**GET 请求不应该携带请求体 Body**（很多网关会直接丢弃 GET 的 Body 导致报错）！',
                right: 'GET 查询用 `@RequestParam`（或无注解查询对象绑定）；复杂多条件大 JSON 查询改用 `@PostMapping("/search")` + `@RequestBody`。',
              },
              {
                wrong: '把 JS 前端要读的 19 位雪花算法长整型 ID（`Long id = 1729384756102938475L`）直接按 JSON 数字返回给前端。',
                why: 'JavaScript 的 `Number` 最大安全整数只有 53 位（约 16 位十进制 `9007199254740991`），19 位 `Long` 传到浏览器末尾几位会被四舍五入篡改成 `000` 查错人！',
                right: '超过 16 位的 `Long` ID 返回给前端时加 `@JsonSerialize(using = ToStringSerializer.class)` 转成 JSON 字符串传！',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c17l4',
      chapter: 17,
      title: '统一响应结构与全局异常处理：告别满屏 try-catch',
      summary: '所有接口统一返回 Result<T>{ code, msg, data } 信封；业务不顺直接 throw BizException，交给 @RestControllerAdvice 全局兜底转成规范 JSON。',
      steps: [
        {
          id: 'c17l4-s1',
          type: 'goal',
          content: {
            text: '学会真实企业项目最标配的两件基础设施：**统一响应封装 `ApiResult<T>`** 与 **`@RestControllerAdvice` + `@ExceptionHandler` 全局异常拦截**，让 Controller 和 Service 代码干净得没有一处多余的 `try-catch`。',
            checklist: [
              '设计带静态工厂方法 ok(data) / fail(code, msg) 的泛型统一响应类',
              '定义携带业务错误码的 BizException extends RuntimeException',
              '用 @RestControllerAdvice 分级拦截业务异常与未知系统异常（绝不把内部堆栈漏给外部）',
            ],
          },
        },
        {
          id: 'c17l4-s2',
          type: 'concept',
          content: {
            title: '为什么正规项目的 Controller 里几乎见不到 try-catch？',
            paragraphs: [
              '假如一个团队没定规矩：张三写的接口成功返回 `{"name":"Ada"}`，李四写的接口返回 `{"status":"ok","list":[]}`，一旦后台抛了个异常，Spring Boot 默认吐出一个带 `timestamp / status:500 / error` 的陌生格式甚至服务器堆栈——前端写统一请求拦截器的同事绝对会抓狂。',
              '企业级 Spring Boot 项目的标准解法是**“标准信封 + 全局异常捕手”黄金组合**：\n① **统一响应信封 `ApiResult<T>`**：规定全站所有接口无论成功失败，外层一律长成 **`{"code": 200, "msg": "ok", "data": ...}`**。成功时 `code = 200`，真正的业务对象塞在泛型 `data` 里；失败时 `code` 填具体业务码（如 `4001` 库存不足、`401` 未登录），`msg` 填可直接弹给用户看的人话提示。',
              '② **自定义非受检业务异常 `BizException extends RuntimeException`**：在 `Service` 深处哪怕隔着五层方法调用，只要发现余额不够或参数违规，直接一句 **`throw new BizException(4001, "库存不足");`** 干脆中断流程（而且因为它是 `RuntimeException`，下一章要学的 `@Transactional` 数据库事务看到它飞出来还会顺手自动回滚！）。',
              '③ **全局异常捕手 `@RestControllerAdvice`**：专门写一个类贴上 `@RestControllerAdvice`，里面配两个 **`@ExceptionHandler`** 方法：一个专门精准接住我们自己抛的 `BizException`，原样取出它的 `code` 和 `msg` 包成 `ApiResult.fail(...)` 返回；另一个兜底接住意料之外的 `Exception.class`，在后台日志打下完整堆栈供程序员排错，对外只返回体面的 `ApiResult.fail(500, "系统繁忙，请稍后再试")`——**既保护了服务器内部类名/SQL 不泄露给黑客，又让所有业务代码彻底摆脱了重复的 `try-catch`！**',
            ],
            table: {
              headers: ['异常种类', '由哪个 @ExceptionHandler 接住', '后台日志怎么打', '返回给前端什么 JSON'],
              rows: [
                ['`BizException`（预期内的业务校验拦截）', '`@ExceptionHandler(BizException.class)`', '轻量 `WARN / INFO` 即可（不是系统崩了）', '`{"code": e.getCode(), "msg": e.getMessage(), "data": null}`'],
                ['`IllegalArgumentException` / 参数校验异常', '`@ExceptionHandler(IllegalArgumentException.class)`', '`WARN` 记录非法入参', '`{"code": 400, "msg": e.getMessage(), "data": null}`'],
                ['其他未知 `Exception`（空指针、SQL 崩了）', '`@ExceptionHandler(Exception.class)`（终极兜底）', '**`ERROR` 打印完整异常堆栈 `e`！**', '`{"code": 500, "msg": "服务内部繁忙", "data": null}`（**脱敏不漏堆栈**！）'],
              ],
            },
            note: '当同一个异常同时能匹配具体子类处理器（如 `BizException`）和父类兜底处理器（`Exception`）时，Spring MVC 会非常聪明地**优先交给最具体、血缘最近的那个 `@ExceptionHandler`** 处理！',
          },
        },
        {
          id: 'c17l4-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：ApiResult<T> 统一信封 + BizException + @RestControllerAdvice 完整闭环',
                code: `package demo;

import java.nio.charset.StandardCharsets;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class GlobalAdviceDemo {
    public static class ApiResult<T> {
        public int code;
        public String msg;
        public T data;

        public ApiResult(int code, String msg, T data) {
            this.code = code;
            this.msg = msg;
            this.data = data;
        }

        public static <T> ApiResult<T> ok(T data) {
            return new ApiResult<>(200, "ok", data);
        }

        public static <T> ApiResult<T> fail(int code, String msg) {
            return new ApiResult<>(code, msg, null);
        }
    }

    static class BizException extends RuntimeException {
        private final int code;

        BizException(int code, String message) {
            super(message);
            this.code = code;
        }

        int getCode() { return code; }
    }

    @RestController
    static class StockController {
        @PostMapping("/deduct")
        public ApiResult<Integer> deduct(@RequestParam int count) {
            int stock = 10;
            if (count <= 0) {
                throw new IllegalArgumentException("扣减数量必须大于0");
            }
            if (count > stock) {
                throw new BizException(4001, "库存不足");
            }
            return ApiResult.ok(stock - count);
        }
    }

    @RestControllerAdvice
    static class GlobalExceptionAdvice {
        @ExceptionHandler(BizException.class)
        public ApiResult<Void> handleBiz(BizException e) {
            return ApiResult.fail(e.getCode(), e.getMessage());
        }

        @ExceptionHandler(Exception.class)
        public ApiResult<Void> handleUnexpected(Exception e) {
            return ApiResult.fail(500, "系统内部错误");
        }
    }

    public static void main(String[] args) throws Exception {
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new StockController())
                .setControllerAdvice(new GlobalExceptionAdvice())
                .build();

        for (String qty : new String[]{"3", "99", "-1"}) {
            String json = mvc.perform(post("/deduct").param("count", qty))
                    .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
            System.out.println("count=" + qty + " -> " + json);
        }
    }
}`,
                output: 'count=3 -> {"code":200,"msg":"ok","data":7}\ncount=99 -> {"code":4001,"msg":"库存不足","data":null}\ncount=-1 -> {"code":500,"msg":"系统内部错误","data":null}',
                lineNotes: {
                  45: '看 `StockController.deduct` 多清爽：一行 `try-catch` 都没有，遇到业务问题直接 `throw`，正常情况一行 `return ApiResult.ok(...)`！',
                  59: '当 `count=99` 抛出 `BizException` 时，精准命中 `handleBiz`，返回 `code:4001` 与 `"库存不足"`。',
                  64: '当 `count=-1` 抛出未单独配置的 `IllegalArgumentException` 时，自动落入父类兜底 `handleUnexpected`，对外只返回脱敏后的 `"系统内部错误"`！',
                },
                takeaway: '**动手试一试**：你可以点右上角「改代码试跑」，在 `GlobalExceptionAdvice` 里再加一个 `@ExceptionHandler(IllegalArgumentException.class)` 返回 `400`，看看 `count=-1` 的输出是不是立刻从 `500` 变成了精准的 `400`！',
              },
              {
                name: '场景 2：配合 @ResponseStatus 同时控制 HTTP 状态码',
                code: `package demo;

import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

public class HttpStatusAdviceDemo {
    static class NotFoundException extends RuntimeException {
        NotFoundException(String msg) { super(msg); }
    }

    @RestController
    static class UserController {
        @GetMapping("/users/{id}")
        public String find(@PathVariable long id) {
            if (id <= 0) {
                throw new NotFoundException("用户不存在");
            }
            return "Ada";
        }
    }

    @RestControllerAdvice
    static class RestStatusAdvice {
        @ExceptionHandler(NotFoundException.class)
        @ResponseStatus(HttpStatus.NOT_FOUND)
        public String onNotFound(NotFoundException e) {
            return e.getMessage();
        }
    }

    public static void main(String[] args) throws Exception {
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new UserController())
                .setControllerAdvice(new RestStatusAdvice())
                .build();
        MockHttpServletResponse resp = mvc.perform(get("/users/0")).andReturn().getResponse();
        System.out.println("HTTP状态码=" + resp.getStatus() + ", 内容=" + resp.getContentAsString());
    }
}`,
                output: 'HTTP状态码=404, 内容=用户不存在',
                lineNotes: {
                  30: '如果不贴 `@ResponseStatus`，`@ExceptionHandler` 正常返回 JSON 时 HTTP 状态码默认是 `200`；贴上 `@ResponseStatus(HttpStatus.NOT_FOUND)`（或返回 `ResponseEntity<ApiResult>`）就能把 HTTP 状态码一并设为标准的 `404` / `401` / `500`！',
                },
                takeaway: '**团队约定二选一**：国内后台管理系统常约定“HTTP 状态码统一 200（仅 401/502 例外），靠 JSON 里的 `code` 区分业务错”；公开 RESTful OpenAPI 则常用 `@ResponseStatus` / `ResponseEntity` 让 HTTP 状态码与业务状态同步。两种做法在 Spring MVC 里都只需改全局异常处理器一处！',
              },
            ],
          },
        },
        {
          id: 'c17l4-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '全局异常处理器 `@RestControllerAdvice` 里同时写了 `@ExceptionHandler(BizException.class)` 和 `@ExceptionHandler(Exception.class)`。当业务层抛出 `BizException`（继承自 `RuntimeException` -> `Exception`）时，Spring MVC 会调哪一个方法？',
            options: [
              '两个方法都会按顺序各执行一遍',
              '启动报错，不允许两个异常有父子关系',
              '**优先匹配继承链上最具体、最贴近的 `BizException` 处理器**；只有其它没专门列出的异常才会落到 `Exception` 兜底处理器',
              '随机挑一个执行',
            ],
            answerIndex: 2,
            explanation: 'Spring 的 `ExceptionHandlerMethodResolver` 会按异常继承深度排序，永远优先交给匹配度最高的具体子类处理器，这也是“具体异常精细提示 + `Exception.class` 统一兜底”模式得以成立的基石。',
          },
        },
        {
          id: 'c17l4-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '为了方便前端同事帮后端排查 Bug，兜底的 `@ExceptionHandler(Exception.class)` 应该把 `e.toString()`（包含完整的 `SQLException` 表名、SQL 语句与服务器类路径）直接放进返回给浏览器的 JSON `msg` 字段里。',
            answer: false,
            explanation: '严重安全隐患！把数据库表结构、SQL 报错原文直接暴露到公网 JSON 响应里等于给 SQL 注入攻击者递地图！正确做法是在服务端用 `log.error("请求异常, traceId={}", traceId, e)` 记录详细堆栈，返回给客户端的 JSON 只给脱敏提示（最多附一个便于查日志的 `traceId`）。',
          },
        },
        {
          id: 'c17l4-s5',
          type: 'coding',
          content: {
            exerciseId: 'c17l4-global-advice',
            task: '补全 `@RestControllerAdvice` 类 `ApiAdvice`：① 捕获 `BizException` 返回 `Resp(e.code, e.getMessage())`；② 捕获 `IllegalArgumentException` 返回 `Resp(400, "BAD_ARG:" + e.getMessage())`！',
            io: `输入：一个整数金额 amount（由测试驱动请求 POST /withdraw?amount=...）
输出：MockMvc 返回的 JSON 字符串，形如 {"code":200,"msg":"OK:80"}
样例：输入 20（余额 100）→ {"code":200,"msg":"OK:80"}；输入 200 → {"code":4002,"msg":"NO_BALANCE"}；输入 -5 → {"code":400,"msg":"BAD_ARG:negative"}
约束：不修改 WalletController，仅在 ApiAdvice 中编写两个 @ExceptionHandler 方法。`,
            skeleton: `package demo;

import java.nio.charset.StandardCharsets;
import java.util.Scanner;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class Main {
    public static class Resp {
        public int code;
        public String msg;

        public Resp(int code, String msg) {
            this.code = code;
            this.msg = msg;
        }
    }

    static class BizException extends RuntimeException {
        final int code;

        BizException(int code, String message) {
            super(message);
            this.code = code;
        }
    }

    @RestController
    static class WalletController {
        @PostMapping("/withdraw")
        public Resp withdraw(@RequestParam int amount) {
            if (amount <= 0) {
                throw new IllegalArgumentException("negative");
            }
            if (amount > 100) {
                throw new BizException(4002, "NO_BALANCE");
            }
            return new Resp(200, "OK:" + (100 - amount));
        }
    }

    @RestControllerAdvice
    static class ApiAdvice {
        // 1. 捕获 BizException，返回 new Resp(e.code, e.getMessage())

        // 2. 捕获 IllegalArgumentException，返回 new Resp(400, "BAD_ARG:" + e.getMessage())
    }

    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        String amount = scanner.next();
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new WalletController())
                .setControllerAdvice(new ApiAdvice())
                .build();
        String json = mvc.perform(post("/withdraw").param("amount", amount))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        System.out.println(json);
    }
}`,
            hints: [
              '概念回顾：在 `@RestControllerAdvice` 类中，每个处理方法贴 `@ExceptionHandler(具体异常类.class)`，返回值会自动被 Jackson 序列化为 JSON！',
              '解题方向：写 `@ExceptionHandler(BizException.class) public Resp onBiz(BizException e) { return new Resp(e.code, e.getMessage()); }`。',
              '第二个方法：写 `@ExceptionHandler(IllegalArgumentException.class) public Resp onArg(IllegalArgumentException e) { return new Resp(400, "BAD_ARG:" + e.getMessage()); }`。',
            ],
            tests: [
              {
                label: '正常取款成功',
                kind: 'normal',
                stdin: '20\n',
                expectedStdout: '{"code":200,"msg":"OK:80"}\n',
              },
              {
                label: '余额不足触发 BizException',
                kind: 'edge',
                stdin: '200\n',
                expectedStdout: '{"code":4002,"msg":"NO_BALANCE"}\n',
              },
              {
                label: '非法负数触发 IllegalArgumentException',
                kind: 'tricky',
                stdin: '-5\n',
                expectedStdout: '{"code":400,"msg":"BAD_ARG:negative"}\n',
              },
            ],
            answer: `package demo;

import java.nio.charset.StandardCharsets;
import java.util.Scanner;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class Main {
    public static class Resp {
        public int code;
        public String msg;

        public Resp(int code, String msg) {
            this.code = code;
            this.msg = msg;
        }
    }

    static class BizException extends RuntimeException {
        final int code;

        BizException(int code, String message) {
            super(message);
            this.code = code;
        }
    }

    @RestController
    static class WalletController {
        @PostMapping("/withdraw")
        public Resp withdraw(@RequestParam int amount) {
            if (amount <= 0) {
                throw new IllegalArgumentException("negative");
            }
            if (amount > 100) {
                throw new BizException(4002, "NO_BALANCE");
            }
            return new Resp(200, "OK:" + (100 - amount));
        }
    }

    @RestControllerAdvice
    static class ApiAdvice {
        @ExceptionHandler(BizException.class)
        public Resp onBiz(BizException e) {
            return new Resp(e.code, e.getMessage());
        }

        @ExceptionHandler(IllegalArgumentException.class)
        public Resp onBadArg(IllegalArgumentException e) {
            return new Resp(400, "BAD_ARG:" + e.getMessage());
        }
    }

    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        String amount = scanner.next();
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new WalletController())
                .setControllerAdvice(new ApiAdvice())
                .build();
        String json = mvc.perform(post("/withdraw").param("amount", amount))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        System.out.println(json);
    }
}`,
            answerWhy:
              '`WalletController` 只需直白地抛出语义异常，`ApiAdvice` 自动将不同异常分类包装成结构完全一致的 `Resp` JSON 交付前端。',
          },
        },
        {
          id: 'c17l4-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**全站一个信封**：所有 REST 接口统一返回 `ApiResult<T>{ code, msg, data }`，让前后端联调零歧义。',
              },
              {
                kind: 'general',
                text: '**业务中断靠抛不靠层层返回错误码**：Service 深处遇到业务违规直接 `throw new BizException(code, msg)`，Controller 保持零 `try-catch` 干净透亮。',
              },
              {
                kind: 'general',
                text: '**内外有别的全局兜底**：`@RestControllerAdvice` 对已知业务异常回传明确提示，对未知 `Exception` 在服务端打全量 `ERROR` 堆栈、对客户端只回脱敏友好文案。',
              },
              {
                kind: 'scenario',
                text: '库存扣减与钱包取款完整演示了统一响应壳与多级异常处理器协同工作的企业标准模板。',
              },
            ],
          },
        },
        {
          id: 'c17l4-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '@ControllerAdvice // 忘了写 Rest（少了个 @ResponseBody）！\npublic class GlobalAdvice {\n    @ExceptionHandler(BizException.class)\n    public ApiResult<Void> handle(BizException e) { ... }\n}',
                why: '只贴 `@ControllerAdvice` 而不贴 `@RestControllerAdvice`（且方法上也没加 `@ResponseBody`）时，Spring 会试图把返回的 `ApiResult` 当成网页模板视图去跳转，结果在处理异常时二次报错！',
                right: '写 JSON 接口一律认准 **`@RestControllerAdvice`**！',
              },
              {
                wrong: '已经在全局配了 @RestControllerAdvice，却还在每个 Controller 和 Service 方法最外层习惯性套一层 try { ... } catch (Exception e) { log.info(...); }',
                why: '在里层把异常吃掉了，不仅外面的 `@RestControllerAdvice` 收不到异常没法返回错误码，更要命的是下一章的 **`@Transactional` 数据库事务也会误以为没报错直接把脏数据提交了**！',
                right: '不需要在当前层特殊恢复的异常，放手让它一路飞到全局异常处理器！',
              },
            ],
          },
        },
      ],
    },
  ],
}

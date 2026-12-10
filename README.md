# Interactive Java Course · Java 交互课（JDK 1.8 + Spring Boot 2.7）

一个面向有编程基础学习者（如熟悉 Go / Python / C）的交互式 Java 实战课程：一屏一步，用通俗直觉讲透严谨概念，配核心机制可视化实验、可随时在线改代码的示例沙盒与真实编译运行的练习。

课程全面以企业级长期主力 **JDK 1.8** 为教学与编译运行基线，并覆盖配套的 **Spring Framework 5.3 + Spring Boot 2.7** 完整实战体系。

## 课程内容

当前共 **19 章 / 63 节 / 525 步 / 63 个双场景可运行示例 / 9 个可视化交互实验 / 127 道互动练习 / 63 个编码练习 / 73 张对照表**。

| 章 | 主题 | 节数 | 核心覆盖 |
|---|---|---|---|
| 0 | Java 运行机制 | 4 | `.java → .class → JVM`、JDK/JRE/JVM（JDK 1.8 结构）、`main`、`package/import` |
| 1 | 基础语法速通 | 4 | 8 种固定位宽基本类型、JDK 1.8 `switch` 与流程控制、数组方法、**值传递内存机制** |
| 2 | String 与包装类 | 4 | `String` 不可变性、`==` vs `equals` 与字符串常量池、`StringBuilder`、`Integer` `-128~127` 缓存 |
| 3 | 面向对象基础 | 4 | 类与对象引用、四档访问控制与真封装、`static` 与类初始化顺序、包组织 |
| 4 | 继承与多态 | 5 | `extends/super`、重载 vs 重写、多态动态分派、`final/abstract`、JDK 1.8 接口与 `default` 方法 |
| 5 | Object 类 | 2 | `toString`、`equals` 与 `hashCode` 契约、标准手写模板与 `Objects` 工具 |
| 6 | 异常 | 3 | `Throwable` 体系、受检 vs 非受检异常、`finally` 陷阱、`try-with-resources` 与自定义异常 |
| 7 | 集合框架 | 4 | `List/Set/Map` 选型、`ArrayList` vs `LinkedList`、`HashMap`（JDK 1.8 红黑树）vs `TreeMap`、`removeIf` 与 `Arrays.asList` |
| 8 | 泛型 | 3 | 泛型类与泛型方法、类型擦除真相、通配符 `? extends` / `? super`（PECS） |
| 9 | 枚举与注解 | 3 | 带字段与行为的 `enum`、JDK 标准注解、自定义注解与元注解 |
| 10 | Lambda 与函数式接口 | 3 | 函数式接口与 Lambda、`Function/Predicate/Consumer/Supplier`、方法引用 `::` |
| 11 | Stream API | 3 | 管道与惰性求值、过滤映射归约、`Collectors` 分组与聚合 |
| 12 | 多线程基础 | 3 | `Thread/Runnable/Callable/Future`、竞态条件与 `synchronized`/`AtomicInteger`、线程池 vs Go `goroutine` |
| 13 | IO 基础 | 2 | 字节流与 UTF-8 字符流、JDK 1.8 `Paths.get` / `Files` 与 `Files.lines` 流式读取 |
| 14 | JVM 与内存（JDK 1.8） | 2 | 虚拟机栈帧、堆与 **JDK 1.8 元空间（Metaspace）**、`OutOfMemoryError` 与 `StackOverflowError` |
| 15 | 框架底座：反射、代理与 Maven | 3 | 反射与 `RUNTIME` 注解注入器、JDK 动态代理与 CGLIB 思想、Maven `pom.xml` 与标准目录 |
| 16 | Spring 核心：IoC、DI 与 AOP | 4 | `ApplicationContext` 与 `@Component/@Bean`、构造器注入与 `@Qualifier/@Primary`、单例无状态铁律与生命周期、`@Aspect/@Around` 与自调用失效 |
| 17 | Spring Boot 2.7 与 Web 开发 | 4 | Starter 与 `@ConditionalOnMissingBean` 自动装配、`application.yml` 与 `@Value`/类型安全绑定、`@RestController` 三种接参、统一响应与 `@RestControllerAdvice` |
| 18 | 三层架构、数据访问与事务 | 3 | `Controller → Service → Repository` 与 DTO/VO 脱敏、`JdbcTemplate`/H2 与 MyBatis `#{}` 防 SQL 注入、`@Transactional` 回滚机制与三大失效坑 |

## 交互特性

- **一屏一步渐进学习**：目标 → 通俗概念与语言对照表 → 双场景代码示例 → 核心机制可视化实验 → 多题型互动小测 → 真实编译编码练习 → 核心经验小结 → 高频避坑指南。
- **示例代码实时沙盒**：所有含 `main` 方法的示例既支持点击任意行查看**逐行解读**，也支持一键**直接运行**或切换至**「改代码试跑」编辑器**自由修改参数、输入 `stdin / args` 实时查看 JDK 1.8 运行结果。
- **核心机制可视化交互实验（Lab）**：内置 JVM 字节码与 JIT 流水线、栈帧/堆对象与值传递步进器、字符串常量池与 `Integer` 缓存探测器、多态编译/运行分派仪、`HashMap` 桶寻址与哈希冲突实验台、`Stream` 惰性逐元素透视镜、Spring IoC 容器与 AOP 自调用透视镜、Spring Boot 请求全链路与 `@Transactional` 事务回滚沙盘。
- **多样化互动小测**：每节均配备 2 道以上不同题型（单选、判断、猜输出填空、执行顺序拖拽排序）即时反馈练习。
- **真实 JDK 1.8 + Spring Boot 2.7 编译执行**：不仅 Java SE 练习在本地 JDK 1.8 上真实编译运行，Spring / Spring Boot / MockMvc / H2 数据库事务练习也均在真实框架类路径下编译验证！

## 快速开始

环境要求：

- Node.js 20+
- **JDK 1.8**（后端会自动探测 `JAVA8_HOME`、`~/.jdks/*1.8*`、`/usr/lib/jvm/*8*` 或 `PATH` 中的 JDK 1.8，无需改动系统全局默认 Java）

```bash
npm install
npm run setup:spring   # 下载项目本地 Spring Boot 2.7 练习依赖库至 server/spring-libs/
npm run dev            # 同时启动前端 (5173) 与 JDK 1.8 执行后端 (3001)
```

## 可用命令

```bash
npm run dev                # 同时启动前端与 JDK 1.8 执行后端
npm run setup:spring       # 下载/校验本地 Spring 5.3 + Spring Boot 2.7 依赖 jar
npm run build              # TypeScript 类型检查 + Vite 生产构建
npm start                  # 生产模式托管 dist/ 静态站点与执行 API
npm run lint:content       # 校验全部章节结构完整性与纯正 JDK 1.8 语法合规性
npm run validate:exercises # 使用后端在 JDK 1.8 下真实编译运行全部 63 道编码练习参考答案
npm run validate:examples  # 使用后端在 JDK 1.8 下真实编译运行全部可运行课程示例
```

## 代码执行与安全说明

后端执行服务（`server/index.mjs`）使用 `-source 1.8 -target 1.8 -parameters -encoding UTF-8` 编译代码，支持可选 `package` 声明，并在检测到 `org.springframework` 等包时自动挂载本地 `server/spring-libs/*` 类路径。每次执行均在独立临时目录中隔离并限制堆大小（`-Xmx256m`）、输出长度（`64KB`）与超时自动终止。

> 本地后端仅绑定 `127.0.0.1` 供本机学习使用，请勿在无容器沙箱隔离的情况下直接暴露至公网。

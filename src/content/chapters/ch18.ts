import type { Chapter } from '../../types/content'

export const chapter18: Chapter = {
  id: 'chapter-18',
  number: 18,
  title: '三层架构、数据访问与声明式事务',
  subtitle: '把 Web 接待、业务编排与数据库存取分成职责清晰的三层，搞定参数化防注入 SQL 操作，最后用 @Transactional 守住真金白银的账目一致性。',
  lessons: [
    {
      id: 'c18l1',
      chapter: 18,
      title: 'Controller → Service → Repository 三层架构：边界怎么划',
      summary: '前台接待（Controller）不碰 SQL，档案库管（Repository）不替业务拍板，中间的业务经理（Service）统筹全局；同时把数据库 Entity 和对外 DTO/VO 严格隔开。',
      steps: [
        {
          id: 'c18l1-s1',
          type: 'goal',
          content: {
            text: '理解为什么几乎所有正规 Spring Boot 项目的目录都长成 `controller / service / repository` 三层，清楚每层该写什么、绝不该写什么，并区分 `Entity`、`DTO` 与 `VO`。',
            checklist: [
              '准确划分 Controller、Service、Repository（或 Mapper/DAO）的职责红线',
              '明白为什么绝对不能把数据库表实体 Entity 原封不动直接 return 给前端',
              '用 Spring 构造器注入串联完整三层链路输出脱敏后的视图对象',
            ],
          },
        },
        {
          id: 'c18l1-s2',
          type: 'concept',
          content: {
            title: '为什么不把所有代码塞进一个 Controller 方法里一把梭？',
            paragraphs: [
              '刚上手写小接口时，很多人图痛快直接在一个 `@PostMapping` 方法里既接 HTTP 参数、又算会员折扣、又拼 SQL 写三张表——不到两周，当定时任务或消息队列也要复用那段“算折扣下单”逻辑时，你总不能让定时任务去伪造一个 HTTP 请求调 Controller 吧？',
              '企业项目通行几十年的**三层架构**，就像开一家正规银行网点，三班人马各司其职，只准**从上往下单向调用（`Controller → Service → Repository`）**：\n1. **`@RestController`（Web 表现层 · 前台大堂接待）**：**只干三件薄事**——接 HTTP 参数、做基础非空/格式校验、调 `Service` 拿到结果包进 `ApiResult` 返回。**严禁在 Controller 里写复杂业务计算、开事务或直接调数据库 Repository！**\n2. **`@Service`（业务逻辑层 · 核心业务经理）**：整个系统的灵魂！负责业务规则判断（余额够不够、风控过没过）、跨多个表/外部接口的编排，以及**划分 `@Transactional` 数据库事务边界**。它完全不知道外面是 HTTP 网页调它还是定时任务调它，所以极易复用和单测！\n3. **`@Repository` / MyBatis `@Mapper`（数据访问层 · 档案库管员）**：老老实实执行纯粹的增删改查 SQL 存取数据，不掺和业务判断。',
              '伴随分层还有三个高频数据模型缩写，用大白话一眼分清：\n- **`Entity / DO`（数据库表实体）**：字段跟数据库表的列一一对应（里面常藏着密码哈希 `passwordHash`、内部成本价、软删除标记 `deleted`）。\n- **`DTO`（Data Transfer Object，入参传输对象）**：接前端 `@RequestBody` 传进来的请求字段。\n- **`VO`（View Object，出参视图对象）**：专门挑出前端页面能看、需要看的字段返回出去——**千万别图省事直接把数据库 `UserEntity` 返回给前端，否则哪天表里加了个敏感字段，Jackson 一序列化就全网裸奔泄密了！**',
            ],
            table: {
              headers: ['分层', '贴什么注解', '该干什么', '越界坏味道（千万别干！）'],
              rows: [
                ['Web 层 (`controller`)', '`@RestController`', '路由映射、接参验参、调 Service、包统一 JSON 响应', '在 Controller 里写 `for` 循环算账、直接注入 Mapper 查库、贴 `@Transactional`'],
                ['业务层 (`service`)', '`@Service`', '业务规则校验、多表编排、**贴 `@Transactional` 控事务**、Entity 转 VO', '把 `HttpServletRequest` 一路传进 Service 绑死在 Web 环境上'],
                ['数据层 (`repository/mapper`)', '`@Repository` / `@Mapper`', '参数化 SQL 增删改查，返回 `Entity`', '在 DAO 层偷偷吞异常或掺杂复杂业务状态流转'],
              ],
            },
            note: '很多国内老项目喜欢在每个 `OrderService` 上面硬套一个只有一个实现类的 `OrderServiceImpl` 接口；其实在现代 Spring Boot 项目里，除非真有多种策略实现或需要对外发布 RPC 接口契约，否则**直接写一个具体的 `@Service public class OrderService` 完全合法且更清爽**（Spring 用 CGLIB 照样能完美代理它）！',
          },
        },
        {
          id: 'c18l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：标准三层串联 + Entity 转 VO 脱敏（屏蔽密码字段）',
                code: `package demo;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

public class ThreeTierDemo {
    static class UserEntity {
        final long id;
        final String username;
        final String passwordHash;
        final String phone;

        UserEntity(long id, String username, String passwordHash, String phone) {
            this.id = id;
            this.username = username;
            this.passwordHash = passwordHash;
            this.phone = phone;
        }
    }

    public static class UserVO {
        public long id;
        public String username;
        public String maskedPhone;

        public UserVO(long id, String username, String maskedPhone) {
            this.id = id;
            this.username = username;
            this.maskedPhone = maskedPhone;
        }
    }

    @Repository
    static class UserRepository {
        private final Map<Long, UserEntity> table = new HashMap<>();

        UserRepository() {
            table.put(1L, new UserEntity(1L, "ada", "sha256$9f8e7d", "13812345678"));
        }

        public UserEntity findById(long id) {
            return table.get(id);
        }
    }

    @Service
    static class UserService {
        private final UserRepository repo;

        public UserService(UserRepository repo) {
            this.repo = repo;
        }

        public UserVO getProfile(long id) {
            UserEntity e = repo.findById(id);
            String masked = e.phone.substring(0, 3) + "****" + e.phone.substring(7);
            return new UserVO(e.id, e.username, masked);
        }
    }

    @RestController
    static class UserController {
        private final UserService service;

        public UserController(UserService service) {
            this.service = service;
        }

        @GetMapping("/users/{id}")
        public UserVO profile(@PathVariable long id) {
            return service.getProfile(id);
        }
    }

    public static void main(String[] args) throws Exception {
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                UserRepository.class, UserService.class, UserController.class)) {
            MockMvc mvc = MockMvcBuilders.standaloneSetup(ctx.getBean(UserController.class)).build();
            String json = mvc.perform(get("/users/1"))
                    .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
            System.out.println(json);
        }
    }
}`,
                output: '{"id":1,"username":"ada","maskedPhone":"138****5678"}',
                lineNotes: {
                  18: '数据库 `UserEntity` 里存着敏感的 `passwordHash` 和完整手机号。',
                  29: '对外返回的 `UserVO` 压根就没有 `passwordHash` 这个字段，从物理结构上杜绝了把密码序列化出去的可能！',
                  63: '`UserService` 负责从 `Repository` 拿 `Entity`，执行手机号中间四位打码业务规则，转换成干净的 `UserVO`。',
                  78: '`UserController` 只有薄薄一行调用 `service.getProfile(id)`，各层职责一目了然。',
                },
                takeaway: '**安全铁律**：永远让 `VO / DTO` 只包含接口契约明确需要的白名单字段，绝不把底层数据库 `Entity` 直接抛到公网接口上。',
              },
              {
                name: '场景 2：同一个 Service 同时服务 Web 接口与后台批处理任务（分层的复用红利）',
                code: `package demo;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.*;

public class ServiceReuseDemo {
    @Repository
    static class PointRepo {
        private int points = 100;
        public int add(int delta) { points += delta; return points; }
    }

    @Service
    static class PointService {
        private final PointRepo repo;
        public PointService(PointRepo repo) { this.repo = repo; }

        public int grantBonus(int base) {
            if (base <= 0) throw new IllegalArgumentException("积分必须为正");
            return repo.add(base);
        }
    }

    @Component
    static class WebFacade {
        private final PointService service;
        public WebFacade(PointService service) { this.service = service; }
        public String onSignInClick() { return "签到后积分=" + service.grantBonus(10); }
    }

    @Component
    static class NightlyCronJob {
        private final PointService service;
        public NightlyCronJob(PointService service) { this.service = service; }
        public String onMidnightRun() { return "夜间任务发放后积分=" + service.grantBonus(50); }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                PointRepo.class, PointService.class, WebFacade.class, NightlyCronJob.class)) {
            System.out.println(ctx.getBean(WebFacade.class).onSignInClick());
            System.out.println(ctx.getBean(NightlyCronJob.class).onMidnightRun());
        }
    }
}`,
                output: '签到后积分=110\n夜间任务发放后积分=160',
                lineNotes: {
                  18: '核心校验和发放逻辑只写在 `PointService.grantBonus` 这一处。',
                  28: '无论是前端点击签到，还是凌晨跑定时批处理任务，都直接注入调用同一个 `PointService`，不用复制粘贴半行代码！',
                },
                takeaway: '**检验分层好坏的试金石**：假设明天要把 Web HTTP 接口换成命令行或定时任务触发，你的 `Service` 层是不是一行代码都不用改就能直接调？是，就说明分对了！',
              },
            ],
          },
        },
        {
          id: 'c18l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在标准的三层架构中，“校验账户余额是否充足、扣减账户表、新增流水表，并用 `@Transactional` 保证这两步要么全成功要么全回滚”应该放在哪一层？',
            options: [
              '`@RestController`（Web 表现层）',
              '`@Service`（业务逻辑层）',
              '`@Repository`（某一个单表 DAO 里）',
              '随便放哪一层都一样',
            ],
            answerIndex: 1,
            explanation: '单个 `Repository` 只管单张表的存取；`Controller` 只管 HTTP 协议转换；跨多个 `Repository` 编排业务规则并控制完整事务边界，正是 **`@Service` 业务逻辑层**最核心的本职工作！',
          },
        },
        {
          id: 'c18l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '为了少写一个类，查询用户详情接口直接 `return userRepository.findById(id);` 把映射数据库全字段的 `UserEntity`（含 `passwordHash`、`salt`、内部备注）原样序列化返回给浏览器是最省事的好做法。',
            answer: false,
            explanation: '不仅会把密码哈希/盐值直接泄露在浏览器 F12 网络面板里，而且以后一旦改了数据库某列的字段名，前端页面就跟着全崩！在 `Service` 或 `Controller` 边界转成专门的 `UserVO` 是底线习惯。',
          },
        },
        {
          id: 'c18l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c18l1-layered-arch',
            task: '按三层架构补全 `EmployeeService.getCard(int id)`：调用 `EmployeeRepo.findById(id)` 拿到内部 `EmployeeEntity`（若为 `null` 返回 `"NOT_FOUND"`），将其脱敏转换为 `"<name>:<dept>"` 格式（**绝对不要暴露内部的薪资 `salary` 字段**！）供 `EmployeeController` 输出。',
            io: `输入：一个整数员工编号 id
输出：找到时输出 <name>:<dept>（不包含薪资），未找到时输出 NOT_FOUND
样例：输入 101 → 输出 Ada:Engineering；输入 999 → 输出 NOT_FOUND
约束：通过构造器注入串联 EmployeeController -> EmployeeService -> EmployeeRepo。`,
            skeleton: `package demo;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.*;

public class Main {
    static class EmployeeEntity {
        final int id;
        final String name;
        final String dept;
        final int secretSalary;

        EmployeeEntity(int id, String name, String dept, int secretSalary) {
            this.id = id;
            this.name = name;
            this.dept = dept;
            this.secretSalary = secretSalary;
        }
    }

    @Repository
    static class EmployeeRepo {
        private final Map<Integer, EmployeeEntity> db = new HashMap<>();

        EmployeeRepo() {
            db.put(101, new EmployeeEntity(101, "Ada", "Engineering", 50000));
            db.put(102, new EmployeeEntity(102, "Bob", "Design", 42000));
        }

        public EmployeeEntity findById(int id) {
            return db.get(id);
        }
    }

    @Service
    static class EmployeeService {
        private final EmployeeRepo repo;

        public EmployeeService(EmployeeRepo repo) {
            this.repo = repo;
        }

        public String getCard(int id) {
            // 查询 repo，若为 null 返回 "NOT_FOUND"，否则脱敏返回 name + ":" + dept
            return "";
        }
    }

    @Controller
    static class EmployeeController {
        private final EmployeeService service;

        public EmployeeController(EmployeeService service) {
            this.service = service;
        }

        public String show(int id) {
            return service.getCard(id);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int id = scanner.nextInt();
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                EmployeeRepo.class, EmployeeService.class, EmployeeController.class)) {
            System.out.println(ctx.getBean(EmployeeController.class).show(id));
        }
    }
}`,
            hints: [
              '概念回顾：`Controller` 只调 `Service`，`Service` 调 `Repo` 查出 `EmployeeEntity` 并负责判空与脱敏裁剪。',
              '解题方向：`EmployeeEntity e = repo.findById(id); if (e == null) return "NOT_FOUND"; return e.name + ":" + e.dept;`。',
              '关键检查：返回的字符串里只拼 `name` 和 `dept`，不出现 `secretSalary`。',
            ],
            tests: [
              {
                label: '查询 101 号员工工牌',
                kind: 'normal',
                stdin: '101\n',
                expectedStdout: 'Ada:Engineering\n',
              },
              {
                label: '查询 102 号员工工牌（确保不泄露薪资）',
                kind: 'tricky',
                stdin: '102\n',
                expectedStdout: 'Bob:Design\n',
              },
              {
                label: '员工编号不存在',
                kind: 'edge',
                stdin: '999\n',
                expectedStdout: 'NOT_FOUND\n',
              },
            ],
            answer: `package demo;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.*;

public class Main {
    static class EmployeeEntity {
        final int id;
        final String name;
        final String dept;
        final int secretSalary;

        EmployeeEntity(int id, String name, String dept, int secretSalary) {
            this.id = id;
            this.name = name;
            this.dept = dept;
            this.secretSalary = secretSalary;
        }
    }

    @Repository
    static class EmployeeRepo {
        private final Map<Integer, EmployeeEntity> db = new HashMap<>();

        EmployeeRepo() {
            db.put(101, new EmployeeEntity(101, "Ada", "Engineering", 50000));
            db.put(102, new EmployeeEntity(102, "Bob", "Design", 42000));
        }

        public EmployeeEntity findById(int id) {
            return db.get(id);
        }
    }

    @Service
    static class EmployeeService {
        private final EmployeeRepo repo;

        public EmployeeService(EmployeeRepo repo) {
            this.repo = repo;
        }

        public String getCard(int id) {
            EmployeeEntity entity = repo.findById(id);
            if (entity == null) {
                return "NOT_FOUND";
            }
            return entity.name + ":" + entity.dept;
        }
    }

    @Controller
    static class EmployeeController {
        private final EmployeeService service;

        public EmployeeController(EmployeeService service) {
            this.service = service;
        }

        public String show(int id) {
            return service.getCard(id);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int id = scanner.nextInt();
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(
                EmployeeRepo.class, EmployeeService.class, EmployeeController.class)) {
            System.out.println(ctx.getBean(EmployeeController.class).show(id));
        }
    }
}`,
            answerWhy:
              '数据流严格遵循 `Controller → Service → Repo` 单向依赖，内部敏感薪资字段被隔离在 `Service` 之内，对外只交付脱敏后的公开名片信息。',
          },
        },
        {
          id: 'c18l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**单向调用不越级**：严格保持 `Controller → Service → Repository`，不跨级从 Controller 直捅数据库，更不允许下层反向依赖上层 Controller。',
              },
              {
                kind: 'general',
                text: '**内外模型分家**：数据库表结构映射成 `Entity`，前后端接口入参用 `DTO`、出参用 `VO`，守住敏感字段脱敏与表结构演进的缓冲带。',
              },
              {
                kind: 'general',
                text: '**瘦 Controller 厚 Service**：Controller 越薄越好（10 行以内转交请求），核心业务规则与事务统一沉淀在可独立测试复用的 Service 层。',
              },
              {
                kind: 'scenario',
                text: '用户手机号脱敏与积分发放双入口复用直观体现了分层架构在安全性与可维护性上的双重收益。',
              },
            ],
          },
        },
        {
          id: 'c18l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'UserService 注入 OrderService，同时 OrderService 又注入 UserService（双向循环依赖）！',
                why: '说明两个类的职责缠成了一团乱麻！在 Spring Boot 2.6 / 2.7 中默认已经**禁止循环依赖**（启动直接报 `BeanCurrentlyInCreationException`）！',
                right: '把两边共用的底层查询下沉到独立的 `Repository` 或抽离出上层编排类 `OrderCheckoutFacade` 单向调用两者。',
              },
              {
                wrong: '在 Service 方法的 for 循环里，每循环一次就调一次 repo.findById(id) 查一次数据库（1 + N 查询问题）！',
                why: '列表有 500 条数据时，一个接口就往数据库打 501 次网络往返，响应时间直接从 10ms 拖慢到 2 秒！',
                right: '先收集所有 `id` 集合，调一次 `repo.findByIds(idSet)`（SQL `WHERE id IN (...)`）批量查回转成 `Map` 在内存里匹配！',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c18l2',
      chapter: 18,
      title: '数据访问实战：JdbcTemplate 操作数据库与 MyBatis 核心思想',
      summary: '用真实 H2 内存数据库跑通参数化增删改查；彻底分清预编译占位符 ?（以及 MyBatis 的 #{}）为什么能根治 SQL 注入，而字符串拼接（${}）为什么是引狼入室。',
      steps: [
        {
          id: 'c18l2-s1',
          type: 'goal',
          content: {
            text: '在真实关系型数据库（H2）上用 Spring `JdbcTemplate` 完成建表、参数化写入和 `RowMapper` 对象映射，并透彻掌握国内 JDK 1.8 项目最主流的 **MyBatis `#{}` vs `${}` 防 SQL 注入铁律**。',
            checklist: [
              '掌握 JdbcTemplate.update(...) 写数据与 query(...) + RowMapper 查列表',
              '亲眼看清 SQL 注入攻击是怎么发生的，以及 ? 预编译占位符怎么彻底免疫它',
              '说清 MyBatis 中 #{param} 与 ${param} 的底层本质差异',
            ],
          },
        },
        {
          id: 'c18l2-s2',
          type: 'concept',
          content: {
            title: 'Java 是怎么跟数据库打交道的？从原生 JDBC 到 JdbcTemplate 与 MyBatis',
            paragraphs: [
              '所有 Java 数据库框架（不管是 Spring 自带的 `JdbcTemplate`、国内最火的 **MyBatis**，还是海外常用的 Spring Data JPA），最底下踩着的都是同一套 JDK 标准接口——**JDBC（`DataSource` 连接池 + `Connection` + `PreparedStatement` + `ResultSet`）**。',
              '如果直接手写原生 JDBC，查一行数据要写二十多行打开连接、绑参数、遍历游标、关资源的重复代码。Spring 提供的 **`JdbcTemplate`** 把开连接、关资源、转异常全包了：你只管传一条带 **`?` 占位符**的 SQL 和参数，增删改调 **`jdbc.update(sql, args...)`**，查多行用 **`jdbc.query(sql, (rs, rowNum) -> new Product(...), args...)`**（在 JDK 1.8 里 `RowMapper` 刚好是个一行 Lambda 就能搞定的函数式接口！）。',
              '而在实际企业项目里，当多表动态条件查询很多时，大家最常引入 **`mybatis-spring-boot-starter`**（通过定义一个 `@Mapper interface UserMapper` 接口 + 注解或 XML 写 SQL，MyBatis 用第 15 章学过的 **JDK 动态代理**自动帮你生成接口实现类执行 SQL 并把列名映射进 Java 对象字段！）。',
              '**写任何数据库代码（无论 JdbcTemplate 还是 MyBatis）都有一条保命红线——永远用预编译占位符防 SQL 注入！** 如果你用 `+` 把用户传的用户名硬拼进 SQL（或是在 MyBatis 里写错成 **`${username}`**），黑客只要输入 **`\' OR \'1\'=\'1`**，整条 SQL 的语法结构就被篡改成“条件永远为真”，一秒拖走全表数据甚至删库！而使用 `JdbcTemplate` 的 **`?`**（以及 MyBatis 的 **`#{username}`**），底层走的是数据库 **`PreparedStatement` 预编译**——数据库先把 SQL 骨架锁死，后面传进来的参数哪怕含一百个单引号也只会被老老实实当成纯字符串字面值比对，**100% 免疫 SQL 注入**！',
            ],
            table: {
              headers: ['对比项', 'JdbcTemplate 的 `?` / MyBatis 的 `#{name}`', 'Java `+` 硬拼 SQL / MyBatis 的 `${name}`'],
              rows: [
                ['底层 JDBC 机制', '**`PreparedStatement` 预编译参数绑定**（SQL 结构与数据分离）', '纯文本字符串直接拼接后再发给数据库解析'],
                ['遇到输入 `\' OR \'1\'=\'1` 时', '**绝对安全！** 只会去查名字字面叫 `\' OR \'1\'=\'1` 的人（查无此人）', '**当场被注入击穿！** `WHERE` 条件恒真，全表数据泄露！'],
                ['什么时候能用', '**99.9% 的业务条件传值一律用它！**', '仅限无法参数化的动态排序列名 `ORDER BY ${col}`，且**传入前必须在 Java 代码里做严格白名单校验**！'],
              ],
            },
            note: '生产连接池常识：示例练习里我们用轻巧的 `DriverManagerDataSource` 连 H2 内存库；真实 Spring Boot 2.7 项目只要配好 `spring.datasource.*`，默认自动装配的是业界性能最强的 **HikariCP 数据库连接池**（就像第 12 章的线程池一样，预先保持十几个长连接反复复用，绝不每次查 SQL 都花几十毫秒重新建 TCP 握手！）。',
          },
        },
        {
          id: 'c18l2-s3',
          type: 'example',
          content: {
            intro: '下面的示例在 WSL 里直接启动真实的 **H2 关系型内存数据库**并执行真 SQL，欢迎点「改代码试跑」改几条 SQL 试试！',
            scenarios: [
              {
                name: '场景 1：JdbcTemplate + H2 内存库真实跑通建表、写入与 RowMapper 查询',
                code: `package demo;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class JdbcCrudDemo {
    static class Product {
        final int id;
        final String name;
        final int price;

        Product(int id, String name, int price) {
            this.id = id;
            this.name = name;
            this.price = price;
        }

        @Override
        public String toString() {
            return id + ":" + name + "(￥" + price + ")";
        }
    }

    public static void main(String[] args) {
        DriverManagerDataSource ds = new DriverManagerDataSource(
                "jdbc:h2:mem:c18l2_crud;DB_CLOSE_DELAY=-1", "sa", "");
        JdbcTemplate jdbc = new JdbcTemplate(ds);

        jdbc.execute("CREATE TABLE product (id INT PRIMARY KEY, name VARCHAR(50), price INT)");
        jdbc.update("INSERT INTO product (id, name, price) VALUES (?, ?, ?)", 1, "机械键盘", 299);
        jdbc.update("INSERT INTO product (id, name, price) VALUES (?, ?, ?)", 2, "鼠标垫", 39);

        List<Product> expensive = jdbc.query(
                "SELECT id, name, price FROM product WHERE price >= ? ORDER BY id",
                (rs, rowNum) -> new Product(rs.getInt("id"), rs.getString("name"), rs.getInt("price")),
                100);

        System.out.println("高价商品：" + expensive);
    }
}`,
                output: '高价商品：[1:机械键盘(￥299)]',
                lineNotes: {
                  31: '`jdbc.update` 用 `?` 占位符安全插入两行记录，无需手动开关 `Connection` 或 `PreparedStatement`。',
                  35: '`WHERE price >= ?` 的参数 `100` 放在 `query(...)` 最后一个可变参数位置传入。',
                  36: '`RowMapper<Product>` 用 JDK 1.8 Lambda `(rs, rowNum) -> new Product(...)` 把每一行结果集（`ResultSet`）映射成干净的 Java 对象！',
                },
                takeaway: '**小提醒**：查多行用 `jdbc.query(...)`（查不到记录时会温和地返回空列表 `[]`，绝不抛异常）；而查单值/单行的 `jdbc.queryForObject(...)` 如果查出 0 行会抛 `EmptyResultDataAccessException`！',
              },
              {
                name: '场景 2：真实攻防现场——字符串硬拼 SQL 被一行击穿 vs ? 预编译稳如泰山',
                code: `package demo;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class SqlInjectionDefenseDemo {
    public static void main(String[] args) {
        DriverManagerDataSource ds = new DriverManagerDataSource(
                "jdbc:h2:mem:c18l2_sec;DB_CLOSE_DELAY=-1", "sa", "");
        JdbcTemplate jdbc = new JdbcTemplate(ds);

        jdbc.execute("CREATE TABLE admin_user (username VARCHAR(40), role VARCHAR(20))");
        jdbc.update("INSERT INTO admin_user VALUES ('admin', 'SUPER'), ('guest', 'READ')");

        String hackerInput = "nobody' OR '1'='1";

        String unsafeSql = "SELECT COUNT(*) FROM admin_user WHERE username = '" + hackerInput + "'";
        Integer unsafeHits = jdbc.queryForObject(unsafeSql, Integer.class);

        Integer safeHits = jdbc.queryForObject(
                "SELECT COUNT(*) FROM admin_user WHERE username = ?",
                Integer.class,
                hackerInput);

        System.out.println("危险拼接 SQL 查出条数（防线被攻破！）= " + unsafeHits);
        System.out.println("安全 ? 占位符查出条数（完全免疫！）= " + safeHits);
    }
}`,
                output: '危险拼接 SQL 查出条数（防线被攻破！）= 2\n安全 ? 占位符查出条数（完全免疫！）= 0',
                lineNotes: {
                  15: '攻击者输入的并不是正常账号名，而是精心构造的闭合单引号载荷 `"nobody\' OR \'1\'=\'1"`。',
                  17: '硬拼出来的 SQL 变成了 `WHERE username = \'nobody\' OR \'1\'=\'1\'`（相当于 MyBatis 误写 `${username}`），瞬间绕过验证匹配出全表 `2` 个管理员！',
                  20: '改用 `?` 预编译占位符（相当于 MyBatis 标准 `#{username}`），数据库把整串 `"nobody\' OR \'1\'=\'1"` 老老实实当普通名字去找，结果自然是安全的 `0`！',
                },
                takeaway: '**刻进骨子里的安全红线**：Java 里绝不用 `+` 拼用户输入进 SQL；MyBatis 里传值一律写 **`#{param}`**，看到同事写 `${param}` 立刻亮红牌检查白名单！',
              },
            ],
          },
        },
        {
          id: 'c18l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在使用 MyBatis 编写登录查询 `<select id="findByName">SELECT * FROM users WHERE username = ???</select>` 时，`???` 处应该怎么写才能防止 SQL 注入？',
            options: [
              '`\'${username}\'`',
              '`#{username}`（不加外部单引号，底层自动走 JDBC `PreparedStatement` 的 `?` 参数绑定）',
              '`$${username}`',
              '直接用 Java 字符串拼好整条 SQL 传进去',
            ],
            answerIndex: 1,
            explanation: '`#{username}` 会被 MyBatis 编译为安全的 `?` 占位符并通过 `ps.setString(1, username)` 赋值（注意外面**不要**再画蛇添足套单引号）；而 `\'${username}\'` 是原样文本替换，存在致命的 SQL 注入漏洞！',
          },
        },
        {
          id: 'c18l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '使用 `JdbcTemplate.query(sql, rowMapper, args...)` 查询列表时，如果数据库中没有任何一行满足 `WHERE` 条件，它会返回长度为 `0` 的空 `List`（`[]`），而不会返回 `null` 或抛异常。',
            answer: true,
            explanation: '`jdbc.query(...)` 非常友好，没查到数据时永远返回非空的空列表 `[]`，你可以直接放心 `for` 遍历或直接返回给前端；只有单行查询 `queryForObject` 在 0 行或 >1 行时才会抛异常。',
          },
        },
        {
          id: 'c18l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c18l2-jdbctemplate',
            task: '在已建好表 `books(title VARCHAR(80), stock INT)` 的 H2 内存库中，使用 `JdbcTemplate` 的 **`?` 参数化查询**完成两步操作：① 插入一本新书 `(newTitle, newStock)`；② 查询所有库存 `stock >= minStock` 的书名列表（按 `title` 字母升序 `ORDER BY title ASC`），输出这些书名用逗号连接的结果（若为空输出 `"NONE"`）。',
            io: `输入：三项（新书名 newTitle、新书库存 newStock、最低库存门槛 minStock）
输出：所有 stock >= minStock 的书名按字典序逗号连接；若没有满足条件的书输出 NONE
样例：输入 SpringBoot 15 10（库中预置 Java8=20, CPrimer=5）→ 输出 Java8,SpringBoot
约束：INSERT 与 SELECT 必须全部使用 ? 占位符参数化执行，严禁拼接 SQL 字符串。`,
            skeleton: `package demo;

import java.util.List;
import java.util.Scanner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String newTitle = scanner.next();
        int newStock = scanner.nextInt();
        int minStock = scanner.nextInt();

        DriverManagerDataSource ds = new DriverManagerDataSource(
                "jdbc:h2:mem:ex18_2_" + System.nanoTime() + ";DB_CLOSE_DELAY=-1", "sa", "");
        JdbcTemplate jdbc = new JdbcTemplate(ds);

        jdbc.execute("CREATE TABLE books (title VARCHAR(80), stock INT)");
        jdbc.update("INSERT INTO books (title, stock) VALUES (?, ?)", "Java8", 20);
        jdbc.update("INSERT INTO books (title, stock) VALUES (?, ?)", "CPrimer", 5);

        // 1. 使用 jdbc.update 和 ? 占位符插入 (newTitle, newStock)

        // 2. 使用 jdbc.query 查询 stock >= ? 的书名（ORDER BY title ASC），为空输出 NONE，否则逗号连接输出
    }
}`,
            hints: [
              '概念回顾：插入写 `jdbc.update("INSERT INTO books (title, stock) VALUES (?, ?)", newTitle, newStock);`。',
              '解题方向：查询单列 `String` 列表可以写 `List<String> list = jdbc.query("SELECT title FROM books WHERE stock >= ? ORDER BY title ASC", (rs, i) -> rs.getString("title"), minStock);`。',
              '输出拼接：`System.out.println(list.isEmpty() ? "NONE" : String.join(",", list));`。',
            ],
            tests: [
              {
                label: '新增书籍达标并按书名排序',
                kind: 'normal',
                stdin: 'SpringBoot 15 10\n',
                expectedStdout: 'Java8,SpringBoot\n',
              },
              {
                label: '门槛过高无任何书籍满足',
                kind: 'edge',
                stdin: 'GoGuide 8 50\n',
                expectedStdout: 'NONE\n',
              },
              {
                label: '书名含单引号特殊字符（测试参数化防崩防注入！）',
                kind: 'tricky',
                stdin: "O'ReillyJava 30 25\n",
                expectedStdout: "O'ReillyJava\n",
              },
            ],
            answer: `package demo;

import java.util.List;
import java.util.Scanner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String newTitle = scanner.next();
        int newStock = scanner.nextInt();
        int minStock = scanner.nextInt();

        DriverManagerDataSource ds = new DriverManagerDataSource(
                "jdbc:h2:mem:ex18_2_" + System.nanoTime() + ";DB_CLOSE_DELAY=-1", "sa", "");
        JdbcTemplate jdbc = new JdbcTemplate(ds);

        jdbc.execute("CREATE TABLE books (title VARCHAR(80), stock INT)");
        jdbc.update("INSERT INTO books (title, stock) VALUES (?, ?)", "Java8", 20);
        jdbc.update("INSERT INTO books (title, stock) VALUES (?, ?)", "CPrimer", 5);

        jdbc.update("INSERT INTO books (title, stock) VALUES (?, ?)", newTitle, newStock);

        List<String> titles = jdbc.query(
                "SELECT title FROM books WHERE stock >= ? ORDER BY title ASC",
                (rs, rowNum) -> rs.getString("title"),
                minStock);

        System.out.println(titles.isEmpty() ? "NONE" : String.join(",", titles));
    }
}`,
            answerWhy:
              '看第 3 组易错测试 `"O\'ReillyJava"`（书名本身带单引号）：如果你用字符串硬拼 SQL 当场就会报 SQL 语法错误崩溃；而走 `?` 预编译占位符不仅防住了注入，连带单引号的正常业务数据也能丝滑写入并查出！',
          },
        },
        {
          id: 'c18l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**一切参数走预编译**：`JdbcTemplate` 全程用 `?` 传参，MyBatis 全程用 `#{param}` 传参——既防 SQL 注入，又能让数据库复用 SQL 执行计划并安全处理带单引号的正常文本。',
              },
              {
                kind: 'general',
                text: '**生产必配连接池**：线上服务依赖 `HikariCP`（Spring Boot 2.7 默认内置）复用数据库连接，合理配置 `maximum-pool-size` 与连接超时。',
              },
              {
                kind: 'general',
                text: '**查表只取所需列**：养成显式写出 `SELECT id, name, price` 的习惯，尽量别写 `SELECT *`，既省网络带宽，表结构加减无关列时也不易出错。',
              },
              {
                kind: 'scenario',
                text: '商品查询与注入攻防实验完整验证了关系型数据库读写与参数化防护的威力。',
              },
            ],
          },
        },
        {
          id: 'c18l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '// MyBatis 模糊查询写成：\nWHERE title LIKE \'%${keyword}%\'',
                why: '为了图方便拼百分号用了 `${}`，直接给整个搜索框开了个 SQL 注入大后门！',
                right: '用 SQL 函数拼接配合 `#{}`：`WHERE title LIKE CONCAT(\'%\', #{keyword}, \'%\')`（或在 Java 里拼好 `"%" + keyword + "%"` 再传给 `#{kw}`）！',
              },
              {
                wrong: 'User u = jdbc.queryForObject("SELECT ... WHERE mobile = ?", mapper, mobile);\n// 以为查不到用户会像 Map.get 一样返回 null',
                why: '`JdbcTemplate.queryForObject` 要求结果**必须恰好有 1 行**，0 行会直接抛 `EmptyResultDataAccessException`！',
                right: '可能查不到记录时，用 `List<User> list = jdbc.query(...)`，再判断 `list.isEmpty() ? null : list.get(0)`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c18l3',
      chapter: 18,
      title: '@Transactional 声明式事务：怎么保证多步写库“同生共死”',
      summary: 'A 扣了钱、B 还没加上钱就断电报错怎么办？站在方法门外的 @Transactional 代理帮你自动全盘回滚——前提是你别踩三大事务失效巨坑！',
      steps: [
        {
          id: 'c18l3-s1',
          type: 'goal',
          content: {
            text: '理解数据库事务“要么全成、要么全撤（原子性）”的本质，看透 `@Transactional` 就是第 16 章学过的 **Spring AOP 动态代理**，并在真实 H2 数据库上亲手排掉生产中最致命的三大事务失效雷区。',
            checklist: [
              '明白 @Transactional 代理是怎么在进门前开事务、正常出门提交、见异常飞出回滚的',
              '养成永远写 @Transactional(rollbackFor = Exception.class) 的实战习惯',
              '一口说出三大事务失效坑：受检异常未配 rollbackFor、自己 catch 吞异常、同类 this 自调用',
            ],
          },
        },
        {
          id: 'c18l3-s2',
          type: 'concept',
          content: {
            title: '把第 16 章的 AOP 代理派去管账本：这就是 @Transactional',
            paragraphs: [
              '想象最经典的转账动作：第一步执行 SQL 把 Ada 余额减 `30`；第二步给 Bob 余额加 `30`。如果第一步刚在数据库里执行完，第二步因为网络抖动或写对账单报错中断了——没有事务保护的话，Ada 的 30 块钱就凭空消失了！**数据库事务（Transaction）** 就是把这几条 SQL 绑成一根绳上的蚂蚱：全部平安跑完才正式拍板落盘（**`COMMIT` 提交**）；只要中间任何一步出岔子，立刻时光倒流把刚才改了一半的数据全部撤回原样（**`ROLLBACK` 回滚**）！',
              '在 Spring / Spring Boot 里，你不需要手写 `conn.setAutoCommit(false)` 和 `conn.rollback()`，只需在 `Service` 的 `public` 方法头顶贴一张 **`@Transactional`**——**它的底层 100% 就是第 16 章学过的 Spring AOP 动态代理！** 代理替身站在你的方法大门外干三件事：① 进门前从连接池借一个数据库连接，关掉自动提交开启事务（并绑定到当前线程 `ThreadLocal` 上，让你方法里调的所有 `Repository` 共用这同一个连接！）；② 放行执行你的业务方法；③ 如果你平平安安走出大门就 **`COMMIT`**，如果看到**符合回滚条件的异常从大门里飞出来**就立刻 **`ROLLBACK`**！',
              '**正因为代理站在大门外看异常，生产上 90% 的“加了 `@Transactional` 怎么没回滚？！”悬案全都出自下面三大巨坑**：',
            ],
            table: {
              headers: ['三大事务失效巨坑', '为什么代理没帮你回滚？', '标准根治写法'],
              rows: [
                ['**坑 1：抛了受检异常（如 `IOException`）却只写了裸 `@Transactional`**', 'Spring 历史默认规定**只对 `RuntimeException` 和 `Error` 自动回滚**！遇到受检 `Exception` 飞出来，默认居然照常 `COMMIT` 提交！', '**铁律**：写事务一律显式写全 **`@Transactional(rollbackFor = Exception.class)`**！'],
                ['**坑 2：方法内部自己写 `try-catch` 把异常吃掉了**', '异常在屋里就被你 `catch` 按住了，走出大门时风平浪静，门外的代理以为大功告成直接 `COMMIT`！', '在事务方法里别乱吞异常；非 `catch` 不可时，在 `catch` 块里重抛 `throw new BizException(...)`！'],
                ['**坑 3：同一个类里无事务方法 `a()` 直接调 `this.b()`，或方法写成 `private`**', '回扣第 16 章 AOP 原理：`this.b()` 在原始对象屋里直跳，压根没过门外的代理壳！`private` 方法则根本无法被 CGLIB 子类重写代理！', '事务方法必须是 **`public`**，且由**外部另一个 Bean** 注入调用！'],
              ],
            },
            note: '附加性能铁律：**事务包裹的范围要像手术刀一样精准短小**！千万别在 `@Transactional` 方法里面去调慢吞吞的外部 HTTP 接口、发邮件或上传大文件——否则那个宝贵的数据库连接会被白白占着好几秒不归还，几十个并发请求进来瞬间把整个数据库连接池耗干（报 `Connection is not available, request timed out`）！先把远程请求在事务外做好，只把纯粹的几步数据库写操作包进 `@Transactional`！',
          },
        },
        {
          id: 'c18l3-s3',
          type: 'example',
          content: {
            intro: '下面用真实 H2 数据库 + `DataSourceTransactionManager` 现场跑转账 SQL，亲眼见证回滚与踩坑差距！',
            scenarios: [
              {
                name: '场景 1：真实 H2 转账——中途抛异常触发 @Transactional 自动回滚，一分钱不丢',
                code: `package demo;

import javax.annotation.PostConstruct;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.Transactional;

public class TxRollbackDemo {
    @Service
    static class BankService {
        private final JdbcTemplate jdbc;

        public BankService(JdbcTemplate jdbc) {
            this.jdbc = jdbc;
        }

        @PostConstruct
        public void initTable() {
            jdbc.execute("CREATE TABLE wallet (user_name VARCHAR(20) PRIMARY KEY, bal INT)");
            jdbc.update("INSERT INTO wallet VALUES ('Ada', 100), ('Bob', 50)");
        }

        @Transactional(rollbackFor = Exception.class)
        public void transfer(String from, String to, int amount, boolean simulateCrash) {
            jdbc.update("UPDATE wallet SET bal = bal - ? WHERE user_name = ?", amount, from);
            if (simulateCrash) {
                throw new IllegalStateException("网络中断，加款失败");
            }
            jdbc.update("UPDATE wallet SET bal = bal + ? WHERE user_name = ?", amount, to);
        }

        public String snapshot() {
            Integer ada = jdbc.queryForObject("SELECT bal FROM wallet WHERE user_name = 'Ada'", Integer.class);
            Integer bob = jdbc.queryForObject("SELECT bal FROM wallet WHERE user_name = 'Bob'", Integer.class);
            return "Ada=" + ada + ", Bob=" + bob;
        }
    }

    @Configuration
    @EnableTransactionManagement
    @Import(BankService.class)
    static class TxConfig {
        @Bean
        public DataSource dataSource() {
            return new DriverManagerDataSource("jdbc:h2:mem:c18l3_ok;DB_CLOSE_DELAY=-1", "sa", "");
        }

        @Bean
        public JdbcTemplate jdbcTemplate(DataSource ds) {
            return new JdbcTemplate(ds);
        }

        @Bean
        public PlatformTransactionManager txManager(DataSource ds) {
            return new DataSourceTransactionManager(ds);
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(TxConfig.class)) {
            BankService bank = ctx.getBean(BankService.class);

            bank.transfer("Ada", "Bob", 30, false);
            System.out.println("第1笔正常转账30后 -> " + bank.snapshot());

            try {
                bank.transfer("Ada", "Bob", 50, true);
            } catch (IllegalStateException e) {
                System.out.println("第2笔中途报错：" + e.getMessage());
            }
            System.out.println("回滚保护后的余额 -> " + bank.snapshot());
        }
    }
}`,
                output: '第1笔正常转账30后 -> Ada=70, Bob=80\n第2笔中途报错：网络中断，加款失败\n回滚保护后的余额 -> Ada=70, Bob=80',
                lineNotes: {
                  29: '规范标配：`@Transactional(rollbackFor = Exception.class)`。',
                  31: '第 2 笔转账时，这句扣掉 Ada 50 元的 `UPDATE` SQL **已经实实在在发给 H2 数据库执行了**！',
                  33: '紧接着抛出异常飞出 `transfer` 大门，外层的事务代理立刻下令 `ROLLBACK`，刚才扣掉的 50 元瞬间恢复原状！',
                  46: '在纯 Spring 中贴 `@EnableTransactionManagement` 启用事务代理；在 Spring Boot 中引入 `starter-jdbc` 后连这句和下面的 `txManager` 都由自动装配全包了！',
                },
                takeaway: '**动手试一试**：点右上角「改代码试跑」，把第 29 行的 `@Transactional(...)` 注释掉再点运行，你会亲眼看到第 2 笔报错后 Ada 余额变成了惨烈的 **`Ada=20, Bob=80`**（50 块钱当场人间蒸发）！',
              },
              {
                name: '场景 2：惊魂对比——受检异常遇到裸 @Transactional 竟然不回滚 vs rollbackFor 救场',
                code: `package demo;

import java.io.IOException;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.Transactional;

public class CheckedRollbackCompareDemo {
    @Service
    static class AuditPayService {
        private final JdbcTemplate jdbc;

        public AuditPayService(JdbcTemplate jdbc) {
            this.jdbc = jdbc;
        }

        @Transactional
        public void unsafePay() throws IOException {
            jdbc.update("UPDATE acc SET bal = bal - 40 WHERE id = 1");
            throw new IOException("写审计文件失败（受检异常）");
        }

        @Transactional(rollbackFor = Exception.class)
        public void safePay() throws IOException {
            jdbc.update("UPDATE acc SET bal = bal - 40 WHERE id = 1");
            throw new IOException("写审计文件失败（受检异常）");
        }
    }

    @Configuration
    @EnableTransactionManagement
    @Import(AuditPayService.class)
    static class Config {
        @Bean
        public DataSource ds() {
            return new DriverManagerDataSource("jdbc:h2:mem:c18l3_chk;DB_CLOSE_DELAY=-1", "sa", "");
        }
        @Bean
        public JdbcTemplate jdbc(DataSource ds) {
            JdbcTemplate t = new JdbcTemplate(ds);
            t.execute("CREATE TABLE acc (id INT PRIMARY KEY, bal INT)");
            t.update("INSERT INTO acc VALUES (1, 100)");
            return t;
        }
        @Bean
        public PlatformTransactionManager tx(DataSource ds) {
            return new DataSourceTransactionManager(ds);
        }
    }

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(Config.class)) {
            AuditPayService svc = ctx.getBean(AuditPayService.class);
            JdbcTemplate jdbc = ctx.getBean(JdbcTemplate.class);

            try { svc.unsafePay(); } catch (IOException ignored) {}
            System.out.println("裸 @Transactional 抛 IOException 后余额 = "
                    + jdbc.queryForObject("SELECT bal FROM acc WHERE id = 1", Integer.class));

            try { svc.safePay(); } catch (IOException ignored) {}
            System.out.println("配了 rollbackFor=Exception.class 后余额 = "
                    + jdbc.queryForObject("SELECT bal FROM acc WHERE id = 1", Integer.class));
        }
    }
}`,
                output: '裸 @Transactional 抛 IOException 后余额 = 60\n配了 rollbackFor=Exception.class 后余额 = 60',
                lineNotes: {
                  23: '`unsafePay` 只写了裸 `@Transactional`：抛出受检 `IOException` 后，事务竟然**被提交了**，余额从 `100` 扣成了 `60`！',
                  29: '`safePay` 写全了 `@Transactional(rollbackFor = Exception.class)`：同样抛 `IOException`，这回触发了回滚，余额稳稳保在 `60` 没再被错扣成 `20`！',
                },
                takeaway: '**肌肉记忆**：在团队代码规范里直接把 **`@Transactional(rollbackFor = Exception.class)`** 定为唯一标准写法，彻底消灭受检异常漏回滚隐患。',
              },
            ],
          },
        },
        {
          id: 'c18l3-lab',
          type: 'lab',
          content: {
            labId: 'springboot-request-tx',
            title: 'Spring Boot 请求全链路与 @Transactional 事务回滚沙盘',
            intro: '依次切换「正常转账」「抛 RuntimeException」「抛受检 Exception 未配 rollbackFor」「自己 try-catch 吞异常」四个真实场景，把 HTTP 请求到数据库事务提交/回滚的整条大动脉彻底印在脑海里！',
          },
        },
        {
          id: 'c18l3-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在 `@Service class OrderService` 中，贴了 `@Transactional(rollbackFor = Exception.class)` 的 `public void pay()` 方法内部写成了 `try { deductDb(); int x = 1 / 0; } catch (Exception e) { System.out.println("出错啦"); }`（没再往外抛异常）。执行 `orderService.pay()` 后数据库里的 `deductDb()` 扣款会回滚吗？',
            options: [
              '会回滚，只要方法里发生过异常 Spring 就能感知到',
              '**不会回滚（直接被提交了）！** 因为异常在方法内部被 `catch` 吞掉了，没飞出方法大门，门外的事务代理以为方法正常执行完毕，直接执行了 `COMMIT`！',
              '会抛出编译错误',
              '数据库会死锁',
            ],
            answerIndex: 1,
            explanation: '生产事故重灾区！事务代理全靠在 `pjp.proceed()` 外面 `catch` 飞出来的异常决定回滚；你在屋里把异常捂住不往外抛，代理就当无事发生直接提交了！（如果必须在内部 catch 做点处理，处理完必须重新 `throw` 出去，或显式调 `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()`。）',
          },
        },
        {
          id: 'c18l3-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '在没有配置 `rollbackFor` 属性的默认 `@Transactional` 方法中，抛出受检异常 `java.sql.SQLException` 或 `java.io.IOException` 时，Spring 默认**不会**回滚事务。',
            answer: true,
            explanation: '完全正确！Spring 默认回滚策略 `rollbackOn` 只认 `ex instanceof RuntimeException || ex instanceof Error`。所以养成随手写 `@Transactional(rollbackFor = Exception.class)` 的习惯至关重要。',
          },
        },
        {
          id: 'c18l3-s5',
          type: 'coding',
          content: {
            exerciseId: 'c18l3-transactional',
            task: '修复 `TransferService.movePoints` 方法上的事务隐患：该方法在扣减 `A` 的积分后会检查受检异常条件（当 `failWithChecked` 为 `true` 时抛出受检 `Exception("audit_fail")`），且原代码还错误地用 `try-catch` 吞了异常或未配完整回滚。请为其加上正确的 **`@Transactional(rollbackFor = Exception.class)`** 确保正常时 `A` 减 `B` 加提交成功，抛受检异常时**自动回滚**使 `A` 和 `B` 积分保持原状！',
            io: `输入：转账积分数 amount（整数）与是否触发受检异常故障 failFlag（true 或 false）
输出：调用结束后数据库里 A 与 B 的最终积分，格式为 A=<a分>,B=<b分>（初始 A=100, B=100）
样例：输入 30 false → 输出 A=70,B=130；输入 40 true → 触发受检异常并回滚 → 输出 A=100,B=100
约束：在 movePoints 上正确配置 @Transactional(rollbackFor = Exception.class)，且不要吞掉异常。`,
            skeleton: `package demo;

import java.util.Scanner;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.Transactional;

public class Main {
    @Service
    static class TransferService {
        private final JdbcTemplate jdbc;

        public TransferService(JdbcTemplate jdbc) {
            this.jdbc = jdbc;
        }

        // 请加上正确的 @Transactional 注解，使其对受检 Exception 也能自动回滚！
        public void movePoints(int amount, boolean failWithChecked) throws Exception {
            jdbc.update("UPDATE points SET score = score - ? WHERE user_id = 'A'", amount);
            if (failWithChecked) {
                throw new Exception("audit_fail");
            }
            jdbc.update("UPDATE points SET score = score + ? WHERE user_id = 'B'", amount);
        }
    }

    @Configuration
    @EnableTransactionManagement
    @Import(TransferService.class)
    static class AppConfig {
        @Bean
        public DataSource dataSource() {
            return new DriverManagerDataSource(
                    "jdbc:h2:mem:ex18_3_" + System.nanoTime() + ";DB_CLOSE_DELAY=-1", "sa", "");
        }

        @Bean
        public JdbcTemplate jdbcTemplate(DataSource ds) {
            JdbcTemplate t = new JdbcTemplate(ds);
            t.execute("CREATE TABLE points (user_id VARCHAR(10) PRIMARY KEY, score INT)");
            t.update("INSERT INTO points VALUES ('A', 100), ('B', 100)");
            return t;
        }

        @Bean
        public PlatformTransactionManager txManager(DataSource ds) {
            return new DataSourceTransactionManager(ds);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int amount = scanner.nextInt();
        boolean fail = scanner.nextBoolean();

        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(AppConfig.class)) {
            TransferService svc = ctx.getBean(TransferService.class);
            JdbcTemplate jdbc = ctx.getBean(JdbcTemplate.class);
            try {
                svc.movePoints(amount, fail);
            } catch (Exception ignored) {
                // 调用方在事务代理外层捕获异常后继续查询核对账目
            }
            Integer a = jdbc.queryForObject("SELECT score FROM points WHERE user_id = 'A'", Integer.class);
            Integer b = jdbc.queryForObject("SELECT score FROM points WHERE user_id = 'B'", Integer.class);
            System.out.println("A=" + a + ",B=" + b);
        }
    }
}`,
            hints: [
              '概念回顾：`movePoints` 抛出的是受检 `new Exception("audit_fail")`；如果只贴无参 `@Transactional`，遇到受检异常不会回滚，`A` 会白白被扣掉积分！',
              '解题方向：在 `public void movePoints` 头顶加上 `@Transactional(rollbackFor = Exception.class)`。',
              '关键理解：注意 `main` 里的 `try-catch` 是在**事务代理大门外面**接异常，完全不影响代理先完成回滚再把异常抛给 `main`！',
            ],
            tests: [
              {
                label: '正常划转积分提交生效',
                kind: 'normal',
                stdin: '30 false\n',
                expectedStdout: 'A=70,B=130\n',
              },
              {
                label: '中途抛受检 Exception 自动全额回滚',
                kind: 'tricky',
                stdin: '40 true\n',
                expectedStdout: 'A=100,B=100\n',
              },
              {
                label: '全额 100 分划转边界',
                kind: 'edge',
                stdin: '100 false\n',
                expectedStdout: 'A=0,B=200\n',
              },
            ],
            answer: `package demo;

import java.util.Scanner;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.Transactional;

public class Main {
    @Service
    static class TransferService {
        private final JdbcTemplate jdbc;

        public TransferService(JdbcTemplate jdbc) {
            this.jdbc = jdbc;
        }

        @Transactional(rollbackFor = Exception.class)
        public void movePoints(int amount, boolean failWithChecked) throws Exception {
            jdbc.update("UPDATE points SET score = score - ? WHERE user_id = 'A'", amount);
            if (failWithChecked) {
                throw new Exception("audit_fail");
            }
            jdbc.update("UPDATE points SET score = score + ? WHERE user_id = 'B'", amount);
        }
    }

    @Configuration
    @EnableTransactionManagement
    @Import(TransferService.class)
    static class AppConfig {
        @Bean
        public DataSource dataSource() {
            return new DriverManagerDataSource(
                    "jdbc:h2:mem:ex18_3_" + System.nanoTime() + ";DB_CLOSE_DELAY=-1", "sa", "");
        }

        @Bean
        public JdbcTemplate jdbcTemplate(DataSource ds) {
            JdbcTemplate t = new JdbcTemplate(ds);
            t.execute("CREATE TABLE points (user_id VARCHAR(10) PRIMARY KEY, score INT)");
            t.update("INSERT INTO points VALUES ('A', 100), ('B', 100)");
            return t;
        }

        @Bean
        public PlatformTransactionManager txManager(DataSource ds) {
            return new DataSourceTransactionManager(ds);
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int amount = scanner.nextInt();
        boolean fail = scanner.nextBoolean();

        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(AppConfig.class)) {
            TransferService svc = ctx.getBean(TransferService.class);
            JdbcTemplate jdbc = ctx.getBean(JdbcTemplate.class);
            try {
                svc.movePoints(amount, fail);
            } catch (Exception ignored) {
            }
            Integer a = jdbc.queryForObject("SELECT score FROM points WHERE user_id = 'A'", Integer.class);
            Integer b = jdbc.queryForObject("SELECT score FROM points WHERE user_id = 'B'", Integer.class);
            System.out.println("A=" + a + ",B=" + b);
        }
    }
}`,
            answerWhy:
              '`@Transactional(rollbackFor = Exception.class)` 将所有 `Exception` 纳入代理回滚名单：当 `failWithChecked=true` 抛出受检异常穿过代理边界时，代理立即向 H2 执行 `ROLLBACK`，A 刚扣掉的 40 分毫发无损地恢复为 100 分。',
          },
        },
        {
          id: 'c18l3-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**声明式事务标准签名**：在 `Service` 层的 **`public`** 方法上统一写 **`@Transactional(rollbackFor = Exception.class)`**；纯查询多表一致性读取可加 `readOnly = true`。',
              },
              {
                kind: 'general',
                text: '**死记三大失效雷区**：① 漏配 `rollbackFor = Exception.class` 遇到受检异常；② 方法内部 `try-catch` 把异常吞了没往外抛；③ 同一个类里用 `this.xxx()` 自调用绕过了 AOP 代理壳（或方法非 `public`）。',
              },
              {
                kind: 'general',
                text: '**保持短事务不占连接**：严禁把外部 HTTP RPC 调用、文件上传、休眠等待塞进 `@Transactional` 里面，防止拖垮数据库连接池。',
              },
              {
                kind: 'scenario',
                text: '恭喜你！从 `.java` 字节码与栈堆内存，一路闯过面向对象、集合泛型、Java 8 Lambda/Stream、多线程与反射动态代理，最终亲手跑通了 **JDK 1.8 + Spring 5.3 + Spring Boot 2.7** 的完整 Web 与数据库事务闭环！',
              },
            ],
          },
        },
        {
          id: 'c18l3-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '@Transactional(rollbackFor = Exception.class)\npublic void createOrder() {\n    orderRepo.insert(order);\n    httpClient.post("https://slow-erp.com/notify"); // 外部接口卡了 15 秒！\n}',
                why: '大事务杀手！外部 HTTP 卡住的 15 秒里，这个线程手里的数据库连接一直占着不放，并发一来 20 个请求直接把整个服务的数据库连接池堵死！',
                right: '数据库短事务只做落库（几毫秒提交释放连接），通知外部系统放到事务提交之后或发异步消息重试。',
              },
              {
                wrong: '@Service\npublic class OrderService {\n    public void batchImport(List<Row> rows) {\n        for (Row r : rows) { this.saveSingle(r); } // 自调用！\n    }\n    @Transactional(rollbackFor = Exception.class)\n    public void saveSingle(Row r) { ... }\n}',
                why: '外部调的是无事务的 `batchImport`，里面调 `this.saveSingle(r)` 没过代理，`saveSingle` 上的 `@Transactional` 100% 失效！',
                right: '把 `saveSingle` 抽到独立的 `RowTxService` Bean 中注入调用。',
              },
            ],
          },
        },
      ],
    },
  ],
}

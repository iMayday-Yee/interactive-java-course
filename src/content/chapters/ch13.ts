import type { Chapter } from '../../types/content'

export const chapter13: Chapter = {
  id: 'chapter-13',
  number: 13,
  title: 'IO 基础',
  subtitle: '图片压缩包走字节流、文本走显式指定 UTF-8 的字符流；日常读写文件认准 JDK 1.8 的 Paths.get 与 Files 工具箱。',
  lessons: [
    {
      id: 'c13l1',
      chapter: 13,
      title: '字节流与字符流',
      summary: '看到 Stream 结尾是搬运原始字节（0~255，读完返 -1），看到 Reader/Writer 结尾是按字符集翻译文本（按行读完返 null）。',
      steps: [
        {
          id: 'c13l1-s1',
          type: 'goal',
          content: {
            text: '一眼从类名看穿 Java IO 家族的分工，养成读写文本永远显式传 `StandardCharsets.UTF_8` 的好习惯，熟练用 `BufferedReader` 按行读文本。',
            checklist: [
              '分清字节流（InputStream/OutputStream）与字符流（Reader/Writer）',
              '记住两个结束暗号：read() 返回 -1，readLine() 返回 null',
              '知道 InputStreamReader 是把“字节”按 UTF-8 翻译成“字符”的转换桥',
            ],
          },
        },
        {
          id: 'c13l1-s2',
          type: 'concept',
          content: {
            title: 'Java IO 类名虽多，其实就认两套词根',
            paragraphs: [
              '刚看 `java.io` 包时容易被十几个长长的类名唬住，其实只要看名字尾巴就全清了：',
              '① 尾巴叫 **`InputStream` / `OutputStream`（字节流）**：它是原汁原味的搬运工，一个字节一个字节（`byte`）原样搬运，绝不擅自做任何字符编码翻译。传图片、PDF、压缩包、加密二进制数据**必须用字节流**（单字节 `read()` 返回 `0~255` 的整数，读到末尾没数据了返回 **`-1`**）。',
              '② 尾巴叫 **`Reader` / `Writer`（字符流）**：专门伺候人类可读的文本（`.txt / .json / .csv`）。因为磁盘上存的终归是字节，必须靠**字符编码（比如 `UTF-8`）**才能把 3 个字节拼回一个汉字 `char`。其中 **`InputStreamReader`** 就是架在字节流和字符流之间的翻译桥——**架桥时一定要显式传 `StandardCharsets.UTF_8`**（否则在 Windows 中文系统上默认按 `GBK` 解码，一读 UTF-8 文件全变乱码！）。外面再套一层带缓冲池的 **`BufferedReader`**，就能爽快地调 `.readLine()` 一行一行读了（读到末尾返回 **`null`**）。',
            ],
            table: {
              headers: ['你要处理什么', '认准哪套基类', 'JDK 1.8 最常用组合', '读到末尾的结束信号'],
              rows: [
                ['图片、音视频、zip、任意二进制', '`InputStream` / `OutputStream`', '`BufferedInputStream` + `byte[]` 缓冲数组成块搬运', '`read(...)` 返回 **`-1`**'],
                ['纯文本（按行读取）', '`Reader` / `Writer`', '`new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))`', '`readLine()` 返回 **`null`**'],
              ],
            },
            note: '为什么单字节 `in.read()` 的返回类型是 `int` 而不是 `byte`？因为一个字节本身就有可能是 `0xFF`（即有符号 `byte` 的 `-1`）！如果返回 `byte`，你根本分不清是“真读到了数值为 `-1` 的二进制数据”还是“文件读到头结束了”；扩成 `int` 后，真数据变成正数 `0 ~ 255`，把负数 **`-1`** 专门留给“流结束（EOF）”当信号，设计得非常巧妙！',
          },
        },
        {
          id: 'c13l1-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：字节流成块读取（模拟拷贝二进制数据）',
                code: `import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

public class ByteCopyDemo {
    public static void main(String[] args) throws IOException {
        byte[] raw = "Hello, JDK 1.8!".getBytes(StandardCharsets.UTF_8);
        try (ByteArrayInputStream in = new ByteArrayInputStream(raw);
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8];
            int len;
            while ((len = in.read(buffer)) != -1) {
                out.write(buffer, 0, len);
            }
            System.out.println(new String(out.toByteArray(), StandardCharsets.UTF_8));
        }
    }
}`,
                output: 'Hello, JDK 1.8!',
                lineNotes: {
                  9: '所有流统统放进 `try (...)` 圆括号，用完自动关闭。',
                  11: '准备一个固定大小的搬运小推车 `byte[8]`（实战拷贝文件常设 `new byte[8192]` 即 `8KB`），比一个字节一个字节搬快几百倍！',
                  13: '`len = in.read(buffer)` 返回这次实际装了几个字节；返回 `-1` 代表彻底搬完了。',
                  14: '**必看细节**：一定要写 `out.write(buffer, 0, len)`（装了多少倒多少）！因为最后一趟小推车往往没装满，直接 `write(buffer)` 会把上一趟残留的尾巴垃圾字节也倒进去！',
                },
                takeaway: '**JDK 1.8 拷贝流标准四行模板**：`byte[] buf = new byte[8192]; int len; while ((len = in.read(buf)) != -1) out.write(buf, 0, len);`。',
              },
              {
                name: '场景 2：显式指定 UTF-8 + BufferedReader 逐行读文本',
                code: `import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

public class ReadLinesDemo {
    public static void main(String[] args) throws IOException {
        byte[] utf8Bytes = "第一行：配置加载\\n第二行：启动成功".getBytes(StandardCharsets.UTF_8);
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(new ByteArrayInputStream(utf8Bytes), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                System.out.println("读到 -> " + line);
            }
        }
    }
}`,
                output: '读到 -> 第一行：配置加载\n读到 -> 第二行：启动成功',
                lineNotes: {
                  10: '典型“俄罗斯套娃”装饰器模式：最里层拿字节流 → 中间 `InputStreamReader` 按 `UTF-8` 解码成字符 → 最外层 `BufferedReader` 攒成整行加速。',
                  13: '`readLine()` 每次吐出一行（**自动剥掉行尾的 `\\n` 或 `\\r\\n`**），读完最后一行再调就返回 `null` 退出循环。',
                },
                takeaway: '**只关最外层就够了**：`try (...)` 里关掉最外层的 `BufferedReader` 时，它会自动顺带把里面包裹的 `InputStreamReader` 和底层字节流一并关掉。',
              },
            ],
          },
        },
        {
          id: 'c13l1-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '为什么在跨平台项目里**不推荐**使用老式的 `new FileReader("data.txt")` 读取含中文的文本文件？',
            options: [
              '`FileReader` 不支持放入 `try-with-resources`',
              '在 JDK 1.8 中 `FileReader` 构造器**不允许你指定字符集**，它强行使用当前操作系统的默认编码（Linux 常是 UTF-8，中文 Windows 常是 GBK），一跨机器就会中文乱码！',
              '`FileReader` 只能读英文字符',
              '`FileReader` 不能包在 `BufferedReader` 里面',
            ],
            answerIndex: 1,
            explanation: '在 JDK 1.8 中 `FileReader` 没有接收 `Charset` 的构造器！养成习惯改用 `Files.newBufferedReader(path, StandardCharsets.UTF_8)` 或 `new InputStreamReader(new FileInputStream(...), StandardCharsets.UTF_8)`，在任何操作系统上都绝不乱码。',
          },
        },
        {
          id: 'c13l1-quiz2',
          type: 'quiz',
          content: {
            kind: 'fill',
            question: '在字节流拷贝循环 `int len = in.read(buf);` 中，当流已经读到文件末尾、没有任何字节可读时，`read` 方法返回的整数值是多少？',
            answers: ['-1'],
            placeholder: '填写整数',
            explanation: '无论是无参 `in.read()` 还是装缓冲数组的 `in.read(buf)`，到达流末尾（EOF）的标志永远是 **`-1`**。',
          },
        },
        {
          id: 'c13l1-s5',
          type: 'coding',
          content: {
            exerciseId: 'c13l1-lines',
            task: '使用 `BufferedReader.readLine()` 从标准输入逐行读取全部文本，统计总行数与正文总字符数（不含换行符），按 `lines:<行数> chars:<字符数>` 格式输出。',
            io: `输入：若干行 UTF-8 文本，直至输入流结束（EOF）
输出：lines:<行数> chars:<字符数>
样例：输入 "hello" 换行 "world" → 输出 lines:2 chars:10
约束：使用 BufferedReader.readLine() 循环读取直至返回 null。`,
            skeleton: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(
                new InputStreamReader(System.in, StandardCharsets.UTF_8));
        int lines = 0;
        int chars = 0;
        // 循环调用 reader.readLine() 统计行数与字符数
        System.out.println("lines:" + lines + " chars:" + chars);
    }
}`,
            hints: [
              '概念回顾：`readLine()` 已经帮你去掉了行尾换行符，读到末尾返回 `null`。',
              '解题方向：写 `String line; while ((line = reader.readLine()) != null) { lines++; chars += line.length(); }`。',
              '关键 API：`reader.readLine()`、`line.length()`。',
            ],
            tests: [
              {
                label: '两行英文',
                kind: 'normal',
                stdin: 'hello\nworld\n',
                expectedStdout: 'lines:2 chars:10\n',
              },
              {
                label: '单行单字符',
                kind: 'edge',
                stdin: 'a\n',
                expectedStdout: 'lines:1 chars:1\n',
              },
              {
                label: '空输入（0 行）',
                kind: 'tricky',
                stdin: '',
                expectedStdout: 'lines:0 chars:0\n',
              },
            ],
            answer: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(
                new InputStreamReader(System.in, StandardCharsets.UTF_8));
        int lines = 0;
        int chars = 0;
        String line;
        while ((line = reader.readLine()) != null) {
            lines++;
            chars += line.length();
        }
        System.out.println("lines:" + lines + " chars:" + chars);
    }
}`,
            answerWhy:
              '`InputStreamReader` 显式锁定 `UTF-8` 解码，`readLine()` 自动剥离换行符并在 EOF 返回 `null`，空输入时一次循环都不进，自然输出 `lines:0 chars:0`。',
          },
        },
        {
          id: 'c13l1-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**二进制与文本严格分流**：图片/压缩包严禁过 `Reader/Writer`（编码转换会把二进制字节篡改损坏！）；文本读写永远显式传 `StandardCharsets.UTF_8`。',
              },
              {
                kind: 'general',
                text: '**成块缓冲效率翻百倍**：字节流用 `byte[8192]` + `write(buf, 0, len)`，字符流套 `BufferedReader` / `BufferedWriter`。',
              },
              {
                kind: 'general',
                text: '**结束信号别记混**：字节/字符 `read(...)` 探底返 **`-1`**；按行 `readLine()` 探底返 **`null`**（注意空行返回的是空字符串 `""`，不是 `null`！）。',
              },
              {
                kind: 'scenario',
                text: '`ByteCopyDemo` 演示了严丝合缝的定长缓冲区拷贝；`ReadLinesDemo` 展示了字节转 UTF-8 字符再按行读取的标准三层套娃。',
              },
            ],
          },
        },
        {
          id: 'c13l1-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: 'while (in.read(buf) != -1) {\n    out.write(buf); // 忘了传实际读到的长度 len！\n}',
                why: '文件大小不是 `buf.length` 整数倍时，最后一轮没填满的部分全是上一轮留下的脏数据，写出的文件尾部多出一截乱码或损坏！',
                right: 'int len;\nwhile ((len = in.read(buf)) != -1) {\n    out.write(buf, 0, len);\n}',
              },
              {
                wrong: 'new InputStreamReader(in); // 偷懒不传字符集参数',
                why: '把编码交给了运行机器的环境变量碰运气，Linux 服务器和 Windows 开发机表现不一致。',
                right: 'new InputStreamReader(in, StandardCharsets.UTF_8);',
              },
              {
                wrong: '用 BufferedWriter 写完数据没关流也没 flush()，打开文件发现是空的！',
                why: '缓冲流为了提速会先把字攒在内存缓冲区里，不调 `close()`（会自动 flush）或手动 `flush()`，最后那几KB数据还在内存里没落盘呢！',
                right: '放进 `try-with-resources` 让它离开作用域时自动 `flush` 并 `close`。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c13l2',
      chapter: 13,
      title: 'JDK 1.8 文件利器：Paths、Files 与逐行流',
      summary: '告别老旧难用的 java.io.File——在 JDK 1.8 中用 Paths.get 指路、用 Files 一行读写小文件、用 Files.lines 流式扫大文件。',
      steps: [
        {
          id: 'c13l2-s1',
          type: 'goal',
          content: {
            text: '全面掌握 **JDK 1.8 标准文件 API（`java.nio.file.Paths` + `Files`）**，能用两三行代码搞定路径拼接、小文件 UTF-8 读写、追加写入以及大文件 `Files.lines` 惰性流式读取。',
            checklist: [
              '用 Paths.get("dir", "a.txt") 跨平台拼路径，不再手写斜杠 "/" 或 "\\\\"',
              '掌握 JDK 1.8 读写文本：Files.write + Files.readAllBytes / readAllLines',
              '记住 Files.lines(path, UTF_8) 必须放进 try-with-resources 关闭文件句柄',
            ],
          },
        },
        {
          id: 'c13l2-s2',
          type: 'concept',
          content: {
            title: 'JDK 1.8 现代文件操作：Paths 指路，Files 干活',
            paragraphs: [
              '早年间的 `java.io.File` 有很多槽点：删除失败只偷偷返回个 `false` 也不告诉你为啥（是文件不存在还是被占用了？），也没提供一行读写文本的便捷方法。从 JDK 1.7 引入并在 **JDK 1.8** 大放异彩的 `java.nio.file` 包，用两个黄金搭档彻底取代了它：',
              '① **`Path` 与 `Paths.get(...)`**：专门代表一条路径（文件还没建出来也能表示）。写 `Paths.get("logs", "2026", "app.log")` 会自动按当前操作系统（Windows 用 `\\`，Linux WSL 用 `/`）拼好分隔符！',
              '② **`Files` 工具类**（所有方法失败时都会明确抛出有具体原因的受检 `IOException`）：',
              '- **写小文本文件**：`Files.write(path, text.getBytes(StandardCharsets.UTF_8))`（写整段字符串字节），或 `Files.write(path, linesList, StandardCharsets.UTF_8)`（直接把 `List<String>` 按行写进去！）。注意默认是**清空覆盖**，想往文件末尾追加日志时加上 `StandardOpenOption.CREATE, StandardOpenOption.APPEND`。',
              '- **读几兆以内的小文件**：`new String(Files.readAllBytes(path), StandardCharsets.UTF_8)` 拿整篇文本，或 `Files.readAllLines(path, StandardCharsets.UTF_8)` 直接拿到 `List<String>`。',
              '- **扫几百兆/几个 G 的大日志文件**：千万别一次性全读进内存（会直接撑爆堆内存 OOM）！用 **JDK 1.8 新增的 `Files.lines(path, StandardCharsets.UTF_8)`**——它返回一个按需逐行读取的 `Stream<String>`，读一行处理一行扔一行，内存稳如老狗！**唯一铁律：`Files.lines` 和 `Files.list` 返回的 `Stream` 底层握着操作系统文件句柄，必须写在 `try (Stream<String> s = Files.lines(...))` 里自动关闭！**',
            ],
            table: {
              headers: ['JDK 1.8 标准写法', '干什么用', '必记注意事项'],
              rows: [
                ['`Paths.get("data", "a.txt")`', '构造跨平台 `Path` 路径对象', '支持传多段目录自动拼接'],
                ['`Files.write(path, bytes / lines)`', '写入字节数组或行集合', '默认覆盖旧文件；追加传 `StandardOpenOption.APPEND`'],
                ['`Files.readAllBytes(path)` / `readAllLines(path, UTF_8)`', '一次性读完整个文件', '**仅限小文件**；大文件会引发 `OutOfMemoryError`'],
                ['`Files.lines(path, StandardCharsets.UTF_8)`', 'JDK 1.8 按行惰性 `Stream<String>`', '**必须包进 `try-with-resources`** 关闭底层文件流！'],
                ['`Files.createDirectories(dir)` / `deleteIfExists(p)`', '递归建多级目录 / 安全删文件', '目录已存在或文件不存在时都不会报错，极其省心'],
              ],
            },
            note: '如果你在网上的新博客里看到 `Path.of(...)` 或 `Files.readString(...)` / `Files.writeString(...)`，注意那些都是 **Java 11+** 才加的语法糖；在企业 **JDK 1.8** 环境里编译会直接报错，认准本节表格里的 `Paths.get` + `Files.readAllBytes/write` 才是 100% 通行的 JDK 1.8 正统写法！',
          },
        },
        {
          id: 'c13l2-s3',
          type: 'example',
          content: {
            scenarios: [
              {
                name: '场景 1：JDK 1.8 写入 UTF-8 文本文件再完整读回',
                code: `import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

public class NioReadWriteDemo {
    public static void main(String[] args) throws IOException {
        Path file = Paths.get("demo-jdk8.txt");
        try {
            byte[] bytes = "Hello\\nJDK 1.8 文件读写".getBytes(StandardCharsets.UTF_8);
            Files.write(file, bytes);
            String content = new String(Files.readAllBytes(file), StandardCharsets.UTF_8);
            System.out.println(content);
        } finally {
            Files.deleteIfExists(file);
        }
    }
}`,
                output: 'Hello\nJDK 1.8 文件读写',
                lineNotes: {
                  9: '用 JDK 1.8 的 `Paths.get(...)` 指向当前工作目录下的临时文件。',
                  11: '字符串显式按 `UTF-8` 编码成字节数组。',
                  12: '`Files.write` 内部自己打开、写入并自动关闭了文件流，一行搞定落盘。',
                  13: '`Files.readAllBytes` 读回全部字节，再用 `UTF-8` 还原成 `String`。',
                  16: '放在 `finally` 中调用 `Files.deleteIfExists(file)` 确保无论是否报错都把临时文件打扫干净。',
                },
                takeaway: '**编码对称原则**：写进去用 `UTF-8`，读回来也显式用 `UTF-8`，在任何国家的服务器上跑都不会出现半个乱码字。',
              },
              {
                name: '场景 2：Files.lines + Stream 流式过滤大日志（用完自动关句柄）',
                code: `import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.stream.Stream;

public class FilesLinesStreamDemo {
    public static void main(String[] args) throws IOException {
        Path logFile = Paths.get("app.log");
        try {
            Files.write(logFile, Arrays.asList(
                    "INFO 服务启动",
                    "ERROR 数据库连接超时",
                    "ERROR 支付回调验签失败"
            ), StandardCharsets.UTF_8);

            try (Stream<String> lines = Files.lines(logFile, StandardCharsets.UTF_8)) {
                long errorCount = lines.filter(line -> line.startsWith("ERROR")).count();
                System.out.println("ERROR 行数=" + errorCount);
            }
        } finally {
            Files.deleteIfExists(logFile);
        }
    }
}`,
                output: 'ERROR 行数=2',
                lineNotes: {
                  13: '`Files.write` 的另一个超好用重载：直接把 `Arrays.asList(...)` 里的每一项作为一行写进文件！',
                  19: '**关键写法**：普通内存集合的 `.stream()` 不用关，但 **`Files.lines(...)` 必须写在 `try (...)` 里**！',
                  20: '把第 11 章学的 `Stream` 管道直接接在文件行流后面，哪怕文件有 5GB，内存中同一时刻也只有当前正在检查的那一行。',
                },
                takeaway: '**强强联合**：`Files.lines` 把磁盘文件和 Java 8 `Stream` 无缝接通，处理超大 CSV / 日志文件再也不用写冗长的 `while (readLine != null)` 了。',
              },
            ],
          },
        },
        {
          id: 'c13l2-s4',
          type: 'quiz',
          content: {
            kind: 'choice',
            question: '在 JDK 1.8 中，连续执行两次 `Files.write(Paths.get("note.txt"), "hi".getBytes(StandardCharsets.UTF_8));`（没传额外 `OpenOption`），文件里的最终内容是什么？',
            options: [
              '`hihi`（自动追加在末尾）',
              '`hi`（第二次默认清空覆盖了第一次的内容！）',
              '第二次抛出 `FileAlreadyExistsException`',
              '编译报错',
            ],
            answerIndex: 1,
            explanation: '`Files.write` 不传选项时默认行为等价于 `CREATE, TRUNCATE_EXISTING, WRITE`（不存在就建，已存在就**清空覆盖**）！想要追加必须显式加上 `StandardOpenOption.CREATE, StandardOpenOption.APPEND`。',
          },
        },
        {
          id: 'c13l2-quiz2',
          type: 'quiz',
          content: {
            kind: 'judge',
            statement: '`Files.lines(path, StandardCharsets.UTF_8)` 返回的是 `Stream<String>`，跟 `list.stream()` 一样只是内存操作，不需要关闭，直接写成一行 `Files.lines(path).count()` 就很完美。',
            answer: false,
            explanation: '线上常见句柄泄漏元凶！`Files.lines` 和 `Files.list` 返回的 `Stream` 底层打开了真实的文件/目录描述符，如果不放进 `try (Stream<String> s = Files.lines(...))` 里调 `close()`，在 Windows 上甚至会导致该文件一直被锁定删不掉，在 Linux 上跑多了直接耗光进程文件句柄！',
          },
        },
        {
          id: 'c13l2-s5',
          type: 'coding',
          content: {
            exerciseId: 'c13l2-roundtrip',
            task: '使用 **JDK 1.8 标准 API**：把读入的一行文本以 `UTF-8` 写入临时文件 `file`，再从 `file` 读回字节还原为 `UTF-8` 字符串，转成大写打印输出，最后用 `Files.deleteIfExists(file)` 删除临时文件。',
            io: `输入：一行文本
输出：写盘再读回后转成大写的内容
样例：输入 hello → 输出 HELLO
约束：使用 JDK 1.8 的 Files.write、Files.readAllBytes、StandardCharsets.UTF_8 与 Files.deleteIfExists。`,
            skeleton: `import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        Path file = Files.createTempFile("java-lesson", ".txt");
        try {
            // 1. 用 Files.write 把 text 的 UTF-8 字节写入 file
            // 2. 用 Files.readAllBytes 读回并还原成 UTF-8 字符串，转大写打印
        } finally {
            Files.deleteIfExists(file);
        }
    }
}`,
            hints: [
              '概念回顾：在 JDK 1.8 中把字符串转字节写 `text.getBytes(StandardCharsets.UTF_8)`，把字节数组转回字符串写 `new String(bytes, StandardCharsets.UTF_8)`。',
              '解题方向：先调 `Files.write(file, text.getBytes(StandardCharsets.UTF_8));`，再调 `Files.readAllBytes(file)` 构造字符串并 `.toUpperCase()` 打印。',
              '关键 API：`Files.write`、`Files.readAllBytes`、`String.toUpperCase()`。',
            ],
            tests: [
              {
                label: '英文小写转大写',
                kind: 'normal',
                stdin: 'hello\n',
                expectedStdout: 'HELLO\n',
              },
              {
                label: '单字符',
                kind: 'edge',
                stdin: 'z\n',
                expectedStdout: 'Z\n',
              },
              {
                label: '中文 UTF-8 往返不乱码',
                kind: 'tricky',
                stdin: '订单ok\n',
                expectedStdout: '订单OK\n',
              },
            ],
            answer: `import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        Path file = Files.createTempFile("java-lesson", ".txt");
        try {
            Files.write(file, text.getBytes(StandardCharsets.UTF_8));
            String loaded = new String(Files.readAllBytes(file), StandardCharsets.UTF_8);
            System.out.println(loaded.toUpperCase());
        } finally {
            Files.deleteIfExists(file);
        }
    }
}`,
            answerWhy:
              '全程采用 JDK 1.8 原生 `Files.write` + `Files.readAllBytes` 并对称指定 `StandardCharsets.UTF_8`，既兼容英文大小写转换又保证中文不乱码，`finally` 块确保临时文件 100% 清理干净。',
          },
        },
        {
          id: 'c13l2-s6',
          type: 'summary',
          content: {
            points: [
              {
                kind: 'general',
                text: '**JDK 1.8 文件黄金组合**：指路用 `Paths.get(...)`，创建目录/删文件/读写统统找 `Files.*`，彻底替代表意模糊的老 `File` 类。',
              },
              {
                kind: 'general',
                text: '**按文件体积选读法**：几 MB 内的小配置/模板直接 `Files.readAllBytes` / `readAllLines`；几十 MB 以上的大文件一律用 `try (Stream<String> s = Files.lines(...))` 逐行流式处理。',
              },
              {
                kind: 'general',
                text: '**警惕默认覆盖与句柄关闭**：`Files.write` 不带 `APPEND` 选项时会清空旧文件；`Files.lines` / `Files.list` / `Files.walk` 返回的 `Stream` 必须关闭。',
              },
              {
                kind: 'scenario',
                text: '临时文件往返演示了 UTF-8 字节精准落盘与清理；日志统计演示了 `Files.lines` 与 `Stream.filter` 的低内存配合。',
              },
            ],
          },
        },
        {
          id: 'c13l2-s7',
          type: 'pitfall',
          content: {
            items: [
              {
                wrong: '// 在 JDK 1.8 项目里照抄新教程写：\nFiles.readString(Path.of("a.txt"));',
                why: '`Path.of` 和 `Files.readString / writeString` 都是 Java 11 才加入的方法，在 JDK 1.8 下会直接编译报错找不到符号！',
                right: 'new String(Files.readAllBytes(Paths.get("a.txt")), StandardCharsets.UTF_8);',
              },
              {
                wrong: 'long cnt = Files.lines(Paths.get("big.log"), StandardCharsets.UTF_8).count();',
                why: '没把 `Files.lines` 放进 `try-with-resources`，每次调用都会漏掉一个没关闭的底层文件句柄！',
                right: 'try (Stream<String> s = Files.lines(Paths.get("big.log"), StandardCharsets.UTF_8)) {\n    long cnt = s.count();\n}',
              },
              {
                wrong: 'Files.write(logPath, "新日志\\n".getBytes(StandardCharsets.UTF_8), StandardOpenOption.APPEND);',
                why: '只传了 `APPEND` 没传 `CREATE`：一旦日志文件当天第一次还没创建出来，就会直接抛 `NoSuchFileException`！',
                right: '两个选项一起传：`StandardOpenOption.CREATE, StandardOpenOption.APPEND`。',
              },
            ],
          },
        },
      ],
    },
  ],
}

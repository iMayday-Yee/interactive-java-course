import { useState } from 'react'
import { RichText } from '../ui/RichText'

type LabProps = { onInteract: () => void }

/* ==========================================================================
   1. JVM 编译与运行流水线 (Java 1.8 vs Go vs Python)
   ========================================================================== */

export function JvmPipelineLab({ onInteract }: LabProps) {
  const [lang, setLang] = useState<'java' | 'go' | 'python'>('java')
  const [stage, setStage] = useState(0)
  const [invocations, setInvocations] = useState(1)

  const javaStages = [
    {
      name: '1. 编写源码 (.java)',
      badge: '开发期',
      artifact: 'Hello.java（纯文本）',
      code: 'public class Hello {\n    public static int add(int a, int b) {\n        return a + b;\n    }\n}',
      desc: '这一步你写的只是给人看的 UTF-8 文本，CPU 完全不认识它。',
    },
    {
      name: '2. javac 编译 (.class)',
      badge: '编译期',
      artifact: 'Hello.class（JVM 字节码）',
      code: '0: iload_0        // 把参数 a 压入操作数栈\n1: iload_1        // 把参数 b 压入操作数栈\n2: iadd           // 弹出相加\n3: ireturn        // 返回结果',
      desc: '`javac` 检查语法和类型后，产出与操作系统无关的**字节码**。这份 `.class` 在 Windows、Linux、macOS 上一模一样。',
    },
    {
      name: '3. 类加载器 (ClassLoader)',
      badge: '运行期启动',
      artifact: '元空间 (Metaspace) 中的类信息',
      code: 'AppClassLoader -> 加载 Hello.class\nBytecode Verifier -> 校验指令合法、不越界\nMetaspace -> 登记方法定义与常量池',
      desc: '敲下 `java Hello` 启动 JVM 后，类加载器按需把 `.class` 搬进内存（JDK 1.8 放在**元空间 Metaspace**），并校验字节码有没有被篡改。',
    },
    {
      name: '4. 解释器 + JIT 热点编译',
      badge: '运行期执行',
      artifact: invocations >= 10000 ? '本地 CPU 机器码（JIT 已生效！）' : '逐条解释执行中',
      code:
        invocations >= 10000
          ? '; JIT C2 编译器直接生成的 x86_64 机器码\nlea eax, [rsi + rdx]\nret\n; 以后再调用直接跑 CPU 指令，不再逐条解释！'
          : '解释器读取 iload_0 -> 翻译执行\n解释器读取 iload_1 -> 翻译执行\n解释器读取 iadd    -> 翻译执行（同时热点计数器 +1）',
      desc:
        invocations >= 10000
          ? '**JIT（即时编译）已触发！** JVM 发现 `add()` 被反复调用成了“热点代码”，干脆把它整段编译成当前 CPU 的原生机器码缓存起来，所以长跑性能极高。'
          : '刚启动时，**解释器**边读字节码边翻译，省去了全量编译等待，启动更快。试试点下方按钮把调用次数推到 **10,000 次**！',
    },
  ]

  return (
    <div className="lab-card">
      <div className="lab-toolbar">
        <span className="lab-toolbar__label">切换语言对比：</span>
        {(
          [
            ['java', 'Java (JDK 1.8)'],
            ['go', 'Go (go build)'],
            ['python', 'Python (解释器)'],
          ] as const
        ).map(([key, label]) => (
          <button
            type="button"
            key={key}
            className={`lab-pill${lang === key ? ' lab-pill--active' : ''}`}
            aria-pressed={lang === key}
            onClick={() => {
              onInteract()
              setLang(key)
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {lang === 'java' ? (
        <>
          <div className="lab-flow">
            {javaStages.map((item, idx) => (
              <button
                type="button"
                key={item.name}
                className={`lab-node${stage === idx ? ' lab-node--active' : ''}`}
                onClick={() => {
                  onInteract()
                  setStage(idx)
                }}
              >
                <span className="lab-node__badge">{item.badge}</span>
                <strong className="lab-node__title">{item.name}</strong>
                <span className="lab-node__sub">{item.artifact}</span>
              </button>
            ))}
          </div>

          <div className="lab-stage-panel">
            <div className="lab-stage-panel__code">
              <div className="lab-mini-label">当前阶段产物透视</div>
              <pre>{javaStages[stage].code}</pre>
            </div>
            <div className="lab-stage-panel__explain">
              <div className="lab-mini-label">发生了什么</div>
              <p>
                <RichText text={javaStages[stage].desc} />
              </p>
              {stage === 3 ? (
                <div className="lab-inline-controls">
                  <span>当前方法累计调用：{invocations.toLocaleString()} 次</span>
                  <button
                    type="button"
                    className="btn btn--primary btn--small"
                    onClick={() => {
                      onInteract()
                      setInvocations((n) => (n >= 10000 ? 1 : 10000))
                    }}
                  >
                    {invocations >= 10000 ? '重置回刚启动 (1 次)' : '模拟高频调用 (10,000 次 → 触发 JIT)'}
                  </button>
                </div>
              ) : (
                <div className="lab-inline-controls">
                  <button
                    type="button"
                    className="btn btn--secondary btn--small"
                    disabled={stage === 0}
                    onClick={() => {
                      onInteract()
                      setStage((s) => Math.max(0, s - 1))
                    }}
                  >
                    上一阶段
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary btn--small"
                    onClick={() => {
                      onInteract()
                      setStage((s) => Math.min(3, s + 1))
                    }}
                  >
                    推进到下一阶段 →
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      ) : lang === 'go' ? (
        <div className="lab-compare-box">
          <div className="lab-flow lab-flow--two">
            <div className="lab-node lab-node--active">
              <span className="lab-node__badge">编译期</span>
              <strong className="lab-node__title">main.go → go build</strong>
              <span className="lab-node__sub">直接针对目标系统编译（如 Linux x86_64）</span>
            </div>
            <div className="lab-node lab-node--active">
              <span className="lab-node__badge">运行期</span>
              <strong className="lab-node__title">原生二进制可执行文件</strong>
              <span className="lab-node__sub">机器直接跑，目标机器不需要装 Go</span>
            </div>
          </div>
          <p className="lab-explain-text">
            <RichText text="**和 Java 的核心差别**：Go 在部署前就把机器码全编好了，所以部署包是个单文件、启动极快；代价是给 Linux 编的二进制拷到 Windows 上跑不了，得交叉编译。Java 则是**编译一次字节码，到处靠当地的 JVM 翻译运行**。" />
          </p>
        </div>
      ) : (
        <div className="lab-compare-box">
          <div className="lab-flow lab-flow--two">
            <div className="lab-node lab-node--active">
              <span className="lab-node__badge">直接运行</span>
              <strong className="lab-node__title">hello.py → python hello.py</strong>
              <span className="lab-node__sub">无需手动敲编译命令（内部隐式转 .pyc）</span>
            </div>
            <div className="lab-node lab-node--active">
              <span className="lab-node__badge">动态类型</span>
              <strong className="lab-node__title">Python 解释器逐行执行</strong>
              <span className="lab-node__sub">很多类型拼写错误要跑到那一行才炸</span>
            </div>
          </div>
          <p className="lab-explain-text">
            <RichText text="**和 Java 的核心差别**：Python 省掉了显式编译步骤，写完就跑；但 Java 的 `javac` 在运行前就会把所有类型不匹配、少传参数的错误全部拦下来，项目越大越省心。" />
          </p>
        </div>
      )}
    </div>
  )
}

/* ==========================================================================
   2. 栈帧 vs 堆内存 & 为什么 Java 只有「值传递」步进实验
   ========================================================================== */

type PassCaseKey = 'primitive' | 'mutateField' | 'reassignRef'

export function StackHeapPassLab({ onInteract }: LabProps) {
  const [mode, setMode] = useState<PassCaseKey>('reassignRef')
  const [step, setStep] = useState(0)

  const scenarios: Record<
    PassCaseKey,
    {
      label: string
      codeLines: string[]
      frames: {
        activeLine: number
        stack: { frame: string; vars: { name: string; val: string; highlight?: boolean }[] }[]
        heap: { addr: string; title: string; body: string; highlight?: boolean }[]
        caption: string
      }[]
    }
  > = {
    primitive: {
      label: '实验 A：传基本类型 (int)',
      codeLines: [
        'static void tryChange(int num) {',
        '    num = 99;',
        '}',
        'public static void main(String[] args) {',
        '    int x = 10;',
        '    tryChange(x);',
        '    // 此时 x 还是 10！',
        '}',
      ],
      frames: [
        {
          activeLine: 5,
          stack: [{ frame: 'main 栈帧', vars: [{ name: 'x', val: '10', highlight: true }] }],
          heap: [],
          caption: '`main` 方法在栈上开辟局部变量 `x`，盒子里直接装着数值 `10`（没有堆对象）。',
        },
        {
          activeLine: 1,
          stack: [
            { frame: 'main 栈帧', vars: [{ name: 'x', val: '10' }] },
            { frame: 'tryChange 栈帧', vars: [{ name: 'num（复印件）', val: '10', highlight: true }] },
          ],
          heap: [],
          caption: '调用 `tryChange(x)`：把 `x` 盒子里的 `10` **复印一份**，填进新栈帧的形参 `num`。',
        },
        {
          activeLine: 2,
          stack: [
            { frame: 'main 栈帧', vars: [{ name: 'x', val: '10' }] },
            { frame: 'tryChange 栈帧', vars: [{ name: 'num（复印件）', val: '99', highlight: true }] },
          ],
          heap: [],
          caption: '`num = 99` 只改了 `tryChange` 自己盒子里的复印件；下面 `main` 里的 `x` 纹丝不动。',
        },
        {
          activeLine: 7,
          stack: [{ frame: 'main 栈帧', vars: [{ name: 'x', val: '10', highlight: true }] }],
          heap: [],
          caption: '方法结束，`tryChange` 栈帧直接销毁回收。回到 `main`，`x` 依然是 **10**。',
        },
      ],
    },
    mutateField: {
      label: '实验 B：传对象引用 → 进屋改字段',
      codeLines: [
        'static void deposit(Account a) {',
        '    a.balance += 50;',
        '}',
        'public static void main(String[] args) {',
        '    Account acc = new Account(100);',
        '    deposit(acc);',
        '    // acc.balance 变成了 150！',
        '}',
      ],
      frames: [
        {
          activeLine: 5,
          stack: [{ frame: 'main 栈帧', vars: [{ name: 'acc', val: '门牌号 @0x1A', highlight: true }] }],
          heap: [{ addr: '@0x1A', title: 'Account 对象', body: 'balance = 100', highlight: true }],
          caption: '`new Account(100)` 在**堆**里盖了一栋真房子 `@0x1A`；栈上的 `acc` 只存着写有门牌号 `@0x1A` 的纸条。',
        },
        {
          activeLine: 1,
          stack: [
            { frame: 'main 栈帧', vars: [{ name: 'acc', val: '门牌号 @0x1A' }] },
            { frame: 'deposit 栈帧', vars: [{ name: 'a（复印纸条）', val: '门牌号 @0x1A', highlight: true }] },
          ],
          heap: [{ addr: '@0x1A', title: 'Account 对象', body: 'balance = 100' }],
          caption: '传参时，Java 把门牌号纸条**复印了一张**交给 `a`。注意：两张纸条写的是**同一栋房子 `@0x1A`**！',
        },
        {
          activeLine: 2,
          stack: [
            { frame: 'main 栈帧', vars: [{ name: 'acc', val: '门牌号 @0x1A' }] },
            { frame: 'deposit 栈帧', vars: [{ name: 'a（复印纸条）', val: '门牌号 @0x1A' }] },
          ],
          heap: [{ addr: '@0x1A', title: 'Account 对象', body: 'balance = 150（已改！）', highlight: true }],
          caption: '`a.balance += 50` 意思是“顺着纸条走进 `@0x1A` 号房子刷墙”，房子里的余额真变成了 `150`。',
        },
        {
          activeLine: 7,
          stack: [{ frame: 'main 栈帧', vars: [{ name: 'acc', val: '门牌号 @0x1A', highlight: true }] }],
          heap: [{ addr: '@0x1A', title: 'Account 对象', body: 'balance = 150', highlight: true }],
          caption: '`deposit` 栈帧销毁，但 `@0x1A` 房子还在堆里！`main` 顺着原件纸条一看，余额确实是 **150**。',
        },
      ],
    },
    reassignRef: {
      label: '实验 C：传对象引用 → 重新 new（最易错！）',
      codeLines: [
        'static void replace(Account a) {',
        '    a = new Account(999);',
        '}',
        'public static void main(String[] args) {',
        '    Account acc = new Account(100);',
        '    replace(acc);',
        '    // acc.balance 居然还是 100！',
        '}',
      ],
      frames: [
        {
          activeLine: 5,
          stack: [{ frame: 'main 栈帧', vars: [{ name: 'acc', val: '门牌号 @0x1A', highlight: true }] }],
          heap: [{ addr: '@0x1A', title: 'Account 对象', body: 'balance = 100', highlight: true }],
          caption: '初始状态：`main` 里的 `acc` 拿着 `@0x1A` 门牌号，堆里余额是 `100`。',
        },
        {
          activeLine: 1,
          stack: [
            { frame: 'main 栈帧', vars: [{ name: 'acc', val: '门牌号 @0x1A' }] },
            { frame: 'replace 栈帧', vars: [{ name: 'a（复印纸条）', val: '门牌号 @0x1A', highlight: true }] },
          ],
          heap: [{ addr: '@0x1A', title: 'Account 对象', body: 'balance = 100' }],
          caption: '调用 `replace(acc)`：依然是**值传递**——把门牌号 `@0x1A` 复印一张给形参 `a`。',
        },
        {
          activeLine: 2,
          stack: [
            { frame: 'main 栈帧', vars: [{ name: 'acc（原件未动）', val: '门牌号 @0x1A' }] },
            { frame: 'replace 栈帧', vars: [{ name: 'a（涂改了复印件！）', val: '门牌号 @0x2B', highlight: true }] },
          ],
          heap: [
            { addr: '@0x1A', title: 'Account 对象', body: 'balance = 100' },
            { addr: '@0x2B', title: '新 Account 对象', body: 'balance = 999', highlight: true },
          ],
          caption:
            '**关键一幕**：`a = new Account(999)` 在堆里另盖了新房 `@0x2B`，并把 `a` **手里那张复印纸条**改写成了 `@0x2B`。`main` 手里的原件根本没被碰过！',
        },
        {
          activeLine: 7,
          stack: [{ frame: 'main 栈帧', vars: [{ name: 'acc', val: '门牌号 @0x1A', highlight: true }] }],
          heap: [
            { addr: '@0x1A', title: 'Account 对象', body: 'balance = 100', highlight: true },
            { addr: '@0x2B', title: '新 Account（无人引用，等 GC 回收）', body: 'balance = 999' },
          ],
          caption:
            '方法结束，`a` 随栈帧销毁，`@0x2B` 成了没人要的垃圾。`main` 的 `acc.balance` 依然是 **100**！这就是“Java 只有值传递”的铁证。',
        },
      ],
    },
  }

  const current = scenarios[mode]
  const frame = current.frames[step]

  return (
    <div className="lab-card">
      <div className="lab-toolbar">
        {(Object.keys(scenarios) as PassCaseKey[]).map((key) => (
          <button
            type="button"
            key={key}
            className={`lab-pill${mode === key ? ' lab-pill--active' : ''}`}
            aria-pressed={mode === key}
            onClick={() => {
              onInteract()
              setMode(key)
              setStep(0)
            }}
          >
            {scenarios[key].label}
          </button>
        ))}
      </div>

      <div className="lab-mem-grid">
        <div className="lab-mem-code">
          <div className="lab-mini-label">正在执行的代码（第 {step + 1} / {current.frames.length} 步）</div>
          <div className="lab-code-lines">
            {current.codeLines.map((line, idx) => (
              <div
                key={idx}
                className={`lab-code-line${frame.activeLine === idx + 1 ? ' lab-code-line--current' : ''}`}
              >
                <span className="lab-code-line__no">{idx + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
          <div className="lab-inline-controls">
            <button
              type="button"
              className="btn btn--secondary btn--small"
              disabled={step === 0}
              onClick={() => {
                onInteract()
                setStep((s) => Math.max(0, s - 1))
              }}
            >
              ← 上一步
            </button>
            <button
              type="button"
              className="btn btn--primary btn--small"
              disabled={step === current.frames.length - 1}
              onClick={() => {
                onInteract()
                setStep((s) => Math.min(current.frames.length - 1, s + 1))
              }}
            >
              下一步 →
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => {
                onInteract()
                setStep(0)
              }}
            >
              重头看
            </button>
          </div>
        </div>

        <div className="lab-mem-zones">
          <div className="lab-zone">
            <div className="lab-zone__title">栈内存 (Stack · 线程私有栈帧)</div>
            <div className="lab-zone__list">
              {frame.stack.map((f) => (
                <div className="lab-stack-frame" key={f.frame}>
                  <span className="lab-stack-frame__head">{f.frame}</span>
                  {f.vars.map((v) => (
                    <div
                      key={v.name}
                      className={`lab-var-row${v.highlight ? ' lab-var-row--hi' : ''}`}
                    >
                      <span>{v.name}</span>
                      <code>{v.val}</code>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="lab-zone">
            <div className="lab-zone__title">堆内存 (Heap · new 出来的真对象)</div>
            {frame.heap.length === 0 ? (
              <div className="lab-zone__empty">（本实验只有基本类型，不占用堆对象）</div>
            ) : (
              <div className="lab-zone__list">
                {frame.heap.map((h) => (
                  <div
                    key={h.addr}
                    className={`lab-heap-obj${h.highlight ? ' lab-heap-obj--hi' : ''}`}
                  >
                    <div className="lab-heap-obj__head">
                      <code>{h.addr}</code>
                      <strong>{h.title}</strong>
                    </div>
                    <div className="lab-heap-obj__body">{h.body}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="lab-caption">
        <RichText text={frame.caption} />
      </div>
    </div>
  )
}

/* ==========================================================================
   3. String 常量池 & Integer -128~127 缓存探测器
   ========================================================================== */

export function PoolCacheExplorerLab({ onInteract }: LabProps) {
  const [tab, setTab] = useState<'string' | 'integer'>('string')
  const [strCase, setStrCase] = useState<'literal' | 'newStr' | 'intern' | 'concatVar'>('newStr')
  const [intVal, setIntVal] = useState<number>(127)

  const stringCases = {
    literal: {
      title: '双引号字面量',
      exprA: 'String a = "java";',
      exprB: 'String b = "java";',
      addrA: '@Pool#01（常量池）',
      addrB: '@Pool#01（常量池复用！）',
      eqOp: true,
      equalsOp: true,
      why: '双引号字面量会先去**字符串常量池**找：发现已经有 `"java"` 了，`b` 直接拿同一个地址 `@Pool#01`，不重复造对象。',
    },
    newStr: {
      title: 'new String("java")',
      exprA: 'String a = "java";',
      exprB: 'String b = new String("java");',
      addrA: '@Pool#01（常量池）',
      addrB: '@Heap#88（堆上强行新建！）',
      eqOp: false,
      equalsOp: true,
      why: '只要写了 `new`，JVM 就必须在普通堆内存里新开一个对象 `@Heap#88`。`a == b` 比的是门牌号（`false`），`a.equals(b)` 比的是里面的字符（`true`）！',
    },
    intern: {
      title: 'new String(...).intern()',
      exprA: 'String a = "java";',
      exprB: 'String b = new String("java").intern();',
      addrA: '@Pool#01（常量池）',
      addrB: '@Pool#01（intern 查回常量池）',
      eqOp: true,
      equalsOp: true,
      why: '`.intern()` 的作用就是“去常量池认亲”：池子里有就返回池子里的引用 `@Pool#01`，没有就登记进去再返回。',
    },
    concatVar: {
      title: '变量拼接 vs 常量折叠',
      exprA: 'String a = "ja" + "va"; // 编译期已合并成 "java"',
      exprB: 'String prefix = "ja"; String b = prefix + "va";',
      addrA: '@Pool#01（编译期常量折叠）',
      addrB: '@Heap#92（运行期 StringBuilder.toString 新建）',
      eqOp: false,
      equalsOp: true,
      why: '`"ja" + "va"` 两边都是写死的字面量，`javac` 编译时直接合成了 `"java"`；但只要有变量 `prefix` 参与，运行期就会走 `StringBuilder` 在堆上造新对象！',
    },
  }

  const sc = stringCases[strCase]
  const inCache = intVal >= -128 && intVal <= 127

  return (
    <div className="lab-card">
      <div className="lab-toolbar">
        <button
          type="button"
          className={`lab-pill${tab === 'string' ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setTab('string')
          }}
        >
          实验 1：String 常量池 vs 堆对象
        </button>
        <button
          type="button"
          className={`lab-pill${tab === 'integer' ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setTab('integer')
          }}
        >
          实验 2：Integer 自动装箱 -128~127 缓存
        </button>
      </div>

      {tab === 'string' ? (
        <>
          <div className="lab-subpills">
            {(Object.keys(stringCases) as (keyof typeof stringCases)[]).map((k) => (
              <button
                type="button"
                key={k}
                className={`btn btn--small ${strCase === k ? 'btn--primary' : 'btn--secondary'}`}
                onClick={() => {
                  onInteract()
                  setStrCase(k)
                }}
              >
                {stringCases[k].title}
              </button>
            ))}
          </div>

          <div className="lab-compare-cards">
            <div className="lab-box">
              <span className="lab-mini-label">变量 a</span>
              <code className="lab-box__code">{sc.exprA}</code>
              <span className="lab-box__addr">指向地址：{sc.addrA}</span>
            </div>
            <div className="lab-box">
              <span className="lab-mini-label">变量 b</span>
              <code className="lab-box__code">{sc.exprB}</code>
              <span className="lab-box__addr">指向地址：{sc.addrB}</span>
            </div>
          </div>

          <div className="lab-verdict-row">
            <div className={`lab-verdict ${sc.eqOp ? 'lab-verdict--ok' : 'lab-verdict--bad'}`}>
              <code>a == b</code> → <strong>{String(sc.eqOp)}</strong>
              <span>（比门牌号是否同一处）</span>
            </div>
            <div className="lab-verdict lab-verdict--ok">
              <code>a.equals(b)</code> → <strong>{String(sc.equalsOp)}</strong>
              <span>（比字符内容是否一致）</span>
            </div>
          </div>

          <div className="lab-caption">
            <RichText text={sc.why} />
          </div>
        </>
      ) : (
        <>
          <div className="lab-slider-box">
            <div className="lab-slider-head">
              <span>
                选择赋给 <code>Integer a = {intVal}; Integer b = {intVal};</code> 的数值：
              </span>
              <div className="lab-subpills">
                {[-129, -128, 0, 100, 127, 128, 200].map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    className={`btn btn--small ${intVal === preset ? 'btn--primary' : 'btn--secondary'}`}
                    onClick={() => {
                      onInteract()
                      setIntVal(preset)
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="range"
              min={-200}
              max={200}
              value={intVal}
              aria-label="调整 Integer 数值"
              onChange={(e) => {
                onInteract()
                setIntVal(Number(e.target.value))
              }}
            />
          </div>

          <div className="lab-compare-cards">
            <div className="lab-box">
              <span className="lab-mini-label">Integer a = {intVal};（触发 Integer.valueOf({intVal})）</span>
              <span className="lab-box__addr">
                {inCache ? `命中 IntegerCache[${intVal + 128}] -> @CacheObj` : `超出缓存范围 -> new Integer(${intVal}) @HeapA`}
              </span>
            </div>
            <div className="lab-box">
              <span className="lab-mini-label">Integer b = {intVal};（触发 Integer.valueOf({intVal})）</span>
              <span className="lab-box__addr">
                {inCache ? `命中 IntegerCache[${intVal + 128}] -> @CacheObj（同一个！）` : `超出缓存范围 -> new Integer(${intVal}) @HeapB（新造一个！）`}
              </span>
            </div>
          </div>

          <div className="lab-verdict-row">
            <div className={`lab-verdict ${inCache ? 'lab-verdict--ok' : 'lab-verdict--bad'}`}>
              <code>a == b</code> → <strong>{String(inCache)}</strong>
              <span>{inCache ? '（在 -128~127 缓存区内，碰巧相等！）' : '（越过 127 或低于 -128，立刻翻车变 false！）'}</span>
            </div>
            <div className="lab-verdict lab-verdict--ok">
              <code>a.equals(b)</code> → <strong>true</strong>
              <span>（永远靠谱的值比较）</span>
            </div>
          </div>

          <div className="lab-caption">
            <RichText
              text={
                inCache
                  ? `当前值 \`${intVal}\` 落在 **-128 ~ 127** 之间，\`Integer.valueOf\` 直接从预先建好的缓存数组里拿同一个对象。很多人本地用 \`1\`、\`100\` 测以为 \`==\` 没问题，上线遇到订单金额 \`128\` 就出诡异 Bug！试着点一下上面的 **128**。`
                  : `当前值 \`${intVal}\` 超出了 **-128 ~ 127** 缓存区，每次自动装箱都会 \`new Integer(${intVal})\` 造出不同堆对象，所以 \`a == b\` 变成了 **false**！记住铁律：**所有包装类比值一律用 \`equals()\`（或 \`Objects.equals(a, b)\`）**。`
              }
            />
          </div>
        </>
      )}
    </div>
  )
}

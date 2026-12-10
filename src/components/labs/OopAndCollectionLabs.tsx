import { useState } from 'react'
import { RichText } from '../ui/RichText'

type LabProps = { onInteract: () => void }

/* ==========================================================================
   4. 多态动态分派仪（编译看左边类型，运行看右边对象）
   ========================================================================== */

export function PolymorphismDispatchLab({ onInteract }: LabProps) {
  const [refType, setRefType] = useState<'Animal' | 'Dog'>('Animal')
  const [objType, setObjType] = useState<'Dog' | 'Cat'>('Dog')
  const [callKind, setCallKind] = useState<'speak' | 'guardHouse' | 'field'>('speak')

  // 若左边引用是 Dog，右边对象只能是 Dog
  const actualObj = refType === 'Dog' ? 'Dog' : objType

  let compileOk = true
  let compileNote = ''
  let runtimeResult = ''
  let ruleSummary = ''

  if (callKind === 'speak') {
    compileOk = true
    compileNote = `javac 检查左边类型 \`${refType}\`：发现定义了 \`speak()\` 方法 → 编译放行！`
    runtimeResult =
      actualObj === 'Dog'
        ? 'JVM 查堆上真实对象 `new Dog()` 的方法表 → 执行 `Dog.speak()`，输出："汪汪！"'
        : 'JVM 查堆上真实对象 `new Cat()` 的方法表 → 执行 `Cat.speak()`，输出："喵~"'
    ruleSummary =
      '**实例方法重写走动态分派**：编译期只管左边类型有没有这个方法；真正跑起来执行哪一版代码，全看堆里**右边 `new` 出来的真身是谁**。'
  } else if (callKind === 'guardHouse') {
    if (refType === 'Animal') {
      compileOk = false
      compileNote =
        'javac 检查左边类型 `Animal`：`Animal` 里根本没有 `guardHouse()`！哪怕右边真是 `Dog`，编译器也不敢放行 → **直接编译报错**！'
      runtimeResult = '（未进入运行期：需先用 `if (pet instanceof Dog) { ((Dog) pet).guardHouse(); }` 验明正身并强转）'
      ruleSummary =
        '**为什么编译器要拦你？** 因为 `Animal pet` 变量随时可能被赋成 `new Cat()`，编译器在编译期只认左边贴的标签 `Animal`，以此保证类型安全。'
    } else {
      compileOk = true
      compileNote = 'javac 检查左边类型 `Dog`：`Dog` 有 `guardHouse()` → 编译放行！'
      runtimeResult = 'JVM 执行 `Dog.guardHouse()`，输出："正在看家护院！"'
      ruleSummary = '当左边引用本身就是子类 `Dog` 时，自然可以直接调用 `Dog` 特有的方法，但也失去了装入 `Cat` 的通用性。'
    }
  } else {
    compileOk = true
    compileNote = `javac 检查左边类型 \`${refType}\`：读取字段 \`${refType}.label\`（静态绑定！）`
    runtimeResult =
      refType === 'Animal'
        ? '直接读取 `Animal` 层的字段值："普通动物"（哪怕右边是 `new Dog()`，字段也不会多态切换！）'
        : '读取 `Dog` 层的字段值："犬科动物"'
    ruleSummary =
      '**高频陷阱：只有实例方法有多态，字段（成员变量）没有多态！** 访问同名字段时，左边引用是什么类型就读谁的字段。所以实战中千万别在子类定义和父类同名的字段。'
  }

  return (
    <div className="lab-card">
      <div className="lab-poly-controls">
        <div className="lab-control-group">
          <span className="lab-mini-label">① 左边引用类型（编译期标签）</span>
          <div className="lab-subpills">
            {(['Animal', 'Dog'] as const).map((t) => (
              <button
                type="button"
                key={t}
                className={`btn btn--small ${refType === t ? 'btn--primary' : 'btn--secondary'}`}
                onClick={() => {
                  onInteract()
                  setRefType(t)
                  if (t === 'Dog') setObjType('Dog')
                }}
              >
                {t} pet
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-group">
          <span className="lab-mini-label">② 右边实际对象（运行期真身）</span>
          <div className="lab-subpills">
            {(['Dog', 'Cat'] as const).map((o) => (
              <button
                type="button"
                key={o}
                disabled={refType === 'Dog' && o === 'Cat'}
                className={`btn btn--small ${actualObj === o ? 'btn--primary' : 'btn--secondary'}`}
                onClick={() => {
                  onInteract()
                  setObjType(o)
                }}
              >
                = new {o}()
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-group">
          <span className="lab-mini-label">③ 尝试执行的调用</span>
          <div className="lab-subpills">
            <button
              type="button"
              className={`btn btn--small ${callKind === 'speak' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => {
                onInteract()
                setCallKind('speak')
              }}
            >
              pet.speak()（重写方法）
            </button>
            <button
              type="button"
              className={`btn btn--small ${callKind === 'guardHouse' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => {
                onInteract()
                setCallKind('guardHouse')
              }}
            >
              pet.guardHouse()（Dog 独有）
            </button>
            <button
              type="button"
              className={`btn btn--small ${callKind === 'field' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => {
                onInteract()
                setCallKind('field')
              }}
            >
              pet.label（同名字段）
            </button>
          </div>
        </div>
      </div>

      <div className="lab-statement-preview">
        <code>
          {refType} pet = new {actualObj}(); &nbsp;&nbsp;// 接着执行：
          {callKind === 'speak' ? 'pet.speak();' : callKind === 'guardHouse' ? 'pet.guardHouse();' : 'System.out.println(pet.label);'}
        </code>
      </div>

      <div className="lab-compare-cards">
        <div className={`lab-box ${compileOk ? 'lab-box--ok' : 'lab-box--bad'}`}>
          <span className="lab-mini-label">第一关：javac 编译期检查（只看左边 {refType}）</span>
          <p>
            <RichText text={compileNote} />
          </p>
        </div>
        <div className={`lab-box ${compileOk ? 'lab-box--ok' : ''}`}>
          <span className="lab-mini-label">第二关：JVM 运行期分派（看堆上真身 new {actualObj}）</span>
          <p>
            <RichText text={runtimeResult} />
          </p>
        </div>
      </div>

      <div className="lab-caption">
        <RichText text={ruleSummary} />
      </div>
    </div>
  )
}

/* ==========================================================================
   5. HashMap 寻址、哈希冲突链表与 hashCode/equals 契约实验台
   ========================================================================== */

type EntryNode = { id: number; label: string; value: string; rawHash: number }

export function HashMapBucketsLab({ onInteract }: LabProps) {
  const [properHashCode, setProperHashCode] = useState(true)
  const [buckets, setBuckets] = useState<EntryNode[][]>(() => {
    const init: EntryNode[][] = Array.from({ length: 8 }, () => [])
    init[101 & 7].push({ id: 101, label: 'Key(id=101)', value: '"订单A"', rawHash: 101 })
    init[106 & 7].push({ id: 106, label: 'Key(id=106)', value: '"订单B"', rawHash: 106 })
    return init
  })
  const [seq, setSeq] = useState(1)
  const [lastLog, setLastLog] = useState<string>(
    '当前桶数组长度 8（下标 `0~7`）。点下方按钮体验：`put` 碰撞拉链表，以及忘记重写 `hashCode()` 时为什么 `get` 会丢数据！',
  )
  const [highlightBucket, setHighlightBucket] = useState<number | null>(101 & 7)

  const resetTable = (nextProper: boolean) => {
    const init: EntryNode[][] = Array.from({ length: 8 }, () => [])
    const h1 = nextProper ? 101 : 501
    init[h1 & 7].push({
      id: 101,
      label: nextProper ? 'Key(id=101)' : 'Key@0x1f5(id=101)',
      value: '"订单A"',
      rawHash: h1,
    })
    setBuckets(init)
    setHighlightBucket(h1 & 7)
    setLastLog(
      nextProper
        ? '已切换为【正确重写 hashCode + equals】：`id=101` 的哈希固定为 `101`，`101 & 7 = 5`，放入 **5 号桶**。'
        : '已切换为【忘记重写 hashCode（踩坑模式）】：第一个 `new Key(101)` 用了 Object 默认内存地址哈希 `501`，`501 & 7 = 5`，放入 **5 号桶**。现在试试点「用 new Key(101) 查找」！',
    )
  }

  const handleGet101 = () => {
    onInteract()
    if (properHashCode) {
      const idx = 101 & 7
      setHighlightBucket(idx)
      setLastLog(
        '**查找成功！** `map.get(new Key(101))`：因为重写了 `hashCode()`，算出 `101 & 7 = 5`，精准来到 **5 号桶**；再用 `equals()` 核对 `id == 101` 为真，顺利取出 `"订单A"`！',
      )
    } else {
      const wrongHash = 738 // 模拟另一个 new 出来的内存默认 hash
      const idx = wrongHash & 7 // 2 号桶
      setHighlightBucket(idx)
      setLastLog(
        `**查找翻车，返回了 null！** 虽然你重写了 \`equals()\`，但没重写 \`hashCode()\`！新 \`new Key(101)\` 的默认地址哈希是 \`${wrongHash}\`，算出 \`${wrongHash} & 7 = ${idx}\`，HashMap 直接跑去 **${idx} 号空桶**找了一圈就放弃了，根本没去 5 号桶看一眼！`,
      )
    }
  }

  const handlePutCollision = () => {
    onInteract()
    // 101, 109, 117, 125 模 8 全是 5！
    const nextId = 101 + seq * 8
    const idx = nextId & 7
    setSeq((s) => s + 1)
    setBuckets((prev) => {
      const copy = prev.map((b) => [...b])
      if (!copy[idx].some((item) => item.id === nextId)) {
        copy[idx].push({
          id: nextId,
          label: `Key(id=${nextId})`,
          value: `"冲突单#${seq}"`,
          rawHash: nextId,
        })
      }
      return copy
    })
    setHighlightBucket(idx)
    setLastLog(
      `**发生哈希冲突！** \`id=${nextId}\` 算出的桶下标 \`${nextId} & 7\` 也是 **5 号桶**！HashMap 用 \`equals()\` 发现它和桶里已有的 \`101\` 不是同一个 Key，于是顺着桶尾拉出**单向链表**挂在后面（JDK 1.8 中当单条链表长度 ≥ 8 且总桶数 ≥ 64 时，会自动升级成**红黑树**防退化）。`,
    )
  }

  return (
    <div className="lab-card">
      <div className="lab-toolbar">
        <span className="lab-toolbar__label">切换自定义 Key 实现：</span>
        <button
          type="button"
          className={`lab-pill${properHashCode ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setProperHashCode(true)
            resetTable(true)
          }}
        >
          正确重写了 hashCode() + equals()
        </button>
        <button
          type="button"
          className={`lab-pill${!properHashCode ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setProperHashCode(false)
            resetTable(false)
          }}
        >
          只写 equals()，忘了写 hashCode()（看坑！）
        </button>
      </div>

      <div className="lab-inline-controls" style={{ marginBottom: 14 }}>
        <button type="button" className="btn btn--primary btn--small" onClick={handleGet101}>
          执行 map.get(new Key(101)) 查找
        </button>
        {properHashCode ? (
          <button type="button" className="btn btn--secondary btn--small" onClick={handlePutCollision}>
            插入一个同落 5 号桶的冲突 Key (+8)
          </button>
        ) : null}
      </div>

      <div className="lab-buckets">
        {buckets.map((chain, idx) => (
          <div
            key={idx}
            className={`lab-bucket-row${highlightBucket === idx ? ' lab-bucket-row--hi' : ''}`}
          >
            <span className="lab-bucket-idx">桶 [{idx}]</span>
            <div className="lab-bucket-chain">
              {chain.length === 0 ? (
                <span className="lab-bucket-empty">null</span>
              ) : (
                chain.map((node, nIdx) => (
                  <span className="lab-bucket-node-wrap" key={node.id}>
                    {nIdx > 0 ? <span className="lab-bucket-arrow">→</span> : null}
                    <span className="lab-bucket-node">
                      <code>{node.label}</code> : {node.value}
                    </span>
                  </span>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="lab-caption">
        <RichText text={lastLog} />
      </div>
    </div>
  )
}

/* ==========================================================================
   6. JDK 1.8 Stream 惰性流水线逐元素步进实验
   ========================================================================== */

const STREAM_SOURCE = ['Bob', 'Ada', 'Cy', 'Alice', 'Ann']

export function StreamPipelineLab({ onInteract }: LabProps) {
  const [terminal, setTerminal] = useState<'none' | 'toList' | 'findFirst'>('toList')
  const [cursor, setCursor] = useState(0)

  // 计算截止到第 cursor 个元素（1..STREAM_SOURCE.length）的轨迹
  const logs: string[] = []
  const collected: string[] = []
  let shortCircuitedAt: number | null = null

  if (terminal !== 'none') {
    for (let i = 0; i < Math.min(cursor, STREAM_SOURCE.length); i += 1) {
      const item = STREAM_SOURCE[i]
      const passA = item.startsWith('A')
      logs.push(`① 取出 "${item}" → filter(以 A 开头) → ${passA ? '通过 ✓' : '被拦下 ✗（不往下走 map！）'}`)
      if (passA) {
        const upper = item.toUpperCase()
        logs.push(`   ↳ ② "${item}" 垂直流进 map(转大写) → "${upper}"`)
        collected.push(upper)
        if (terminal === 'findFirst') {
          logs.push(`   ↳ ③ findFirst() 已拿到第一个结果 "${upper}" → 立刻短路停工！后面的元素全部免检！`)
          shortCircuitedAt = i
          break
        }
      }
    }
  }

  const finished =
    terminal === 'none' || shortCircuitedAt !== null || cursor >= STREAM_SOURCE.length

  return (
    <div className="lab-card">
      <div className="lab-toolbar">
        <span className="lab-toolbar__label">切换流水线末尾操作：</span>
        <button
          type="button"
          className={`lab-pill${terminal === 'none' ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setTerminal('none')
            setCursor(0)
          }}
        >
          不写终止操作（只有 filter + map）
        </button>
        <button
          type="button"
          className={`lab-pill${terminal === 'toList' ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setTerminal('toList')
            setCursor(1)
          }}
        >
          .collect(Collectors.toList())
        </button>
        <button
          type="button"
          className={`lab-pill${terminal === 'findFirst' ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setTerminal('findFirst')
            setCursor(1)
          }}
        >
          .findFirst()（短路终止）
        </button>
      </div>

      <div className="lab-statement-preview">
        <code>
          Arrays.asList(&quot;Bob&quot;, &quot;Ada&quot;, &quot;Cy&quot;, &quot;Alice&quot;, &quot;Ann&quot;).stream().filter(s -&gt; s.startsWith(&quot;A&quot;)).map(String::toUpperCase)
          {terminal === 'toList' ? '.collect(Collectors.toList());' : terminal === 'findFirst' ? '.findFirst();' : '; // 没接终止操作！'}
        </code>
      </div>

      {terminal === 'none' ? (
        <div className="lab-caption">
          <RichText text="**一行都不会执行！** `filter` 和 `map` 只是在“搭水管图纸”（中间操作是**惰性**的）。只要末尾没拧开水龙头（没调用 `collect`、`count`、`forEach`、`findFirst` 等终止操作），你放在 `filter` 里的打印语句一次都不会跑。试着点上面切换接上 `.collect(...)`！" />
        </div>
      ) : (
        <>
          <div className="lab-stream-items">
            {STREAM_SOURCE.map((item, idx) => {
              const processed =
                shortCircuitedAt !== null ? idx <= shortCircuitedAt : idx < cursor
              const skippedByShortCircuit = shortCircuitedAt !== null && idx > shortCircuitedAt
              return (
                <div
                  key={item}
                  className={`lab-stream-chip${processed ? ' lab-stream-chip--done' : ''}${
                    skippedByShortCircuit ? ' lab-stream-chip--skip' : ''
                  }`}
                >
                  <strong>&quot;{item}&quot;</strong>
                  <span>
                    {skippedByShortCircuit
                      ? '短路跳过'
                      : processed
                        ? item.startsWith('A')
                          ? `→ "${item.toUpperCase()}"`
                          : '被 filter 淘汰'
                        : '等待进入'}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="lab-inline-controls">
            <button
              type="button"
              className="btn btn--primary btn--small"
              disabled={finished}
              onClick={() => {
                onInteract()
                setCursor((c) => c + 1)
              }}
            >
              {finished ? '流水线已执行完毕' : '推进下一个元素进入管道 →'}
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--small"
              onClick={() => {
                onInteract()
                setCursor(1)
              }}
            >
              重置回第 1 个元素
            </button>
            <span className="lab-result-tag">
              当前产出：{terminal === 'findFirst' ? (collected[0] ? `Optional[${collected[0]}]` : 'Optional.empty') : `[${collected.join(', ')}]`}
            </span>
          </div>

          <div className="lab-log-box">
            {logs.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>

          <div className="lab-caption">
            <RichText text="看清 Stream 的运作秘密了吗？它**不是**先造一个临时列表把 5 个人全 `filter` 一遍、再造一个临时列表全 `map` 一遍；而是**一个元素从头到尾垂直穿过整条管道**，既省掉了中间临时集合，又让 `findFirst()` 一拿到 `ADA` 就能立刻收工！" />
          </div>
        </>
      )}
    </div>
  )
}

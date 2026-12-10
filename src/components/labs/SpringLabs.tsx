import { useState } from 'react'
import { RichText } from '../ui/RichText'

type LabProps = { onInteract: () => void }

/* ==========================================================================
   7. Spring IoC 容器装配车间 & AOP 动态代理 / 自调用失效透视镜
   ========================================================================== */

export function SpringIocAopLab({ onInteract }: LabProps) {
  const [aopEnabled, setAopEnabled] = useState(true)
  const [bootStep, setBootStep] = useState(4)
  const [callMode, setCallMode] = useState<'external' | 'selfCall'>('external')

  const lifecycleSteps = [
    {
      title: '1. 扫描类定义',
      detail: '容器扫描包路径，发现带 `@Service` 的 `OrderService` 和带 `@Repository` 的 `OrderDao`，把它们的“造对象说明书”（`BeanDefinition`）登记在册。',
    },
    {
      title: '2. 反射实例化',
      detail: '容器通过 Java 反射调用构造器 `OrderService.class.getDeclaredConstructor(...).newInstance(...)`，造出**原始对象（Target）**。',
    },
    {
      title: '3. 依赖注入 (DI)',
      detail: '发现 `OrderService` 需要 `OrderDao`，容器从池子里找到已建好的 `orderDao` 单例塞进去——不用你自己写 `new OrderDao()`！',
    },
    {
      title: '4. 初始化钩子',
      detail: '依赖都塞齐后，自动触发 `@PostConstruct` 标注的初始化方法（比如预热本地字典表）。',
    },
    {
      title: aopEnabled ? '5. AOP 代理包装入池' : '5. 直接放入单例池',
      detail: aopEnabled
        ? '**最关键的一步**：因为开启了 `@Aspect` / `@Transactional`，Spring 用动态代理在原始对象外面**套了一层代理替身（`OrderService$$EnhancerBySpringCGLIB`）**，真正放进单例池交给大家用的是这个**代理替身**！'
        : '没有任何切面或事务命中 `OrderService`，容器直接把**原始对象本身**放进单例池 `singletonObjects`。',
    },
  ]

  return (
    <div className="lab-card">
      <div className="lab-toolbar">
        <span className="lab-toolbar__label">切换是否给 OrderService 加 @Aspect / @Transactional：</span>
        <button
          type="button"
          className={`lab-pill${aopEnabled ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setAopEnabled(true)
            setBootStep(4)
          }}
        >
          已开启切面 / 事务（容器存代理替身）
        </button>
        <button
          type="button"
          className={`lab-pill${!aopEnabled ? ' lab-pill--active' : ''}`}
          onClick={() => {
            onInteract()
            setAopEnabled(false)
            setBootStep(4)
          }}
        >
          无切面普通 Bean（容器存原始对象）
        </button>
      </div>

      <div className="lab-flow">
        {lifecycleSteps.map((s, idx) => (
          <button
            type="button"
            key={s.title}
            className={`lab-node${bootStep === idx ? ' lab-node--active' : ''}`}
            onClick={() => {
              onInteract()
              setBootStep(idx)
            }}
          >
            <strong className="lab-node__title">{s.title}</strong>
          </button>
        ))}
      </div>

      <div className="lab-caption" style={{ marginBottom: 18 }}>
        <RichText text={lifecycleSteps[bootStep].detail} />
      </div>

      <div className="lab-divider" />

      <div className="lab-subhead">
        <strong>动手对比：为什么同类里面写 `this.pay()` 会让 AOP 和 `@Transactional` 突然失效？</strong>
      </div>
      <div className="lab-subpills" style={{ marginTop: 10 }}>
        <button
          type="button"
          className={`btn btn--small ${callMode === 'external' ? 'btn--primary' : 'btn--secondary'}`}
          onClick={() => {
            onInteract()
            setAopEnabled(true)
            setCallMode('external')
          }}
        >
          方式 A：从 Controller 注入调用 orderService.pay()
        </button>
        <button
          type="button"
          className={`btn btn--small ${callMode === 'selfCall' ? 'btn--primary' : 'btn--secondary'}`}
          onClick={() => {
            onInteract()
            setAopEnabled(true)
            setCallMode('selfCall')
          }}
        >
          方式 B：OrderService 内部 placeOrder() 直接调 this.pay()
        </button>
      </div>

      <div className="lab-proxy-diagram">
        {callMode === 'external' ? (
          <div className="lab-box lab-box--ok">
            <span className="lab-mini-label">外部调用链路（切面正常生效 ✓）</span>
            <div className="lab-chain-line">
              <code>Controller</code> → 拿到的是<strong>代理替身 ($Proxy)</strong> → <strong>① 执行切面/开启事务</strong> → 委派给里面的<strong>原始 Target.pay()</strong> → <strong>② 提交事务/打耗时日志</strong>
            </div>
          </div>
        ) : (
          <div className="lab-box lab-box--bad">
            <span className="lab-mini-label">同类内部 this 自调用链路（切面被彻底绕开 ✗）</span>
            <div className="lab-chain-line">
              <code>Controller</code> → 调无切面的 <code>placeOrder()</code> 进入<strong>原始 Target 内部</strong> → 执行 <code>this.pay()</code>（<strong>这里的 `this` 是原始对象自己，不是外面的代理壳子！</strong>）→ 直接在屋里调了原始 `pay()`，外面的代理替身毫不知情！
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ==========================================================================
   8. Spring Boot Web 请求全链路 & @Transactional 事务回滚沙盘
   ========================================================================== */

type TxScenario = 'ok' | 'runtimeEx' | 'checkedExNoConfig' | 'swallowedCatch'

export function SpringBootRequestTxLab({ onInteract }: LabProps) {
  const [scenario, setScenario] = useState<TxScenario>('runtimeEx')

  const data: Record<
    TxScenario,
    {
      label: string
      steps: { layer: string; status: 'ok' | 'warn' | 'err'; text: string }[]
      dbBalance: string
      httpJson: string
      lesson: string
    }
  > = {
    ok: {
      label: '1. 正常转账 30 元',
      steps: [
        { layer: 'DispatcherServlet', status: 'ok', text: '收到 `POST /api/transfer`，按路由匹配到 `AccountController.transfer`' },
        { layer: 'Jackson 参数绑定', status: 'ok', text: '`@RequestBody` 把请求 JSON 自动反序列化成 `TransferDTO(Ada -> Bob, 30)`' },
        { layer: '@Transactional 代理', status: 'ok', text: '进入 `AccountService` 代理壳，拿到数据库连接并设置 `autoCommit = false` 开启事务' },
        { layer: 'Repository / SQL', status: 'ok', text: '执行 `Ada - 30`（余额暂变 70），再执行 `Bob + 30`（余额暂变 80），全程无异常' },
        { layer: '事务提交 & JSON 响应', status: 'ok', text: '代理执行 `COMMIT` 永久落盘；返回值由 Jackson 转成 JSON 返回前端' },
      ],
      dbBalance: '数据库最终余额：Ada = 70，Bob = 80（账目平 ✓）',
      httpJson: 'HTTP 200  {"code":200,"msg":"转账成功"}',
      lesson: '标准三层链路：`DispatcherServlet` 管分发 → `Controller` 管接参与响应 → `Service` 代理管业务与事务 → `Repository` 管发 SQL。',
    },
    runtimeEx: {
      label: '2. 扣款后抛 RuntimeException',
      steps: [
        { layer: 'DispatcherServlet → Controller', status: 'ok', text: '请求 JSON 解析成功，调用 `accountService.transfer(...)`' },
        { layer: '@Transactional 代理', status: 'ok', text: '开启数据库事务（`autoCommit = false`）' },
        { layer: 'Service 业务中途异常', status: 'err', text: '`Ada - 30` 的 SQL 已执行，但紧接着抛出 `IllegalStateException("风控拦截")`（属于 `RuntimeException`）！' },
        { layer: '@Transactional 自动回滚', status: 'ok', text: '代理捕获到 `RuntimeException`，立即向数据库发送 **`ROLLBACK`**！刚才扣掉的 30 元全部撤销！' },
        { layer: '@RestControllerAdvice', status: 'ok', text: '异常继续往上抛给全局异常处理器 `@ExceptionHandler`，转换成规范的错误 JSON，不暴露堆栈' },
      ],
      dbBalance: '数据库最终余额：Ada = 100，Bob = 50（已安全回滚，一分没丢 ✓）',
      httpJson: 'HTTP 200/400  {"code":500,"msg":"转账失败：风控拦截"}',
      lesson: '**默认规则**：Spring 的 `@Transactional` 默认遇到 **`RuntimeException`（非受检异常）和 `Error`** 时会自动回滚。',
    },
    checkedExNoConfig: {
      label: '3. 抛受检 Exception 且没配 rollbackFor（坑！）',
      steps: [
        { layer: '@Transactional 代理', status: 'ok', text: '方法只写了默认 `@Transactional`（没写 `rollbackFor = Exception.class`），开启事务' },
        { layer: 'Service 抛受检异常', status: 'warn', text: '`Ada - 30` 已执行，随后抛出受检异常 `throw new IOException("对账文件写入失败")`（还没轮到给 Bob 加钱！）' },
        { layer: '代理判定不满足默认回滚条件！', status: 'err', text: '**惊险一幕**：代理检查发现 `IOException` 不是 `RuntimeException`，按默认规则竟然执行了 **`COMMIT` 提交**！' },
      ],
      dbBalance: '数据库最终余额：Ada = 70，Bob = 50（钱凭空少了 30 元！严重生产事故 ✗）',
      httpJson: 'HTTP 500  {"code":500,"msg":"对账文件写入失败"}',
      lesson: '**实战保命习惯**：写业务事务时，永远显式加上 **`@Transactional(rollbackFor = Exception.class)`**，把受检异常也一并纳入自动回滚！',
    },
    swallowedCatch: {
      label: '4. Service 自己 try-catch 把异常吞了（坑！）',
      steps: [
        { layer: '@Transactional 代理', status: 'ok', text: '在外层开启事务，调用里面的原始 `Target.transfer()`' },
        { layer: 'Service 内部 try-catch', status: 'warn', text: '`Ada - 30` 后抛了异常，但程序员在方法里写了 `catch (Exception e) { log.error(...); }` 没有往外抛！' },
        { layer: '代理误以为执行成功！', status: 'err', text: '方法平平安安返回到了外层代理壳，代理根本没看见任何异常飞出来，开心地执行了 **`COMMIT` 提交**！' },
      ],
      dbBalance: '数据库最终余额：Ada = 70，Bob = 50（账又歪了！事务形同虚设 ✗）',
      httpJson: 'HTTP 200  {"code":200,"msg":"表面成功，实则丢钱"}',
      lesson: '**记住原理就不踩坑**：事务代理站在你的方法**门外**，只有异常**飞出方法大门**被代理接住，它才知道要回滚！如果必须在方法内 `catch`，记得重新抛出或手动调 `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()`。',
    },
  }

  const cur = data[scenario]

  return (
    <div className="lab-card">
      <div className="lab-toolbar">
        {(Object.keys(data) as TxScenario[]).map((k) => (
          <button
            type="button"
            key={k}
            className={`lab-pill${scenario === k ? ' lab-pill--active' : ''}`}
            onClick={() => {
              onInteract()
              setScenario(k)
            }}
          >
            {data[k].label}
          </button>
        ))}
      </div>

      <div className="lab-tx-steps">
        {cur.steps.map((s, i) => (
          <div key={i} className={`lab-tx-step lab-tx-step--${s.status}`}>
            <span className="lab-tx-step__layer">{s.layer}</span>
            <p className="lab-tx-step__text">
              <RichText text={s.text} />
            </p>
          </div>
        ))}
      </div>

      <div className="lab-verdict-row">
        <div
          className={`lab-verdict ${
            scenario === 'ok' || scenario === 'runtimeEx' ? 'lab-verdict--ok' : 'lab-verdict--bad'
          }`}
        >
          <strong>{cur.dbBalance}</strong>
        </div>
        <div className="lab-verdict">
          <code>{cur.httpJson}</code>
        </div>
      </div>

      <div className="lab-caption">
        <RichText text={cur.lesson} />
      </div>
    </div>
  )
}

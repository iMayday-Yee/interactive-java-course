import type { LabStep } from '../../types/content'
import { JvmPipelineLab, PoolCacheExplorerLab, StackHeapPassLab } from '../labs/JvmAndMemoryLabs'
import {
  HashMapBucketsLab,
  PolymorphismDispatchLab,
  StreamPipelineLab,
} from '../labs/OopAndCollectionLabs'
import { SpringBootRequestTxLab, SpringIocAopLab } from '../labs/SpringLabs'
import { RichText } from '../ui/RichText'

export function LabStepView({
  step,
  onComplete,
}: {
  step: LabStep
  onComplete: () => void
}) {
  const { labId, title, intro, tip } = step.content

  const renderLab = () => {
    switch (labId) {
      case 'jvm-pipeline':
        return <JvmPipelineLab onInteract={onComplete} />
      case 'stack-heap-pass':
        return <StackHeapPassLab onInteract={onComplete} />
      case 'pool-cache-explorer':
        return <PoolCacheExplorerLab onInteract={onComplete} />
      case 'polymorphism-dispatch':
        return <PolymorphismDispatchLab onInteract={onComplete} />
      case 'hashmap-buckets':
        return <HashMapBucketsLab onInteract={onComplete} />
      case 'stream-pipeline':
        return <StreamPipelineLab onInteract={onComplete} />
      case 'spring-ioc-aop':
        return <SpringIocAopLab onInteract={onComplete} />
      case 'springboot-request-tx':
        return <SpringBootRequestTxLab onInteract={onComplete} />
    }
  }

  return (
    <div>
      <span className="lab-eyebrow">动手交互实验</span>
      <h2 className="step-title">{title}</h2>
      <p className="step-copy">
        <RichText text={intro} />
      </p>
      {renderLab()}
      {tip ? (
        <div className="step-note">
          <RichText text={tip} />
        </div>
      ) : null}
    </div>
  )
}

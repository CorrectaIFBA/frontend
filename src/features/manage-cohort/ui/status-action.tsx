import { useCohortView } from '@/entities/cohort'
import type { StatusTransition } from '@/features/manage-cohort/config/status-transitions'
import { changeCohortStatus } from '@/shared/api/cohorts'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'

export function StatusAction({
  target,
  label,
  title,
  description,
  success,
  icon: Icon,
  destructive,
  notice,
}: StatusTransition) {
  const { cohort } = useCohortView()

  return (
    <ConfirmDialog
      action={() => changeCohortStatus(cohort.id, target)}
      confirmLabel={label}
      description={description}
      destructive={destructive}
      notice={notice}
      successMessage={success}
      title={title}
      trigger={
        <Button size="sm" variant={destructive ? 'destructive-outline' : 'default'}>
          <Icon /> {label}
        </Button>
      }
    />
  )
}

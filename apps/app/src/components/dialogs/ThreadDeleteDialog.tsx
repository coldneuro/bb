import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import type { Thread } from "@bb/domain";
import {
  ConfirmDeleteDialog,
  ConfirmDeleteDialogContent,
} from "@bb/shared-ui/confirm-delete-dialog";

export interface ThreadDeleteDialogTarget {
  threads: readonly Thread[];
  childThreadCount?: number;
}

export interface ThreadDeleteDialogProps<
  Target extends ThreadDeleteDialogTarget,
> {
  target: Target | null;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (target: Target) => void;
}

export function ThreadDeleteDialog<Target extends ThreadDeleteDialogTarget>({
  target,
  pending,
  onOpenChange,
  onDelete,
}: ThreadDeleteDialogProps<Target>) {
  return (
    <ConfirmDeleteDialog open={target !== null} onOpenChange={onOpenChange}>
      {target ? (
        <ThreadDeleteDialogContent
          target={target}
          pending={pending}
          onOpenChange={onOpenChange}
          onDelete={onDelete}
        />
      ) : null}
    </ConfirmDeleteDialog>
  );
}

interface ThreadDeleteDialogContentProps<
  Target extends ThreadDeleteDialogTarget,
> {
  target: Target;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (target: Target) => void;
}

export function ThreadDeleteDialogContent<
  Target extends ThreadDeleteDialogTarget,
>({
  target,
  pending,
  onOpenChange,
  onDelete,
}: ThreadDeleteDialogContentProps<Target>) {
  const { t } = useLingui();
  const single = target.threads.length === 1;
  const count = target.threads.length;
  const childCount = target.childThreadCount ?? 0;

  return (
    <ConfirmDeleteDialogContent
      title={
        single
          ? t`Delete thread?`
          : t`${plural(count, { one: "Delete # thread?", other: "Delete # threads?" })}`
      }
      description={
        <>
          {target.childThreadCount ? (
            <>
              {single
                ? t`${plural(childCount, { one: "Its # child thread will be deleted too.", other: "Its # child threads will be deleted too." })}`
                : t`${plural(childCount, { one: "Their # child thread will be deleted too.", other: "Their # child threads will be deleted too." })}`}{" "}
            </>
          ) : null}
          {t`This action cannot be undone.`}
        </>
      }
      confirmLabel={
        single
          ? t`Delete thread`
          : t`${plural(count, { one: "Delete # thread", other: "Delete # threads" })}`
      }
      pending={pending}
      onConfirm={() => onDelete(target)}
      onCancel={() => onOpenChange(false)}
    />
  );
}

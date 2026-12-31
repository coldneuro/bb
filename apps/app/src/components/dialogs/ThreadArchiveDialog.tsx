import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { useRef } from "react";
import type { Thread } from "@bb/domain";
import { Button } from "@bb/shared-ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@bb/shared-ui/dialog";

export interface ThreadArchiveDialogTarget {
  threads: readonly Thread[];
  childThreadCount: number;
  stopsRunningWork: boolean;
}

export interface ThreadArchiveDialogProps<
  Target extends ThreadArchiveDialogTarget,
> {
  target: Target | null;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onArchive: (target: Target) => void;
}

export function ThreadArchiveDialog<Target extends ThreadArchiveDialogTarget>({
  target,
  pending,
  onOpenChange,
  onArchive,
}: ThreadArchiveDialogProps<Target>) {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          contentRef.current
            ?.querySelector<HTMLButtonElement>('button[type="submit"]')
            ?.focus();
        }}
      >
        {target ? (
          <ThreadArchiveDialogContent
            target={target}
            pending={pending}
            onOpenChange={onOpenChange}
            onArchive={onArchive}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

interface ThreadArchiveDialogContentProps<
  Target extends ThreadArchiveDialogTarget,
> {
  target: Target;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onArchive: (target: Target) => void;
}

export function ThreadArchiveDialogContent<
  Target extends ThreadArchiveDialogTarget,
>({
  target,
  pending,
  onOpenChange,
  onArchive,
}: ThreadArchiveDialogContentProps<Target>) {
  const { t } = useLingui();
  const { childThreadCount, threads, stopsRunningWork } = target;
  const single = threads.length === 1;

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending) {
          onArchive(target);
        }
      }}
    >
      <DialogHeader>
        <DialogTitle>
          {single
            ? t`Archive thread?`
            : t`${plural(threads.length, { one: "Archive # thread?", other: "Archive # threads?" })}`}
        </DialogTitle>
        <DialogDescription>
          {stopsRunningWork ? <>{t`This will stop current work.`} </> : null}
          {single
            ? t`${plural(childThreadCount, { one: "Its # child thread will be archived too.", other: "Its # child threads will be archived too." })}`
            : t`${plural(childThreadCount, { one: "Their # child thread will be archived too.", other: "Their # child threads will be archived too." })}`}{" "}
          {t`Archived threads stay available and can be unarchived.`}
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => onOpenChange(false)}
        >
          {t`Cancel`}
        </Button>
        <Button type="submit" disabled={pending}>
          {t`Archive`}
        </Button>
      </DialogFooter>
    </form>
  );
}

import type { SetupFailure } from '@domain/setup/GameSetup';
import { failureMessage } from '@presentation/i18n/labels';
import { useMessages } from '@presentation/i18n/useMessages';

/** Explains why a draw failed, in place of the result. */
export function FailureAlert({ failure }: { failure: SetupFailure | null }) {
  const t = useMessages();
  if (!failure) return null;
  return (
    <p role="alert" className="rounded-xl bg-red-950/70 p-3 text-sm text-red-100">
      {failureMessage(failure, t)}
    </p>
  );
}

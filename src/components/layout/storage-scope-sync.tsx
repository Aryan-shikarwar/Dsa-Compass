"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { authClient } from "@/lib/auth-client";
import {
  countUnmigratedGuestKeys,
  migrateGuestStorageToUser,
  setActiveStorageScope,
  subscribeActiveStorageScope,
} from "@/lib/storage/account-storage";
import { Button } from "@/components/ui/button";

interface StorageScopeSyncProps {
  initialUserId: string | null;
  authEnabled: boolean;
}

function AuthSessionScopeWatcher({
  fallbackUserId,
  onUserIdChange,
}: {
  fallbackUserId: string | null;
  onUserIdChange: (userId: string | null) => void;
}) {
  const session = authClient.useSession();

  useEffect(() => {
    if (session.isPending) return;
    const liveUserId = session.data?.user?.id ?? null;
    onUserIdChange(liveUserId);
  }, [session.isPending, session.data?.user?.id, fallbackUserId, onUserIdChange]);

  return null;
}

export function StorageScopeSync({ initialUserId, authEnabled }: StorageScopeSyncProps) {
  const [liveOverride, setLiveOverride] = useState<{ set: boolean; userId: string | null }>({
    set: false,
    userId: null,
  });
  const activeUserId = liveOverride.set ? liveOverride.userId : initialUserId;
  const [dismissedForUser, setDismissedForUser] = useState<string | null>(null);
  const [migrationBanner, setMigrationBanner] = useState<string | null>(null);

  const handleUserIdChange = React.useCallback((nextUserId: string | null) => {
    setLiveOverride({ set: true, userId: nextUserId });
  }, []);

  // Keep active localStorage namespace strictly synchronized with the authenticated user ID.
  // When signed out (null), switches back to "guest" so previous user records never leak.
  useEffect(() => {
    if (authEnabled || activeUserId !== null) {
      setActiveStorageScope(activeUserId);
    }
  }, [authEnabled, activeUserId]);

  const unmigratedGuestCount = useSyncExternalStore(
    subscribeActiveStorageScope,
    () => (activeUserId ? countUnmigratedGuestKeys(activeUserId) : 0),
    () => 0
  );

  const handleMigrate = () => {
    if (!activeUserId) return;
    const res = migrateGuestStorageToUser(activeUserId);
    if (res.failedKeys > 0) {
      setMigrationBanner(
        `Copied ${res.migratedKeys} item(s); ${res.failedKeys} could not be saved (storage full or unavailable). Your guest data was kept intact.`
      );
    } else if (res.migratedKeys > 0) {
      setMigrationBanner(
        `Copied ${res.migratedKeys} guest item(s) to your account. Original guest data was preserved.`
      );
    } else {
      setMigrationBanner("No missing guest items needed migration.");
    }
    setDismissedForUser(activeUserId);
  };

  const showPrompt =
    activeUserId !== null && unmigratedGuestCount > 0 && dismissedForUser !== activeUserId;

  return (
    <>
      {authEnabled && (
        <AuthSessionScopeWatcher
          fallbackUserId={initialUserId}
          onUserIdChange={handleUserIdChange}
        />
      )}

      {(showPrompt || migrationBanner) && (
        <aside
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 max-w-sm rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--bg-surface)] p-4 text-xs shadow-[var(--shadow-elevated)]"
        >
          {showPrompt ? (
            <div className="flex flex-col gap-3">
              <p className="font-semibold text-[var(--text-primary)]">
                Guest progress detected ({unmigratedGuestCount} item
                {unmigratedGuestCount === 1 ? "" : "s"})
              </p>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                Would you like to copy guest drafts, notebook entries, plans, and completions into
                your account? Existing account items will not be overwritten, and guest data will
                not be deleted.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={handleMigrate}>
                  Migrate Guest Data
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDismissedForUser(activeUserId)}
                >
                  Keep Separate
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <p className="text-[var(--text-secondary)]">{migrationBanner}</p>
              <button
                type="button"
                onClick={() => setMigrationBanner(null)}
                aria-label="Dismiss migration notice"
                className="focus-ring cursor-pointer font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                ×
              </button>
            </div>
          )}
        </aside>
      )}
    </>
  );
}

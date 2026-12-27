import React from "react";
import { getServerSession } from "@/lib/auth";
import { isAuthConfigured } from "@/lib/env";
import { StorageScopeSync } from "./storage-scope-sync";

export async function StorageScopeServer() {
  const authEnabled = isAuthConfigured();
  const session = authEnabled ? await getServerSession() : null;
  const userId = session?.user?.id ?? null;
  return <StorageScopeSync initialUserId={userId} authEnabled={authEnabled} />;
}

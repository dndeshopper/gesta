"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { DEMO_CLIENT_COOKIE, getCurrentClient } from "@/lib/data/access";
import {
  createCustomModule,
  setModuleEnabled,
} from "@/lib/data/service";

export async function switchDemoClient(clientId: string) {
  const store = await cookies();
  store.set(DEMO_CLIENT_COOKIE, clientId, { path: "/" });
  revalidatePath("/dashboard", "layout");
}

export async function toggleModuleAction(
  clientId: string,
  moduleId: string,
  enabled: boolean
) {
  const current = await getCurrentClient();
  if (!current?.isAdmin) throw new Error("Forbidden");
  await setModuleEnabled(clientId, moduleId, enabled);
  revalidatePath("/dashboard", "layout");
}

export async function createCustomModuleAction(formData: FormData) {
  const current = await getCurrentClient();
  if (!current?.isAdmin) throw new Error("Forbidden");

  const clientId = String(formData.get("clientId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!clientId || !name) throw new Error("Missing fields");

  await createCustomModule({ clientId, name, description });
  revalidatePath("/dashboard", "layout");
}

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, accessToken, safeNext } from "@/lib/access";

export type UnlockState = { error?: string };

export async function unlock(_prev: UnlockState, form: FormData): Promise<UnlockState> {
  const token = await accessToken();
  if (!token) return { error: "Aucun code n'est configuré : ajoute ACCESS_CODE dans le fichier .env." };

  const typed = String(form.get("code") ?? "");
  const expected = process.env.ACCESS_CODE;
  if (typed !== expected) {
    await new Promise((r) => setTimeout(r, 1000)); // slows down guessing
    return { error: "Code incorrect." };
  }

  (await cookies()).set(ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(safeNext(form.get("next")));
}

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { verifyDemoCredentials } from "./demo-auth.server";

export const verifyDemoLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: z.string().max(255), password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => ({ ok: verifyDemoCredentials(data.email, data.password) }));

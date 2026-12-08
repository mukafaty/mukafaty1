import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { verifyAdminLogin } from "./admin-auth.server";

export const verifyAdminAccount = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ username: z.string().max(100), password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => ({
    ok: verifyAdminLogin(data.username, data.password, new URL(getRequest().url).hostname, process.env["ADMIN_PASSWORD"]),
  }));

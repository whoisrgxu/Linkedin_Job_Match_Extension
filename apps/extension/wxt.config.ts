import { defineConfig } from "wxt";

export default defineConfig({
  srcDir: ".",
  manifest: {
    name: "LinkedIn Career Assistant",
    description:
      "Analyze LinkedIn job descriptions against a stored resume with AI-powered matching insights.",
    permissions: ["activeTab", "scripting", "storage", "tabs"],
    host_permissions: [
      "*://www.linkedin.com/jobs/*",
      "http://localhost:8787/*",
      "https://*/*"
    ]
  }
});


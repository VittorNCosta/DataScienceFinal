import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
    resolve: {
        alias: {
            "@": resolve(__dirname, "./src"),
            "@test": resolve(__dirname, "./test"),
        },
    },
    test: {
        globals: true,
        environment: "node",
        setupFiles: ["./test/test-setup.ts"],
        include: ["test/**/*.spec.ts"],
    },
});

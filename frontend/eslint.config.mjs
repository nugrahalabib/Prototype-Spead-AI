import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
// 1. Import konfigurasi "juru damai" yang baru kita instal
import eslintConfigPrettier from "eslint-config-prettier";

const __filename = fileURLToPath(
    import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
    baseDirectory: __dirname,
});

const eslintConfig = [
    ...compat.extends("next/core-web-vitals"),
    {
        ignores: [
            "node_modules/**",
            ".next/**",
            "out/**",
            "build/**",
            "next-env.d.ts",
        ],
    },
    // 2. Tambahkan konfigurasi Prettier sebagai item TERAKHIR di sini
    eslintConfigPrettier,
];

export default eslintConfig;
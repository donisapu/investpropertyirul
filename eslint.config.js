import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

/*
 * Lint the shared React layer strictly. Pages not refactored yet (investments, crowdfunding,
 * the user area) are linted for real bugs only, so the gate can be on in CI today.
 */
const STRICT = [
    "resources/js/Components/UI/**",
    "resources/js/Components/Property/**",
    "resources/js/Components/Form/**",
    "resources/js/Components/Legal/**",
    "resources/js/Pages/RefundPolicy.jsx",
    "resources/js/Pages/Contact.jsx",
    "resources/js/Pages/TermAndConditions.jsx",
    "resources/js/Pages/PrivacyPolicy.jsx",
    "resources/js/Layouts/AuthLayout.jsx",
    "resources/js/Pages/Auth/**",
    "resources/js/Pages/Auctions/**",
    "resources/js/Pages/PropertyForSale/**",
    "resources/js/hooks/**",
    "resources/js/lib/**",
];

export default [
    { ignores: ["public/**", "vendor/**", "node_modules/**", "storage/**", "bootstrap/**"] },
    {
        files: ["resources/js/**/*.{js,jsx}"],
        ...js.configs.recommended,
        plugins: { react, "react-hooks": reactHooks },
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            parserOptions: { ecmaFeatures: { jsx: true } },
            globals: { ...globals.browser, route: "readonly" },
        },
        settings: { react: { version: "detect" } },
        rules: {
            ...js.configs.recommended.rules,
            ...react.configs.recommended.rules,
            ...react.configs["jsx-runtime"].rules,
            "react/prop-types": "off",
            "react/no-unescaped-entities": "off",
            "react-hooks/rules-of-hooks": "error",
            "no-unused-vars": "off",
            "react/no-danger": "off",
        },
    },
    {
        files: STRICT,
        rules: {
            "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
            "react-hooks/exhaustive-deps": "warn",
            "react/no-danger": "error",
        },
    },
    {
        files: ["resources/js/**/*.test.{js,jsx}", "resources/js/test/**"],
        languageOptions: { globals: { ...globals.node, ...globals.vitest } },
    },
];

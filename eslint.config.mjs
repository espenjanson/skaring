import nextVitals from "eslint-config-next/core-web-vitals";

export default [
  { ignores: [".next/**", "out/**", "build/**", "next-env.d.ts"] },
  ...nextVitals,
  {
    // These consumers forward input refs and event handlers without reading ref.current during render.
    files: ["src/app/page.tsx", "src/components/DataExportDialogs.tsx"],
    rules: { "react-hooks/refs": "off" },
  },
  {
    // Initialize the file workflow after mount so its first registration uses the browser's local date.
    files: ["src/app/useRegistrationFiles.ts"],
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
];

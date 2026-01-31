"use client";

import DemoControls from "./DemoControls";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <DemoControls />
    </>
  );
}

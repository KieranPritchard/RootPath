"use client";

import { StrictMode } from "react";
import dynamic from "next/dynamic";

const HomePage = dynamic(() => import("./HomePage"), { ssr: false });

export function HomePageClient() {
  return (
    <StrictMode>
      <HomePage />
    </StrictMode>
  );
}

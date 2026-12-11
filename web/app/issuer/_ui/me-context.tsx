"use client";
import { createContext, useContext } from "react";
import type { Me } from "@/lib/api/types";
export const MeCtx = createContext<Me | null>(null);
export const useIssuerMe = () => useContext(MeCtx);

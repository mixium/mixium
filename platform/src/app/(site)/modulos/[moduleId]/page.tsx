import type { Metadata } from "next";
import { ModuleRunner } from "@/components/tools/ModuleRunner";

export const metadata: Metadata = {
  title: "Módulo de cálculo",
  description: "Calculadora modular do Mixium.",
};

export default async function ModulePage({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  return <ModuleRunner moduleId={moduleId} />;
}

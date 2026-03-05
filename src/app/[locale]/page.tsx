"use client";

import { useTranslations } from "next-intl";
import { Header } from "@/components/layout/header";
import { FileDropZone } from "@/components/drop-zone/file-drop-zone";
import { GlobalDropZone } from "@/components/drop-zone/global-drop-zone";
import { useImagesStore } from "@/stores/images-store";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Repeat,
  Maximize,
  Layers,
  SlidersHorizontal,
  ShieldCheck,
} from "lucide-react";

export default function HomePage() {
  const t = useTranslations("home");
  const images = useImagesStore((s) => s.images);

  const features = [
    { icon: Repeat, text: t("features.convert") },
    { icon: Maximize, text: t("features.resize") },
    { icon: Layers, text: t("features.batch") },
    { icon: SlidersHorizontal, text: t("features.compare") },
    { icon: ShieldCheck, text: t("features.privacy") },
  ];

  return (
    <GlobalDropZone>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              {t("title")}
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>

          <div className="w-full max-w-xl">
            <FileDropZone />
          </div>

          {images.length > 0 && (
            <Link href="/studio">
              <Button size="lg" className="gap-2">
                {t("openStudio")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}

          <div className="mt-4 flex flex-wrap justify-center gap-4">
            {features.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm"
              >
                <Icon className="h-4 w-4 text-primary" />
                {text}
              </div>
            ))}
          </div>
        </main>
      </div>
    </GlobalDropZone>
  );
}

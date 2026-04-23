"use client";

import { Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ShareButton({ intentUrl }: { intentUrl: string }) {
  return (
    <Button
      variant="secondary"
      onClick={() => {
        window.open(intentUrl, "_blank", "noopener,noreferrer");
      }}
    >
      <Share2 className="mr-2 h-4 w-4" />
      Xで共有
    </Button>
  );
}

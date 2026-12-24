"use client";

import { ReadingCover } from "@/components/work/reading-run";
import { WorkflowCover } from "@/components/work/workflow-live";
import { FridzoCover, SiteCover, SoftwareCover, WebsitesCover } from "@/components/project-shots";

type VisualProps = {
  id: string;
  compact?: boolean;
  className?: string;
};

/**
 * Cover picture for a project: real captures where they exist, the
 * running workflow for CattleCo, and the recorded model run for StarScope.
 */
export function ProjectVisual({ id, compact = false, className = "" }: VisualProps) {
  switch (id) {
    case "cattleco":
      return <div className={`relative h-full w-full ${className}`}><WorkflowCover /></div>;
    case "starscope":
      return <div className={`relative h-full w-full ${className}`}><ReadingCover /></div>;
    case "fridzo":
      return <div className={`relative h-full w-full ${className}`}><FridzoCover large={!compact} /></div>;
    case "shreyas-instrument":
      return <div className={`relative h-full w-full ${className}`}><SoftwareCover large={!compact} /></div>;
    case "nimmatechbro-web":
      return <div className={`relative h-full w-full ${className}`}><SiteCover site="ntb" large={!compact} /></div>;
    case "fridzo-web":
      return <div className={`relative h-full w-full ${className}`}><SiteCover site="fzsite" large={!compact} /></div>;
    default:
      return <div className={`relative h-full w-full ${className}`}><WebsitesCover large={!compact} /></div>;
  }
}

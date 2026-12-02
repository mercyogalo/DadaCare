import Image from "next/image";

import { cn } from "@/lib/cn";
import { heroImage } from "@/lib/images";

export function HeroPhoto({
  className,
  priority = false,
  sizes = "100vw",
}: {
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Image
      src={heroImage.src}
      alt={heroImage.alt}
      fill
      priority={priority}
      sizes={sizes}
      className={cn("object-cover object-center", className)}
    />
  );
}

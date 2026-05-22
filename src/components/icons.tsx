
import Image from "next/image";
import { cn } from "@/lib/utils";

const logoUrl = "/logo.png";

type LogoProps = {
  className?: string;
};

export const Logo = ({ className }: LogoProps) => (
    <Image
      src={logoUrl}
      alt="FAN EVENTI - I Migliori Eventi a Fano"
      width={256}
      height={256}
      className={cn("h-8 w-8", className)}
      unoptimized
    />
);

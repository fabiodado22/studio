import Image from "next/image";

const logoUrl = "/Progetto senza titolo.png";

export const Logo = (props: Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>) => (
    <Image
      src={logoUrl}
      alt="FAN EVENTI Logo"
      width={40}
      height={40}
      {...props}
      className="h-10 w-10"
    />
);

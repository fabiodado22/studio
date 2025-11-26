import Image from "next/image";

const logoUrl = "https://firebasestorage.googleapis.com/v0/b/studio-5337272166-17622.appspot.com/o/Progetto%20senza%20titolo.png?alt=media";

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

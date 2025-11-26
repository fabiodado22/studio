export function Footer() {
  return (
    <footer className="py-6 md:py-8 mt-auto border-t">
      <div className="container flex items-center justify-center">
        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} FAN EVENTI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

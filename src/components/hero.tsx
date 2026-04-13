
export function Hero() {
  return (
    <section className="w-full py-12 md:py-20 lg:py-24">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center space-y-4 text-center">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl font-headline text-primary">
              I Migliori Eventi a Fano
            </h1>
            <p className="mx-auto max-w-[700px] text-foreground/80 md:text-xl">
              Scopri la movida fanese. Prenota ora e assicurati un posto in prima fila per un'esperienza indimenticabile a Fano.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

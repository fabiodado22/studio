export function Hero() {
  return (
    <section className="w-full py-20 md:py-32 lg:py-40">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center space-y-4 text-center">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl font-headline text-primary">
              Prenota il tuo evento
            </h1>
            <p className="mx-auto max-w-[700px] text-foreground/80 md:text-xl">
              Riserva il tuo posto per i nostri eventi esclusivi. Un'esperienza unica ti attende.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}


"use client";

import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-transparent">
      <Header />
      <main className="flex-1">
        <Hero />
        <div className="container mx-auto px-4 md:px-6">
            <EventList onBookNow={() => {}} onOpenChat={() => {}} />
        </div>
      </main>
      <Footer />
    </div>
  );
}

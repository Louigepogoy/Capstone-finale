import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-20 text-center">
      <p className="text-sm uppercase tracking-widest text-emerald-400">Rent A Vehicle</p>
      <h1 className="mt-4 text-5xl font-bold text-white">
        JLR <span className="text-emerald-500">Fleetlink</span>
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-zinc-400">
        Customers book vehicles. Owners list their fleet. Admins approve listings and manage the platform.
      </p>
      <div className="mt-10 flex justify-center gap-4">
        <Link href="/vehicles"><Button size="default" className="h-11 px-8">Browse Vehicles</Button></Link>
        <Link href="/register"><Button variant="outline" className="h-11 px-8 text-white">Get Started</Button></Link>
      </div>
    </section>
  );
}

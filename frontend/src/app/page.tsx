import Link from "next/link";
import { Car, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HomeBrowse } from "@/components/home-browse";

export default function HomePage() {
  return (
    <div>
      <section className="border-b border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950 px-4 py-20 text-center">
        <p className="text-sm uppercase tracking-widest text-emerald-400">Rent A Vehicle</p>
        <h1 className="mt-4 text-4xl font-bold text-white sm:text-5xl">
          JLR <span className="text-emerald-500">Fleetlink</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-zinc-400">
          Browse available vehicles without signing in. Create an account to book as a customer, list cars as an owner, or manage the platform as admin.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a href="#browse">
            <Button className="h-11 px-8">Browse Vehicles Below</Button>
          </a>
          <Link href="/register">
            <Button variant="outline" className="h-11 px-8 text-white">
              Create Account
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="ghost" className="h-11 px-8 text-zinc-300">
              Sign In
            </Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-center">
            <Users className="mx-auto h-10 w-10 text-emerald-500" />
            <h3 className="mt-4 font-semibold text-white">Customer</h3>
            <p className="mt-2 text-sm text-zinc-500">Browse and book approved vehicles.</p>
            <Link href="/register" className="mt-4 inline-block text-sm text-emerald-400 hover:underline">
              Register as customer
            </Link>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-center">
            <Car className="mx-auto h-10 w-10 text-emerald-500" />
            <h3 className="mt-4 font-semibold text-white">Owner</h3>
            <p className="mt-2 text-sm text-zinc-500">List your fleet and manage rental requests.</p>
            <Link href="/register" className="mt-4 inline-block text-sm text-emerald-400 hover:underline">
              Register as owner
            </Link>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-center">
            <Shield className="mx-auto h-10 w-10 text-emerald-500" />
            <h3 className="mt-4 font-semibold text-white">Admin</h3>
            <p className="mt-2 text-sm text-zinc-500">Approve vehicles and oversee the system.</p>
          </div>
        </div>
      </section>

      <div id="browse">
        <HomeBrowse />
      </div>
    </div>
  );
}

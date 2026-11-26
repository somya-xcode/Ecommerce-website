import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, CreditCard, Truck } from 'lucide-react';
import { SHOP_CATEGORIES } from '../constants/shopCategories';
import { formatINR } from '../utils/formatCurrency';
import heroImage from '../assets/hero.png';

const Home = () => (
  <div className="min-h-screen bg-[#f6f7f5] text-slate-900">
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="grid min-h-[360px] overflow-hidden rounded-xl bg-[#e8eee8] md:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-10 lg:px-14">
          <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#315b4c]">
            Everyday picks, thoughtfully chosen
          </span>
          <h1 className="mt-5 max-w-xl text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Good finds for the way you live.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
            Discover fashion, useful technology and home essentials in one easy place.
            Free delivery on orders above {formatINR(999)}.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link to="/products" className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700">
              Explore all products <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/login" className="text-sm font-semibold text-slate-700 hover:text-[#315b4c]">
              Sign in to your account
            </Link>
          </div>
        </div>
        <div className="home-hero-3d-stage relative min-h-56 bg-[#dce5dc] md:min-h-full">
          <img src={heroImage} alt="Aura Shop seasonal collection" className="home-hero-3d-image absolute inset-0 h-full w-full object-cover" />
          <div className="absolute bottom-4 left-4 rounded-md bg-white/90 px-3 py-2 text-xs font-medium text-slate-700">
            Curated for everyday life in India
          </div>
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">Find your next favourite</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">Shop by category</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {SHOP_CATEGORIES.map((category, index) => (
          <Link
            key={category}
            to={`/products?category=${encodeURIComponent(category)}`}
            className="category-tile-3d group flex min-h-24 flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 transition-all hover:border-[#315b4c] hover:shadow-sm"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">{String(index + 1).padStart(2, '0')}</span>
            <span className="mt-3 text-sm font-semibold text-slate-800 group-hover:text-[#315b4c]">{category}</span>
          </Link>
        ))}
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3 sm:p-6">
        <div className="flex items-center gap-3">
          <Truck className="h-5 w-5 shrink-0 text-[#315b4c]" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Convenient delivery</h3>
            <p className="mt-0.5 text-xs text-slate-500">Free delivery above {formatINR(999)}.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <CreditCard className="h-5 w-5 shrink-0 text-[#315b4c]" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Flexible payment</h3>
            <p className="mt-0.5 text-xs text-slate-500">Cash on delivery is available at checkout.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <BadgeCheck className="h-5 w-5 shrink-0 text-[#315b4c]" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">A simple way to shop</h3>
            <p className="mt-0.5 text-xs text-slate-500">Browse the catalog and save favourites to your wishlist.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-5 rounded-xl bg-indigo-600 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">A better everyday edit</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Browse what’s new at Aura Shop</h2>
        </div>
        <Link to="/products" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#315b4c] hover:bg-slate-100">
          Go to the catalog <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  </div>
);

export default Home;

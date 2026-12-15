import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDownWideNarrow, ArrowRight, Heart, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import ProductCard from "../../components/products/ProductCard";
import ProductArt from "../../components/common/ProductArt";
import { useCatalog } from "../../hooks/useCatalog";
import shopFloralBg from "../../assets/casaloom-shop-floral-bg.jpg";
import shopAllBanner from "../../assets/casaloom-shop-all-banner.jpg";
import "./ShopDesign.css";
import {
  activeFilterCount, applyFilters, filtersToParams, hasAnyFilter, parseFilters, priceRangeError, sortOptions,
  type ProductFilters, type SortKey, type StockFilter,
} from "../../services/productSearch";

const field = "w-full rounded-full border border-[#E8C7D3] bg-white/90 px-4 py-2.5 text-sm text-[#54243F] shadow-sm outline-none transition placeholder:text-[#A77D8E] focus:border-[#A83E70] focus:ring-2 focus:ring-[#E8B5CB]/50";
const tilePalettes = [
  "from-[#F8C9D7] to-[#FBE5DC]",
  "from-[#F8D7AE] to-[#FCEBCB]",
  "from-[#DCCDF4] to-[#F1E5FA]",
  "from-[#F4BDD0] to-[#F9DFE9]",
  "from-[#C7DED0] to-[#E5F0E5]",
  "from-[#F5D5B9] to-[#FBE9D9]",
  "from-[#D9D0F0] to-[#F0E9FB]",
];

export default function Shop() {
  const { categories, products, loading, error } = useCatalog();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const [visible, setVisible] = useState(24);
  const [qInput, setQInput] = useState(filters.q);
  const [minInput, setMinInput] = useState(filters.min);
  const [maxInput, setMaxInput] = useState(filters.max);

  const setFilters = (patch: Partial<ProductFilters>, replace = false) => setParams(filtersToParams({ ...filters, ...patch }), { replace });
  useEffect(() => { setQInput(filters.q); setMinInput(filters.min); setMaxInput(filters.max); }, [filters.q, filters.min, filters.max]);
  useEffect(() => {
    const clean = (v: string) => (/^\d{0,9}(\.\d{0,2})?$/.test(v.trim()) ? v.trim().replace(/\.$/, "") : null);
    const nextMin = clean(minInput) ?? filters.min;
    const nextMax = clean(maxInput) ?? filters.max;
    const nextQ = qInput.replace(/\s+/g, " ").trim().slice(0, 100);
    if (nextQ === filters.q && nextMin === filters.min && nextMax === filters.max) return;
    const timer = window.setTimeout(() => setParams(filtersToParams({ ...filters, q: nextQ, min: nextMin, max: nextMax }), { replace: true }), 350);
    return () => window.clearTimeout(timer);
  }, [qInput, minInput, maxInput, filters, setParams]);

  useEffect(() => { setVisible(24); }, [params.toString()]);
  const results = useMemo(() => applyFilters(products, categories, filters), [products, categories, filters]);
  const unknownCategory = !!filters.category && !loading && !categories.some((c) => c.slug === filters.category);
  const rangeError = priceRangeError(filters) || priceRangeError({ min: minInput, max: maxInput });
  const activeCount = activeFilterCount(filters);
  const activeCategory = categories.find((c) => c.slug === filters.category);
  const clearAll = () => { setParams(new URLSearchParams()); setQInput(""); setMinInput(""); setMaxInput(""); };
  const chips: { key: string; label: string; clear: Partial<ProductFilters> }[] = [
    ...(filters.q ? [{ key: "q", label: `“${filters.q}”`, clear: { q: "" } }] : []),
    ...(activeCategory ? [{ key: "category", label: activeCategory.name, clear: { category: "" } }] : []),
    ...(filters.min ? [{ key: "min", label: `From ₹${Number(filters.min).toLocaleString("en-IN")}`, clear: { min: "" } }] : []),
    ...(filters.max ? [{ key: "max", label: `Up to ₹${Number(filters.max).toLocaleString("en-IN")}`, clear: { max: "" } }] : []),
    ...(filters.stock !== "all" ? [{ key: "stock", label: filters.stock === "in" ? "In stock" : "Out of stock", clear: { stock: "all" as StockFilter } }] : []),
    ...(filters.customizable ? [{ key: "custom", label: "Personalised", clear: { customizable: false } }] : []),
  ];
  const marqueeProducts = results.slice(0, visible);
  const repeatedProducts = marqueeProducts.length > 1 ? [...marqueeProducts, ...marqueeProducts] : marqueeProducts;

  return (
    <main className="casaloom-shop-page relative isolate min-h-screen overflow-hidden" style={{ backgroundImage: `linear-gradient(rgba(255,246,249,.28), rgba(255,246,249,.34)), url(${shopFloralBg})` }}>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_10%,rgba(255,255,255,.72),transparent_45%),linear-gradient(120deg,rgba(255,225,232,.22),rgba(224,211,249,.22))]" />
      <div className="mx-auto max-w-[1500px] px-4 pb-10 pt-2 sm:px-6 lg:px-8">


        <section className="casaloom-shop-toolbar sticky top-2 z-30 mb-3 rounded-[16px] border border-white/95 bg-white/90 p-2 shadow-[0_5px_16px_rgba(116,61,88,.10)] backdrop-blur-xl sm:p-2.5" aria-label="Search and product filters">
          <div className="casaloom-toolbar-row">
            <label className="casaloom-toolbar-search relative block">
              <span className="mb-0.5 block text-[8px] font-bold uppercase tracking-[.16em] text-[#8D5870]">Search the collection</span>
              <Search size={15} className="pointer-events-none absolute left-3 top-[29px] z-10 text-[#A45C7B]" />
              <input type="search" value={qInput} maxLength={100} onChange={(e) => setQInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") setFilters({ q: qInput.replace(/\s+/g, " ").trim().slice(0, 100) }); }} placeholder="Mugs, bottles, pretty things..." className={`${field} casaloom-toolbar-input !rounded-full !min-h-[34px] !py-1 !pl-10 !pr-3 !text-[11px] !leading-5`} />
            </label>
            <label className="block min-w-0">
              <span className="mb-0.5 block text-[8px] font-bold uppercase tracking-[.16em] text-[#8D5870]">Availability</span>
              <select value={filters.stock} onChange={(e) => setFilters({ stock: e.target.value as StockFilter })} className={`${field} casaloom-toolbar-input !rounded-full !px-3 !py-1 !text-[11px] !leading-5`}>
                <option value="all">All pieces</option><option value="in">In stock</option><option value="out">Out of stock</option>
              </select>
            </label>
            <label className="block min-w-0">
              <span className="mb-0.5 block text-[8px] font-bold uppercase tracking-[.16em] text-[#8D5870]">Sort by</span>
              <select value={filters.sort} onChange={(e) => setFilters({ sort: e.target.value as SortKey })} className={`${field} casaloom-toolbar-input !rounded-full !px-3 !py-1 !text-[11px] !leading-5`}>
                {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.value === "price-asc" ? "Amount: increasing" : option.value === "price-desc" ? "Amount: decreasing" : option.label}</option>)}
              </select>
            </label>
            <label className="casaloom-personalised-toggle">
              <input type="checkbox" checked={filters.customizable} onChange={(e) => setFilters({ customizable: e.target.checked })} className="accent-[#A13F70]" />
              <span>Can be personalised</span>
            </label>
          </div>
          {activeCount > 0 && <div className="mt-1.5 flex justify-end border-t border-[#F0DCE4] pt-1.5"><button type="button" onClick={clearAll} className="inline-flex items-center gap-1 text-xs font-bold text-[#98466D] hover:underline">Clear filters <X size={13} /></button></div>}
        </section>

                {chips.length > 0 && <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">{chips.map((chip) => <li key={chip.key}><button type="button" onClick={() => setFilters(chip.clear)} className="inline-flex items-center gap-1 rounded-full border border-[#D9A8BC] bg-white/80 px-3 py-1.5 text-xs text-[#713B58]">{chip.label}<X size={12} /></button></li>)}</ul>}

        <section className="casaloom-shop-hero" aria-label="CasaLoom Shop All">
          <img src={shopAllBanner} alt="Shop All — curated CasaLoom floral tableware, bottles and decor" className="casaloom-shop-hero-image" />
        </section>

        <section className="casaloom-shop-categories mt-4" aria-label="Shop categories">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-[#54243F] sm:text-2xl">Shop by category</h2>
            <span className="text-xs text-[#946D80] sm:text-sm">A little something for every space</span>
          </div>
          <div className="casaloom-category-grid">
            <button type="button" onClick={() => setFilters({ category: "" })} aria-pressed={!filters.category} className={`casaloom-category-card casaloom-all-category group ${!filters.category ? "is-selected" : ""}`}>
              <div className="casaloom-category-photo">
                <span className="casaloom-all-category-decoration">✿</span>
                <span className="casaloom-all-category-star">✦</span>
              </div>
              <span className="casaloom-category-caption"><span>All products</span><ArrowRight size={18} /></span>
            </button>
            {categories.map((category) => {
              const categoryProduct = products.find((product) => product.categoryId === category.id && product.imageUrl);
              const image = categoryProduct?.imageUrl || category.imageUrl;
              const selected = filters.category === category.slug;
              return (
                <button key={category.id} type="button" onClick={() => setFilters({ category: selected ? "" : category.slug })} aria-pressed={selected} className={`casaloom-category-card group ${selected ? "is-selected" : ""}`}>
                  <div className="casaloom-category-photo">
                    {image ? <img src={image} alt={category.name} loading="lazy" /> : <ProductArt kind={category.art} className="h-full w-full" />}
                    <span className="casaloom-category-sparkle">✦</span>
                  </div>
                  <span className="casaloom-category-caption"><span>{category.name}</span><ArrowRight size={18} /></span>
                </button>
              );
            })}
          </div>
        </section>



        <section className="casaloom-shop-products mt-5" aria-label="Products">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div><p className="text-[9px] font-bold uppercase tracking-[.24em] text-[#A45C7B]">Lovely things, waiting to be yours</p><h2 className="mt-1 font-display text-xl font-semibold text-[#54243F] sm:text-2xl">{activeCategory?.name || (filters.q ? "Search results" : "Our little collection")}</h2></div>
            {!loading && !error && <span className="rounded-full border border-white/90 bg-white/75 px-3 py-1.5 text-xs font-bold text-[#8B4567]">{results.length} {results.length === 1 ? "piece" : "pieces"}</span>}
          </div>
          {loading && <p role="status" className="rounded-2xl bg-white/75 py-12 text-center text-[#795468]">Gathering the lovely things...</p>}
          {error && <p role="alert" className="rounded-2xl bg-white/85 py-12 text-center text-red-800">{error}</p>}
          {!loading && !error && products.length === 0 && <p className="rounded-2xl bg-white/80 py-12 text-center text-[#795468]">No pieces are available in this collection yet.</p>}
          {!loading && !error && results.length === 0 && products.length > 0 && <div className="rounded-2xl bg-white/85 py-12 text-center"><h3 className="font-display text-2xl text-[#54243F]">No pieces match just yet</h3><p className="mt-2 text-sm text-[#795468]">{unknownCategory ? "That category isn't available. " : ""}Try a different search or clear your filters.</p><button type="button" onClick={clearAll} className="btn-primary mt-5">Show all products</button></div>}
          {!loading && !error && results.length > 0 && (
            <div className="casaloom-products-layout">
              <aside className="casaloom-collection-note">
                <span className="casaloom-note-pill"><Heart size={12} /> Lovely little finds</span>
                <span className="casaloom-note-kicker">CasaLoom collection</span>
                <h3>Handpicked<br /><em>for your<br />home.</em></h3>
                <p className="casaloom-note-description">A thoughtful mix of pretty tableware, floral bottles and keepsake décor to make everyday spaces feel special.</p>
                <div className="casaloom-note-thumbnails">
                  {products.filter((product) => product.imageUrl).slice(0, 3).map((product) => <img key={product.id} src={product.imageUrl} alt="" loading="lazy" />)}
                </div>
                <button type="button" onClick={clearAll} className="casaloom-note-button">Explore Collection <ArrowRight size={14} /></button>
              </aside>
              <div className="casaloom-product-grid" aria-label="Product collection">
                {results.slice(0, visible).map((product) => <ProductCard key={product.id} p={product} />)}
              </div>
            </div>
          )}
          {!loading && !error && results.length > visible && <div className="mt-5 text-center"><button type="button" onClick={() => setVisible((n) => n + 24)} className="rounded-full border border-[#B96E91] bg-white/85 px-6 py-2.5 text-xs font-bold text-[#713B58] shadow-sm transition hover:bg-[#713B58] hover:text-white">Load more lovely finds <ArrowRight size={14} className="ml-1 inline" /></button></div>}
        </section>
      </div>
    </main>
  );
}

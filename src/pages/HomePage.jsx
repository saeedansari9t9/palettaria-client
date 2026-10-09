import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Star, Package, Truck, RefreshCw, Palette, Flower, Moon, Heart, Camera, Globe, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';
import { useProductStore, useCategoryStore } from '../store';
import ProductCard from '../components/ProductCard';
import headerBg from '../assets/header.png';

const HERO_CATEGORIES = [
  { label: 'Clay Art',    icon: <Flower size={32} className="text-brand-400" />, to: '/shop?cat=Clay+Art' },
  { label: 'Paintings',  icon: <Palette size={32} className="text-brand-500" />, to: '/shop?cat=Paintings' },
  { label: 'Islamic Art', icon: <Moon size={32} className="text-brand-600" />, to: '/shop?cat=Islamic+Art' },
  { label: 'Custom',     icon: <Sparkles size={32} className="text-accent-500" />, to: '/contact' },
];

const FEATURES = [
  { icon: <Sparkles size={22} />, title: 'Handcrafted', desc: '100% handmade with love and attention to detail' },
  { icon: <Package size={22} />, title: 'Gift Ready',   desc: 'Beautifully packed — perfect for gifting' },
  { icon: <Truck size={22} />,   title: 'All-PK Ship',  desc: 'Delivery all across Pakistan' },
  { icon: <RefreshCw size={22} />, title: 'Custom Orders', desc: 'Personalise any product to your taste' },
];

const TESTIMONIALS = [
  { name: 'Fatima K.', text: 'The Salah Tracker is so beautiful! My daughter loves it. JazakAllah khair', rating: 5 },
  { name: 'Ayesha M.', text: 'Ordered the Sabr + Shukr canvas set — absolutely stunning. Arrived super fast!', rating: 5 },
  { name: 'Sara A.',   text: 'The keychains are so cute and durable. Already ordered my second set!', rating: 5 },
];

export default function HomePage() {
  const { products, fetchProducts } = useProductStore();
  const { categories, fetchCategories } = useCategoryStore();
  
  const [itemsPerView, setItemsPerView] = useState(4);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  useEffect(() => {
    const updateView = () => {
      if (window.innerWidth < 640) setItemsPerView(1);
      else if (window.innerWidth < 1024) setItemsPerView(2);
      else setItemsPerView(4);
    };
    updateView();
    window.addEventListener('resize', updateView);
    return () => window.removeEventListener('resize', updateView);
  }, []);

  const latestProducts = [...products].filter(p => p.active !== false).reverse().slice(0, 6);
  const maxIndex = Math.max(0, latestProducts.length - itemsPerView);

  useEffect(() => {
    if (maxIndex <= 0) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev >= maxIndex ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [maxIndex]);

  const dynamicCategories = useMemo(() => {
    if (!categories || categories.length === 0) return HERO_CATEGORIES;
    const mapped = categories.slice(0, 3).map(cat => {
      const match = HERO_CATEGORIES.find(h => h.label.toLowerCase() === cat.name.toLowerCase());
      return {
        label: cat.name,
        icon: match ? match.icon : <Sparkles size={32} className="text-brand-500" />,
        to: `/shop?cat=${encodeURIComponent(cat.name)}`
      };
    });
    mapped.push({
      label: 'Custom Order',
      icon: <Sparkles size={32} className="text-accent-500" />,
      to: '/contact'
    });
    return mapped;
  }, [categories]);

  return (
    <div className="min-h-screen">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section 
        className="relative min-h-[90vh] flex items-center overflow-hidden"
        style={{
          backgroundImage: `url(${headerBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Dark overlay for text readability, adjust opacity if needed */}
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px]" />
        
        {/* Gradient BG removed since we are using image */}
        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-brand-200/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-accent-200/30 rounded-full blur-3xl" />
        {/* Floating dots */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-brand-300/40 animate-float"
              style={{
                left: `${10 + i * 8}%`,
                top: `${15 + (i % 5) * 15}%`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 flex flex-col items-center text-center">
          <div className="animate-fade-in flex flex-col items-center">
            <span className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-brand-100 text-brand-700 rounded-full text-sm font-semibold mb-6">
              <Sparkles size={14} />
              Where Imagination Meets Creation
            </span>
            <h1 className="font-display text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Handmade Art,{' '}
              <span className="gradient-text">Made with</span>
              <br />
              Pure Love <Heart className="inline text-brand-500 fill-brand-500 ml-1 mb-2" size={32} />
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed mb-8 max-w-2xl mx-auto">
              Discover clay pins, canvas paintings, Islamic art, and more — each piece crafted uniquely for you.
              Delivery all over Pakistan <Globe className="inline text-brand-600 ml-1" size={20} />
            </p>
            <div className="flex flex-wrap justify-center gap-4 mb-10">
              <Link to="/shop" className="btn-primary text-base px-8 py-4">
                Shop Now <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn-secondary text-base px-8 py-4">
                Custom Order
              </Link>
            </div>
            {/* Stats */}
            {/* <div className="flex justify-center gap-8">
              {[['500+','Happy Customers'], ['8+','Product Lines'], ['5★','Avg Rating']].map(([n, l]) => (
                <div key={l}>
                  <div className="text-2xl font-bold text-gray-900">{n}</div>
                  <div className="text-sm text-gray-500">{l}</div>
                </div>
              ))}
            </div> */}
          </div>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {dynamicCategories.map(c => (
              <Link
                key={c.to}
                to={c.to}
                className="group card p-6 text-center hover:border-brand-200 hover:shadow-brand transition-all duration-300"
              >
                <div className="mb-3 flex justify-center group-hover:scale-110 transition-transform duration-200">
                  {c.icon}
                </div>
                <div className="font-semibold text-gray-800 group-hover:text-brand-600 transition-colors">{c.label}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ─────────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="badge bg-brand-100 text-brand-700 mb-3 flex items-center gap-1.5 w-fit mx-auto px-4 py-1.5">
              <Sparkles size={14} /> Handpicked
            </span>
            <h2 className="section-title">Featured Products</h2>
            <p className="section-sub">Our most-loved creations, crafted with care</p>
          </div>
          <div className="relative group">
            {maxIndex > 0 && (
              <button 
                onClick={() => setCurrentIndex(prev => prev > 0 ? prev - 1 : maxIndex)}
                className="absolute left-0 top-1/2 -translate-y-1/2 -ml-2 md:-ml-6 z-10 p-2 bg-white rounded-full shadow-lg text-brand-600 hover:bg-brand-50 hover:scale-110 transition-all"
                aria-label="Previous"
              >
                <ChevronLeft size={24} />
              </button>
            )}

            <div className="overflow-hidden -mx-3 py-4">
              <div 
                className="flex transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)` }}
              >
                {latestProducts.map(p => (
                  <div 
                    key={p._id || p.id} 
                    className="px-3"
                    style={{ minWidth: `${100 / itemsPerView}%`, width: `${100 / itemsPerView}%` }}
                  >
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            </div>

            {maxIndex > 0 && (
              <button 
                onClick={() => setCurrentIndex(prev => prev < maxIndex ? prev + 1 : 0)}
                className="absolute right-0 top-1/2 -translate-y-1/2 -mr-2 md:-mr-6 z-10 p-2 bg-white rounded-full shadow-lg text-brand-600 hover:bg-brand-50 hover:scale-110 transition-all"
                aria-label="Next"
              >
                <ChevronRight size={24} />
              </button>
            )}
          </div>
          
          {/* Dots */}
          {maxIndex > 0 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentIndex ? 'bg-brand-500 w-6' : 'bg-gray-300'}`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          )}
          <div className="text-center mt-10">
            <Link to="/shop" className="btn-primary">
              View All Products <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="text-center p-6 rounded-2xl hover:bg-brand-50 transition-colors group">
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center group-hover:bg-brand-500 group-hover:text-white transition-all duration-300">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Islamic Art Banner ────────────────────────────────── */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-600 to-brand-800" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-8 left-8 text-8xl font-arabic">بِسْمِ اللَّهِ</div>
          <div className="absolute bottom-8 right-8 text-6xl font-arabic">الْحَمْدُ لِلَّهِ</div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="badge bg-white/20 text-white mb-4 text-sm flex items-center gap-1.5 w-fit mx-auto px-4 py-1.5">
            <Moon size={14} className="fill-white" /> Islamic Collection
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Art that Speaks to the Soul
          </h2>
          <p className="text-brand-100 text-xl mb-8 max-w-xl mx-auto">
            Beautiful Quranic ayaat, Salah trackers, and calligraphy pieces — bring barakah into your home.
          </p>
          <Link to="/shop?cat=Islamic+Art" className="inline-flex items-center gap-2 bg-white text-brand-600 font-bold px-8 py-4 rounded-full hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5">
            Explore Islamic Art <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title flex items-center justify-center gap-3">
              Loved by Customers <Heart className="text-brand-500 fill-brand-500" />
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="card p-6">
                <div className="flex mb-3">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={14} className={s <= t.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />
                  ))}
                </div>
                <p className="text-gray-600 italic mb-4">"{t.text}"</p>
                <p className="font-semibold text-gray-800 text-sm">— {t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Instagram CTA ────────────────────────────────────── */}
      <section className="py-16 bg-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-tr from-amber-400 via-brand-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
            <Camera size={32} />
          </div>
          <h2 className="section-title mb-3">Follow Our Journey</h2>
          <p className="text-gray-500 mb-6">See behind the scenes, new drops & happy customers on Instagram!</p>
          <a
            href="https://www.instagram.com/palettaria"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            @palettaria on Instagram
          </a>
        </div>
      </section>
    </div>
  );
}


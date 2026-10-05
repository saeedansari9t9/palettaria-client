import { Share2, Heart, Palette, Sparkles, Moon, Globe, Flower } from 'lucide-react';
import logo from '../assets/logo.jpeg';
import aboutBg from '../assets/about2.png';

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <section 
        className="relative py-24 md:py-36 text-center text-white bg-cover bg-center bg-no-repeat overflow-hidden"
        style={{
          backgroundImage: `url(${aboutBg})`,
        }}
      >
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-black/40" />
        
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          {/* <img src={logo} alt="Palettaria Logo" className="w-24 h-24 mx-auto rounded-full object-cover shadow-brand mb-6 border-2 border-white/20" /> */}
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">About Palettaria</h1>
          <p className="text-xl text-gray-200 leading-relaxed">
            Where Imagination Meets Creation<br />
            Gifts · Clay · Calligraphy · Paint · Handmade Accessories
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="badge bg-brand-100 text-brand-700 mb-4 flex items-center gap-2 w-fit px-4 py-1.5">
                Our Story <Heart size={14} className="fill-brand-700" />
              </span>
              <h2 className="font-display text-3xl font-bold text-gray-900 mb-4">Started at 21 with a Dream</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Palettaria began as a passion project — a young artist at 21, armed with clay, paint, and an unshakable belief that handmade things carry a special kind of magic.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                From crafting clay badges and scarf pins to hand-painting Quranic ayaat on canvas, every piece is made with love and meticulous attention to detail.
              </p>
              <p className="text-gray-600 leading-relaxed flex items-center gap-2">
                Today, Palettaria delivers all over Pakistan <Globe size={18} className="text-brand-600" />, bringing handmade joy to hundreds of happy customers.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { n: '500+', l: 'Happy Customers' },
                { n: '8+',   l: 'Product Lines' },
                { n: '100%', l: 'Handmade' },
                { n: '5★',   l: 'Avg Rating' },
              ].map(s => (
                <div key={s.l} className="card p-5 text-center">
                  <div className="text-3xl font-bold gradient-text mb-1">{s.n}</div>
                  <div className="text-sm text-gray-500">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="section-title mb-10">What Makes Us Special</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: <Flower size={32} />, title: 'Made with Love', desc: 'Every piece is hand-sculpted, hand-painted and quality-checked before it reaches you.' },
              { icon: <Sparkles size={32} />, title: 'Fully Custom',    desc: 'Want a different colour, design, or personalised text? We love custom orders!' },
              { icon: <Moon size={32} />, title: 'Islamic Heart',   desc: 'Our Islamic collection honours faith — from Salah trackers to Quranic calligraphy.' },
            ].map(v => (
              <div key={v.title} className="card p-6 text-center group hover:bg-brand-50 transition-colors">
                <div className="text-brand-500 flex justify-center mb-4 group-hover:scale-110 transition-transform">{v.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{v.title}</h3>
                <p className="text-sm text-gray-500">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* CTA */}
      <section className="py-16 bg-brand-600 text-white text-center px-4">
        <h2 className="font-display text-3xl font-bold mb-3">Follow Our Journey</h2>
        <p className="text-brand-100 mb-6">See behind-the-scenes, new drops & happy customers every day!</p>
        <a
          href="https://www.instagram.com/palettaria"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-white text-brand-700 font-bold px-8 py-4 rounded-full hover:shadow-lg transition-all"
        >
          <Share2 size={20} /> @palettaria on Instagram
        </a>
      </section>
    </div>
  );
}

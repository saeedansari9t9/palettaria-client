import { Link } from 'react-router-dom';
import { Share2, Heart, MapPin, Mail, Phone, Globe } from 'lucide-react';
import logo from '../assets/logo-white.png';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img src={logo} alt="Palettaria Logo" className="w-10 h-10 rounded-full object-cover" />
              <span className="font-display text-xl font-bold text-white">Palettaria</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Where Imagination Meets Creation<br />
              Handmade with love — Clay · Calligraphy · Canvas
            </p>
            <a
              href="https://www.instagram.com/palettaria"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-brand-400 hover:text-brand-300 transition-colors"
            >
              <Share2 size={16} />
              @palettaria
            </a>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-white font-semibold mb-4">Shop</h3>
            <ul className="space-y-2 text-sm">
              {[
                ['Clay Art', '/shop?cat=Clay+Art'],
                ['Paintings', '/shop?cat=Paintings'],
                ['Islamic Art', '/shop?cat=Islamic+Art'],
                ['Custom Orders', '/contact'],
                ['New Arrivals', '/shop?badge=New'],
              ].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-brand-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="text-white font-semibold mb-4">Help</h3>
            <ul className="space-y-2 text-sm">
              {[
                ['About Us',        '/about'],
                ['Contact',         '/contact'],
                ['My Orders',       '/orders'],
                ['Shipping Policy', '/shipping'],
                ['Returns',         '/returns'],
              ].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-brand-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={15} className="text-brand-400 mt-0.5 shrink-0" />
                Delivery All Over Pakistan <Globe size={15} className="text-brand-400 mt-0.5 shrink-0" />
              </li>
              <li className="flex items-center gap-2">
                <Share2 size={15} className="text-brand-400 shrink-0" />
                <a href="https://www.instagram.com/palettaria" target="_blank" rel="noopener noreferrer" className="hover:text-brand-400">@palettaria</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={15} className="text-brand-400 shrink-0" />
                <a href="mailto:hello@palettaria.com" className="hover:text-brand-400">hello@palettaria.com</a>
              </li>
            </ul>

            {/* Payment */}
            <div className="mt-6">
              <p className="text-xs text-gray-500 mb-2">We Accept</p>
              <div className="flex flex-wrap gap-2">
                {['JazzCash', 'EasyPaisa', 'Bank Transfer', 'COD'].map(m => (
                  <span key={m} className="px-2 py-1 bg-gray-800 text-xs rounded-md text-gray-300">{m}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© 2026 Palettaria. All rights reserved. | palettaria.com</p>
          <p className="flex items-center gap-1">Made with <Heart size={12} className="text-brand-500 fill-brand-500" /> in Pakistan</p>
        </div>
      </div>
    </footer>
  );
}

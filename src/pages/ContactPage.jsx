import { useState } from 'react';
import { Share2, Mail, MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import contactBg from '../assets/about2.png';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const set = f => e => setForm(v => ({ ...v, [f]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.message) { toast.error('Please fill all fields'); return; }
    setSent(true);
    toast.success("Message sent! We\u2019ll reply soon \uD83D\uDC95");
  };

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div 
        className="relative py-28 md:py-40 text-center text-white bg-cover bg-center bg-no-repeat overflow-hidden mb-12"
        style={{
          backgroundImage: `url(${contactBg})`,
        }}
      >
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-black/30" />
        
        <div className="relative z-10">
          <h1 className="font-display text-4xl font-bold mb-2">Contact Us</h1>
          <p className="text-brand-100">Custom orders, questions, or just a hello? We'd love to hear from you!</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-2 gap-10">
          {/* Contact Info */}
          <div>
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-6">Reach Us</h2>
            <div className="space-y-4">
              {[
                {
                  icon: <Share2 size={22} className="text-brand-500" />,
                  title: 'Instagram (Best Way)',
                  val: '@palettaria',
                  href: 'https://www.instagram.com/palettaria',
                  sub: 'Fastest response — DM us!'
                },
                {
                  icon: <Mail size={22} className="text-brand-500" />,
                  title: 'Email',
                  val: 'hello@palettaria.com',
                  href: 'mailto:hello@palettaria.com',
                  sub: 'Usually replies within 24 hrs'
                },
                {
                  icon: <MessageCircle size={22} className="text-brand-500" />,
                  title: 'WhatsApp',
                  val: '0327-8282721',
                  href: 'https://wa.me/923278282721',
                  sub: 'Chat with us directly on WhatsApp'
                },
              ].map(c => (
                <a
                  key={c.title}
                  href={c.href}
                  target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 card p-4 hover:shadow-md hover:border-brand-200 transition-all group"
                >
                  <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-brand-100 transition-colors">
                    {c.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{c.title}</p>
                    <p className="text-brand-600 text-sm">{c.val}</p>
                    <p className="text-gray-500 text-xs">{c.sub}</p>
                  </div>
                </a>
              ))}
            </div>

            <div className="mt-8 card p-5 bg-brand-50 border-brand-200">
              <h3 className="font-semibold text-brand-800 mb-2">📦 Custom Orders</h3>
              <p className="text-sm text-brand-700 leading-relaxed">
                Want a personalised piece? Send us a DM on Instagram with your design idea, preferred colours, and size. We'll create something truly unique for you!
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="card p-6">
            {sent ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">💌</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Message Sent!</h3>
                <p className="text-gray-500">We'll get back to you as soon as possible.</p>
                <button onClick={() => { setSent(false); setForm({ name:'',email:'',subject:'',message:'' }); }} className="btn-primary mt-6">Send Another</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-semibold text-gray-900 text-lg mb-2">Send a Message</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Name *</label>
                    <input className="input" placeholder="Your name" value={form.name} onChange={set('name')} required />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input className="input" type="email" placeholder="email@example.com" value={form.email} onChange={set('email')} />
                  </div>
                </div>
                <div>
                  <label className="label">Subject</label>
                  <input className="input" placeholder="e.g. Custom order inquiry" value={form.subject} onChange={set('subject')} />
                </div>
                <div>
                  <label className="label">Message *</label>
                  <textarea className="input resize-none h-32" placeholder="Tell us about your order or question..." value={form.message} onChange={set('message')} required />
                </div>
                <button type="submit" className="btn-primary w-full justify-center py-3.5">
                  <Send size={18} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

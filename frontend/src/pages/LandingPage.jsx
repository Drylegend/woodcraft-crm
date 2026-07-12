import { Link } from 'react-router-dom'

const services = [
  {
    title: 'Modular Kitchen',
    description: 'Custom cabinets, space-saving accessories, granite/quartz countertops, and sleek finishes.',
    icon: 'countertops',
  },
  {
    title: 'Wardrobes',
    description: 'Bespoke sliding and open-door wardrobes tailored to your bedroom layout and storage needs.',
    icon: 'wardrobe',
  },
  {
    title: 'TV Units',
    description: 'Premium wood finishes, floating shelves, and back-lit panels to anchor your living room.',
    icon: 'tv',
  },
  {
    title: 'Office Furniture',
    description: 'Ergonomic workstations, executive desks, conference tables, and custom shelving.',
    icon: 'desk',
  },
  {
    title: 'Doors & Frames',
    description: 'Solid teak wood doors, flush doors, and robust timber frames crafted to last generations.',
    icon: 'door_front',
  },
  {
    title: 'Renovation Work',
    description: 'Complete home woodwork redesigns, wooden flooring, ceiling panelling, and refurbishments.',
    icon: 'handyman',
  },
]

const galleryImages = [
  {
    title: 'Walnut Kitchen Island',
    category: 'Modular Kitchen',
    url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Minimalist Wardrobe',
    category: 'Wardrobe',
    url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Floating Oak TV Console',
    category: 'TV Unit',
    url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=600&q=80',
  },
]

const testimonials = [
  {
    quote: 'The craftsmanship on our modular kitchen is outstanding. Antigravity and the WoodCraft team matched our specifications perfectly.',
    author: 'Rajesh Nair',
    role: 'Homeowner, Bangalore',
  },
  {
    quote: 'Excellent service and timely delivery. The solid wood doors they built are absolute masterpieces.',
    author: 'Sunita Sharma',
    role: 'Villa Owner, Whitefield',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-on-background font-[var(--font-body)]">
      {/* Navbar Header */}
      <header className="sticky top-0 z-40 bg-surface border-b-2 border-outline-variant px-4 md:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[26px]">carpenter</span>
            <span className="font-[var(--font-headline)] text-[22px] font-bold text-primary tracking-tight">
              WoodCraft CRM
            </span>
          </div>
          <div className="flex gap-3">
            <Link
              to="/track"
              className="text-primary hover:bg-surface-container px-4 py-2.5 rounded-xl text-[13px] font-semibold tracking-wide transition-colors"
            >
              Track Request
            </Link>
            <Link
              to="/quote"
              className="deep-wood-btn px-5 py-2.5 rounded-xl text-[13px] font-semibold tracking-wide flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">edit_note</span>
              Get Quote
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-4 py-16 md:py-24 bg-gradient-to-b from-surface to-background text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto animate-slide-up">
          <span className="font-[var(--font-label)] text-[11px] font-bold uppercase tracking-[0.2em] text-tertiary mb-3 block">
            Premium Handcrafted Carpentry
          </span>
          <h1 className="font-[var(--font-headline)] text-[36px] md:text-[54px] font-bold text-primary leading-tight mb-6">
            Bespoke Woodwork, Built for Generations
          </h1>
          <p className="text-[16px] md:text-[18px] text-on-surface-variant max-w-2xl mx-auto mb-10 leading-relaxed">
            We design, craft, and install premium custom modular kitchens, wardrobes, and furniture with digital precision and master-level execution.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/quote"
              className="w-full sm:w-auto h-14 px-8 deep-wood-btn rounded-xl font-[var(--font-label)] text-[15px] font-bold tracking-wider flex items-center justify-center gap-2"
            >
              Request a Custom Quote
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </Link>
            <Link
              to="/track"
              className="w-full sm:w-auto h-14 px-8 border-2 border-outline text-primary rounded-xl font-[var(--font-label)] text-[15px] font-bold tracking-wider flex items-center justify-center hover:bg-surface-container transition-colors"
            >
              Track Existing Request
            </Link>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="font-[var(--font-headline)] text-[28px] md:text-[36px] font-semibold text-primary mb-3">
            Our Carpentry Services
          </h2>
          <p className="text-on-surface-variant max-w-lg mx-auto">
            From design to final install, we handle everything with premium wood selection and master-craft techniques.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((svc, i) => (
            <div
              key={svc.title}
              style={{ animationDelay: `${i * 100}ms` }}
              className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-[var(--shadow-soft)] transition-all hover:scale-[1.02] hover:shadow-[var(--shadow-deep)] animate-slide-up"
            >
              <div className="w-12 h-12 rounded-lg bg-primary-container/10 flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[26px] text-primary">{svc.icon}</span>
              </div>
              <h3 className="font-[var(--font-headline)] text-[18px] font-semibold text-primary mb-2">
                {svc.title}
              </h3>
              <p className="text-[14px] text-on-surface-variant leading-relaxed">
                {svc.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery Section */}
      <section className="bg-surface-container-low py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-[var(--font-headline)] text-[28px] md:text-[36px] font-semibold text-primary mb-3">
              Craftsmanship Gallery
            </h2>
            <p className="text-on-surface-variant max-w-lg mx-auto">
              Real snapshots of modular furniture and solid timber designs built in our studio.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {galleryImages.map((img) => (
              <div
                key={img.title}
                className="group relative rounded-xl border border-outline-variant overflow-hidden shadow-[var(--shadow-soft)] bg-surface-container-lowest"
              >
                <div className="h-64 overflow-hidden relative">
                  <img
                    src={img.url}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                    <div>
                      <span className="text-[11px] font-bold text-gold uppercase tracking-[0.1em] mb-1 block">
                        {img.category}
                      </span>
                      <h4 className="text-white font-semibold text-[16px]">{img.title}</h4>
                    </div>
                  </div>
                </div>
                <div className="p-4 md:hidden">
                  <span className="text-[10px] font-bold text-tertiary uppercase tracking-wider block">{img.category}</span>
                  <h4 className="font-semibold text-[14px] text-primary">{img.title}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="font-[var(--font-headline)] text-[28px] md:text-[36px] font-semibold text-primary mb-2">
            What Our Clients Say
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((t) => (
            <div key={t.author} className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/60 relative">
              <span className="material-symbols-outlined text-[48px] text-primary/10 absolute right-4 top-4 select-none">
                format_quote
              </span>
              <p className="text-[14px] italic text-on-surface-variant mb-4 leading-relaxed relative z-10">
                "{t.quote}"
              </p>
              <div className="flex flex-col">
                <span className="font-semibold text-primary text-[14px]">{t.author}</span>
                <span className="text-[12px] text-on-surface-variant">{t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-on-primary py-12 px-4 border-t-2 border-primary-container">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[28px] text-gold">carpenter</span>
            <span className="font-[var(--font-headline)] text-[20px] font-bold tracking-tight">WoodCraft</span>
          </div>
          <div className="flex gap-6 text-[14px]">
            <Link to="/quote" className="hover:text-gold transition-colors">Request Quote</Link>
            <Link to="/track" className="hover:text-gold transition-colors">Track Request</Link>
            <Link to="/login" className="hover:text-gold transition-colors">Portal LogIn</Link>
          </div>
          <p className="text-[12px] text-primary-fixed-dim/60">
            &copy; {new Date().getFullYear()} WoodCraft CRM. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

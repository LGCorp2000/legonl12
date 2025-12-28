import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

interface Collection {
  id: string;
  titleKey: string;
  descKey: string;
  image: string;
  themeId?: string;
}

const collections: Collection[] = [
  {
    id: '1',
    titleKey: 'home.collections.architecture',
    descKey: 'home.collections.architectureDesc',
    image: '/legarch.png',
    themeId: '340b97c6-9040-4eb9-a1e3-56938257b7e6',
  },
  {
    id: '2',
    titleKey: 'home.collections.starWars',
    descKey: 'home.collections.starWarsDesc',
    image: '/legosw.jpg',
    themeId: '17ce60b2-1b7d-4b31-be0e-3fbaeee57bb9',
  },
  {
    id: '3',
    titleKey: 'home.collections.minecraft',
    descKey: 'home.collections.minecraftDesc',
    image: '/legomc.png',
    themeId: '0eece039-7e7a-43f1-b374-ab7d03f3ee60',
  },
];

export function FeaturedCollections() {
  const { t } = useLanguage();
  const { ref: headerRef, isRevealed: headerRevealed } = useRevealOnScroll<HTMLDivElement>();
  const { ref: gridRef, isRevealed: gridRevealed } = useRevealOnScroll<HTMLDivElement>({
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px',
  });

  return (
    <section className="py-12 md:py-24 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, #D01012 1px, transparent 0)`,
        backgroundSize: '32px 32px'
      }} />

      <div className="max-w-7xl mx-auto relative">
        <div
          ref={headerRef}
          className={`text-center mb-8 md:mb-14 px-4 reveal-on-scroll ${headerRevealed ? 'revealed' : ''}`}
        >
          <h2 className="hero-text text-3xl md:text-5xl lg:text-6xl text-gray-900 mb-3 md:mb-5 tracking-tight">
            {t('home.featuredCollections')}
          </h2>
          <p className="text-base md:text-xl text-gray-500 font-medium max-w-2xl mx-auto">
            {t('home.featuredCollectionsDesc')}
          </p>
        </div>

        <div
          ref={gridRef}
          className={`flex md:grid md:grid-cols-3 gap-4 md:gap-8 overflow-x-auto md:overflow-visible px-4 pb-4 md:pb-0 snap-x snap-mandatory scrollbar-hide stagger-children ${gridRevealed ? 'revealed' : ''}`}
        >
          {collections.map((collection) => (
            <Link
              key={collection.id}
              to={`/products?themes=${collection.themeId}`}
              className="group relative overflow-hidden rounded-2xl md:rounded-3xl luxury-shadow-lg hover:luxury-shadow-xl transition-all duration-500 flex-shrink-0 w-[300px] md:w-auto snap-start transform hover:scale-[1.02]"
            >
              <div className="aspect-[4/3] relative overflow-hidden">
                <img
                  src={collection.image}
                  alt={t(collection.titleKey)}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                <div className="absolute inset-0 bg-[#D01012]/0 group-hover:bg-[#D01012]/10 transition-colors duration-500" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-7 text-white">
                <h3 className="hero-text text-xl md:text-2xl lg:text-3xl mb-2 md:mb-3 group-hover:text-[#FFD700] transition-colors duration-300">
                  {t(collection.titleKey)}
                </h3>
                <p className="text-sm md:text-base text-white/80 mb-3 md:mb-4 line-clamp-2 font-medium">
                  {t(collection.descKey)}
                </p>
                <div className="flex items-center text-sm md:text-base font-bold tracking-wide">
                  <span className="relative">
                    {t('home.exploreCollection')}
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#FFD700] group-hover:w-full transition-all duration-300" />
                  </span>
                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

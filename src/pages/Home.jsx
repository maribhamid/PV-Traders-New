import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';
import { motion } from 'framer-motion';
import { useProducts } from '../hooks/useProducts';
import { useSiteContent } from '../hooks/useSiteContent';
import ProductCard from '../components/ProductCard';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

export const Home = ({ onProductAdded }) => {
  const { products } = useProducts();
  const { siteContent } = useSiteContent();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Compute all unique categories from products
  const categories = useMemo(() => {
    return ['All', ...new Set(products.map((product) => product.category))];
  }, [products]);

  // Filter products for the main collection grid
  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      return selectedCategory === 'All' || product.category === selectedCategory;
    });
  }, [selectedCategory, products]);

  // Filter Latest Arrivals
  const latestProducts = useMemo(() => {
    return products.filter((product) => product.latest);
  }, [products]);

  // Filter Best Sellers
  const bestSellerProducts = useMemo(() => {
    return products.filter((product) => product.bestSeller);
  }, [products]);

  // Filter Price Drops / Sale products
  const onSaleProducts = useMemo(() => {
    return products.filter((product) => product.onSale);
  }, [products]);

  // Define multi-slides content
  const heroSlides = useMemo(() => {
    return [
      {
        eyebrow: "A considered home",
        heading: siteContent.hero.heading || "Honest Craftsmanship & Quiet Forms",
        subtitle: siteContent.hero.subtitle || "A collection of furniture designed to bring balance and warmth to your daily living spaces.",
        bgImage: siteContent.hero.bgImage || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80",
        btnText: siteContent.hero.btnText || "SHOP COLLECTION",
        btnLink: "/shop"
      },
      {
        eyebrow: "PV Traders Signature",
        heading: "Artisanal Comfort For Every Room",
        subtitle: "Upholstered in heavy-weight textured bouclé fabrics, built over kiln-dried teakwood frames.",
        bgImage: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1600&q=80",
        btnText: "EXPLORE SOFAS",
        btnLink: "/shop?category=Sofas"
      },
      {
        eyebrow: "Timeless Ergonomics",
        heading: "Understated Dining & Study Desks",
        subtitle: "Clean architectural geometries made from sustainable white oak timbers.",
        bgImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
        btnText: "EXPLORE TABLES",
        btnLink: "/shop?category=Tables"
      },
      {
        eyebrow: "Exclusive Reductions",
        heading: "Seasonal Price Drop",
        subtitle: "Limited-time savings on our signature hand-crafted items, while catalog stock lasts.",
        bgImage: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1600&q=80",
        btnText: "SHOP THE SALE",
        btnLink: "/sale"
      }
    ];
  }, [siteContent]);

  // Framer Motion Animation Settings
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <div className="home-page-container">
      {/* Editorial Swiper Hero Section */}
      <section className="hero-section-slider" style={{ position: 'relative' }}>
        <Swiper
          modules={[Navigation, Pagination, Autoplay, EffectFade]}
          effect="fade"
          speed={900}
          autoplay={{ delay: 6000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation
          onSlideChange={(swiper) => setActiveSlideIndex(swiper.activeIndex)}
          className="hero-swiper"
        >
          {heroSlides.map((slide, idx) => (
            <SwiperSlide key={idx}>
              <div 
                className="hero-slide-bg" 
                style={{ backgroundImage: `url(${slide.bgImage})` }}
              >
                <div className="hero-copy">
                  {activeSlideIndex === idx && (
                    <motion.div
                      key={activeSlideIndex}
                      initial="hidden"
                      animate="visible"
                      variants={containerVariants}
                    >
                      <motion.p variants={itemVariants} className="eyebrow">
                        {slide.eyebrow}
                      </motion.p>
                      
                      <motion.h1 variants={itemVariants}>
                        {slide.heading}
                      </motion.h1>
                      
                      <motion.p variants={itemVariants} style={{ fontSize: '15px', lineHeight: '1.7', maxWidth: '430px' }}>
                        {slide.subtitle}
                      </motion.p>
                      
                      <motion.div variants={itemVariants}>
                        <Link className="dark-button" to={slide.btnLink}>
                          {slide.btnText}
                          <ArrowRight size={16} />
                        </Link>
                      </motion.div>
                    </motion.div>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Sale Strip Banner */}
      <section className="sale-strip">
        <div>
          <p className="eyebrow">Limited time</p>
          <h2>{siteContent.saleBanner.title}</h2>
        </div>
        <p>{siteContent.saleBanner.description}</p>
        <Link className="text-link" to="/shop">
          {siteContent.saleBanner.btnText || 'SHOP SALE'}
          <ArrowRight size={15} />
        </Link>
      </section>

      {/* The Edit: Featured Products Catalog Grid */}
      <section className="collection" id="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The edit</p>
            <h2>Made to be lived with.</h2>
          </div>
          <p>Quiet forms, honest materials, and pieces that become part of your everyday.</p>
        </div>
        
        <div className="collection-toolbar">
          <div className="category-list">
            {categories.map((item) => (
              <button 
                className={selectedCategory === item ? 'active' : ''} 
                key={item} 
                onClick={() => setSelectedCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <span>{visibleProducts.length} pieces</span>
        </div>

        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          spaceBetween={24}
          slidesPerView={1.2}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          breakpoints={{
            480: { slidesPerView: 2, spaceBetween: 16 },
            768: { slidesPerView: 3, spaceBetween: 24 },
            1024: { slidesPerView: 4, spaceBetween: 30 }
          }}
          className="products-swiper"
        >
          {visibleProducts.map((product) => (
            <SwiperSlide key={product.id}>
              <ProductCard 
                product={product} 
                onProductAdded={onProductAdded} 
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Latest Arrivals Section */}
      {latestProducts.length > 0 && (
        <section className="latest-arrivals-section" id="latest-arrivals">
          <div className="section-heading">
            <div>
              <p className="eyebrow">New releases</p>
              <h2>Latest Arrivals</h2>
            </div>
            <p>Discover the newest additions to our collection, bringing contemporary details and premium timber grains into your spaces.</p>
          </div>
          
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={24}
            slidesPerView={1.2}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            breakpoints={{
              480: { slidesPerView: 2, spaceBetween: 16 },
              768: { slidesPerView: 3, spaceBetween: 24 },
              1024: { slidesPerView: 4, spaceBetween: 30 }
            }}
            className="products-swiper"
          >
            {latestProducts.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductCard 
                  product={product} 
                  onProductAdded={onProductAdded} 
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}

      {/* Best Sellers Section */}
      {bestSellerProducts.length > 0 && (
        <section className="best-sellers-section" id="best-sellers">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Popular choices</p>
              <h2>Best Sellers</h2>
            </div>
            <p>Our most coveted, design-forward classics, favored for their ergonomic comfort and architectural forms.</p>
          </div>
          
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={24}
            slidesPerView={1.2}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            breakpoints={{
              480: { slidesPerView: 2, spaceBetween: 16 },
              768: { slidesPerView: 3, spaceBetween: 24 },
              1024: { slidesPerView: 4, spaceBetween: 30 }
            }}
            className="products-swiper"
          >
            {bestSellerProducts.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductCard 
                  product={product} 
                  onProductAdded={onProductAdded} 
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}

      {/* Price Drops Section */}
      {onSaleProducts.length > 0 && (
        <section className="price-drops-section" id="price-drops">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Limited offers</p>
              <h2>Seasonal Price Drops</h2>
            </div>
            <p>Take advantage of our limited-time seasonal markdowns on handcrafted minimalist furniture.</p>
          </div>
          
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={24}
            slidesPerView={1.2}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            breakpoints={{
              480: { slidesPerView: 2, spaceBetween: 16 },
              768: { slidesPerView: 3, spaceBetween: 24 },
              1024: { slidesPerView: 4, spaceBetween: 30 }
            }}
            className="products-swiper"
          >
            {onSaleProducts.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductCard 
                  product={product} 
                  onProductAdded={onProductAdded} 
                />
              </SwiperSlide>
            ))}
          </Swiper>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
            <Link className="dark-button" to="/sale" style={{ background: 'transparent', color: 'var(--ink)', border: '1px solid var(--ink)' }}>
              Shop All Sale Items
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Brand Story Showcase */}
      <section className="story" id="story">
        <img 
          src={siteContent.brandStory.image || 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80'} 
          alt="A calm, warm-toned interior design mockup" 
        />
        <div>
          <p className="eyebrow">The PV Traders way</p>
          <h2>{siteContent.brandStory.heading}</h2>
          <p>{siteContent.brandStory.text1}</p>
          <p>{siteContent.brandStory.text2}</p>
          <Link className="text-link" to="/shop">
            Discover our materials <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;

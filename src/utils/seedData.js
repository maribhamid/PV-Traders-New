/**
 * Realistic seed data for the Premium Furniture Brand E-Commerce website
 */

export const INITIAL_PRODUCTS = [
  {
    id: "prod-001",
    name: "Luna Lounge Chair",
    slug: "luna-lounge-chair",
    category: "Chairs",
    description: "The Luna Lounge Chair combines organic curves with timeless materials. Designed for long afternoons, it features a hand-shaped solid oak frame and an ultra-soft premium bouclé fabric upholstery that naturally resists wear.",
    price: 24999,
    salePrice: 19999,
    images: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80"
    ],
    featured: true,
    latest: true,
    bestSeller: false,
    onSale: true,
    salePercentage: 20,
    stock: 8,
    colors: ["Off-White Bouclé", "Charcoal Gray", "Oatmeal"],
    dimensions: { width: "78 cm", height: "85 cm", depth: "80 cm" },
    material: "Solid White Oak, Bouclé Fabric",
    careInstructions: "Vacuum regularly using a soft brush attachment. Blot spills immediately with a clean, dry, lint-free cloth.",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-002",
    name: "Haven Sectional Sofa",
    slug: "haven-sectional-sofa",
    category: "Sofas",
    description: "Generous in scale and sink-in comfortable, the Haven Sectional Sofa is our signature statement piece. Crafted with down-filled cushions and wrapped in an elegant sage velvet linen, it offers modular flexibility for modern living.",
    price: 124999,
    salePrice: 99999,
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=800&q=80"
    ],
    featured: true,
    latest: false,
    bestSeller: true,
    onSale: true,
    salePercentage: 20,
    stock: 3,
    colors: ["Sage Velvet", "Sand Linen", "Slate Gray"],
    dimensions: { width: "260 cm", height: "82 cm", depth: "160 cm" },
    material: "Engineered Hardwood Frame, Feather-Down Blend, Sage Velvet Upholstery",
    careInstructions: "Fluff cushions regularly to maintain shape. Professional upholstery cleaning recommended for liquid stains.",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-003",
    name: "Oak Coffee Table",
    slug: "oak-coffee-table",
    category: "Tables",
    description: "A masterclass in minimal geometry. The Oak Coffee Table features a thick, solid European oak top supported by architectural circular legs. Treated with a clear matte oil to showcase the wood's natural grain pattern.",
    price: 34999,
    salePrice: 34999,
    images: [
      "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80"
    ],
    featured: true,
    latest: false,
    bestSeller: false,
    onSale: false,
    salePercentage: 0,
    stock: 12,
    colors: ["Natural Matte Oak", "Smoked Dark Oak"],
    dimensions: { width: "110 cm", height: "38 cm", depth: "110 cm" },
    material: "100% Solid European White Oak",
    careInstructions: "Avoid direct contact with hot items (use coasters). Wipe clean with a damp cloth and buff dry with a microfiber sheet.",
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-004",
    name: "Bauhaus Floating Bed",
    slug: "bauhaus-floating-bed",
    category: "Beds",
    description: "Elevate your bedroom with the illusion of weightless sleep. The Bauhaus Bed features a recessed steel base that gives the solid walnut frame a floating aesthetic. Integrated headboard ledge functions as a sleek shelf.",
    price: 84999,
    salePrice: 74999,
    images: [
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: true,
    bestSeller: false,
    onSale: true,
    salePercentage: 12,
    stock: 5,
    colors: ["American Walnut", "Natural Ash"],
    dimensions: { width: "190 cm", height: "95 cm", depth: "215 cm" },
    material: "FSC Solid Walnut, Steel Supports",
    careInstructions: "Dust regularly. To restore the wood shine, apply a specialized wood wax once a year.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-005",
    name: "Nordic Oak Sideboard",
    slug: "nordic-oak-sideboard",
    category: "Storage",
    description: "Clean lines and functional storage make this sideboard a vital addition to your dining or living room. Features soft-closing slatted cabinet doors that slide open smoothly to reveal adjustable interior oak shelves.",
    price: 64999,
    salePrice: 59999,
    images: [
      "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: true,
    onSale: true,
    salePercentage: 8,
    stock: 6,
    colors: ["Natural Oak", "Ebony Stained Oak"],
    dimensions: { width: "160 cm", height: "72 cm", depth: "45 cm" },
    material: "Solid Oak Frame, Oak Veneer Panels",
    careInstructions: "Wipe with a soft dry cloth. Do not use chemical household cleaners or abrasive materials.",
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-006",
    name: "Travertine Table Lamp",
    slug: "travertine-table-lamp",
    category: "Lighting",
    description: "Carved from a solid block of ivory travertine stone, this lamp brings natural textures and sculptural form to bedside tables and consoles. Emits a warm, diffused, ambient glow through an raw linen drum shade.",
    price: 12999,
    salePrice: 12999,
    images: [
      "https://images.unsplash.com/photo-1542728929-14a356c5144e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: true,
    bestSeller: false,
    onSale: false,
    salePercentage: 0,
    stock: 25,
    colors: ["Classic Travertine"],
    dimensions: { width: "30 cm", height: "55 cm", depth: "30 cm" },
    material: "Honed Cream Travertine Stone, Raw Linen Shade",
    careInstructions: "Dust shade lightly with dry feather duster. Wipe travertine stone base with soft dry cloth.",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-007",
    name: "Stella Velvet Accent Chair",
    slug: "stella-velvet-accent-chair",
    category: "Chairs",
    description: "Make a striking statement with Stella. A curved bucket chair with sleek brass-capped iron legs. Wrapped in ultra-plush velvet upholstery that brings instant mid-century elegance to any living room corner.",
    price: 18999,
    salePrice: 16999,
    images: [
      "https://images.unsplash.com/photo-1501501175255-497794014d88?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: true,
    onSale: true,
    salePercentage: 10,
    stock: 14,
    colors: ["Forest Green Velvet", "Royal Blue Velvet", "Blush Pink"],
    dimensions: { width: "72 cm", height: "80 cm", depth: "75 cm" },
    material: "Velvet Upholstery, Iron Base with Brass Caps",
    careInstructions: "Steam lightly to remove velvet pressure marks. Blot stains immediately with warm water.",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-008",
    name: "Chesterfield Leather Sofa",
    slug: "chesterfield-leather-sofa",
    category: "Sofas",
    description: "An undisputed classic updated for contemporary homes. Features traditional deep button tufting, high rolled armrests, and full-grain aniline leather that will develop a rich vintage patina over years of use.",
    price: 149999,
    salePrice: 149999,
    images: [
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80"
    ],
    featured: true,
    latest: false,
    bestSeller: false,
    onSale: false,
    salePercentage: 0,
    stock: 2,
    colors: ["Cognac Brown", "Oxblood Red", "Classic Black"],
    dimensions: { width: "220 cm", height: "76 cm", depth: "95 cm" },
    material: "Solid Pine Frame, Full-Grain Aniline Leather",
    careInstructions: "Apply leather conditioner once every six months. Protect from direct heat sources and sun exposure.",
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-009",
    name: "Travertine Dining Table",
    slug: "travertine-dining-table",
    category: "Tables",
    description: "A sculptural focal point for your dining room. This table features a large, double-thick oval travertine stone tabletop supported by two massive column pedestal legs. Comfortably seats six to eight guests.",
    price: 119999,
    salePrice: 109999,
    images: [
      "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=800&q=80"
    ],
    featured: true,
    latest: true,
    bestSeller: false,
    onSale: true,
    salePercentage: 8,
    stock: 4,
    colors: ["Honed Cream Travertine"],
    dimensions: { width: "200 cm", height: "75 cm", depth: "100 cm" },
    material: "Honed Cream Travertine Stone",
    careInstructions: "Seal surface yearly. Wipe liquid spills immediately to prevent staining on natural stone pores.",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-010",
    name: "Minimalist Platform Bed",
    slug: "minimalist-platform-bed",
    category: "Beds",
    description: "Pure simplicity. Constructed from premium solid oak planks, this platform bed features clean right angles and a low profile. Designed with sturdy wooden slats that eliminate the need for a box spring.",
    price: 49999,
    salePrice: 44999,
    images: [
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: true,
    onSale: true,
    salePercentage: 10,
    stock: 9,
    colors: ["Natural White Oak", "Warm Cherry"],
    dimensions: { width: "160 cm", height: "30 cm", depth: "205 cm" },
    material: "Solid North American Oak Wood",
    careInstructions: "Dust regularly. Damp wipe when required and dry immediately. Never expose to stagnant dampness.",
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-011",
    name: "Arch Display Cabinet",
    slug: "arch-display-cabinet",
    category: "Storage",
    description: "An elegant, arched storage cabinet that acts as a showcase window for your treasured objects. Features powder-coated charcoal metal frame arches, fluted glass window doors, and built-in dimmable spotlighting.",
    price: 79999,
    salePrice: 79999,
    images: [
      "https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: false,
    onSale: false,
    salePercentage: 0,
    stock: 6,
    colors: ["Carbon Black Iron", "Brushed Brass Steel"],
    dimensions: { width: "90 cm", height: "185 cm", depth: "40 cm" },
    material: "Powder-Coated Steel, Fluted Glass",
    careInstructions: "Clean glass panels with standard glass cleaner. Wipe metal frames with a dry microfiber cloth.",
    createdAt: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-012",
    name: "Brass Arch Floor Lamp",
    slug: "brass-arch-floor-lamp",
    category: "Lighting",
    description: "With its sweeping overhead reach and warm brushed brass plating, this lamp anchors reading nooks and seating clusters perfectly. Weighted base in black Nero Marquina marble prevents tipping.",
    price: 15999,
    salePrice: 13999,
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: true,
    onSale: true,
    salePercentage: 12,
    stock: 15,
    colors: ["Brushed Antique Brass"],
    dimensions: { width: "150 cm", height: "205 cm", depth: "45 cm" },
    material: "Stainless Steel, Marble Base, Brushed Brass Coating",
    careInstructions: "Wipe clean with dry rag. Avoid polishing agents that might damage the protective lacquer coating.",
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-013",
    name: "Minimalist Oak Stool",
    slug: "minimalist-oak-stool",
    category: "Chairs",
    description: "A compact, highly versatile accent stool. Works perfectly as a side seat, nightstand, or a plant stand. Features beautifully visible timber joints and a dished seat for ergonomic comfort.",
    price: 8999,
    salePrice: 8999,
    images: [
      "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: false,
    onSale: false,
    salePercentage: 0,
    stock: 20,
    colors: ["Raw Light Oak", "Charcoal Stained Stool"],
    dimensions: { width: "35 cm", height: "45 cm", depth: "35 cm" },
    material: "Solid European Ash Wood",
    careInstructions: "Dust regularly. Wipe spills immediately with damp lint cloth.",
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-014",
    name: "Terra Oak Side Table",
    slug: "terra-oak-side-table",
    category: "Tables",
    description: "The Terra Side Table brings organic wood warmth to the side of any lounge chair. Designed with two levels of shelves for displaying books and art magazines. Features soft cylindrical leg posts.",
    price: 14999,
    salePrice: 12999,
    images: [
      "https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=800&q=80"
    ],
    featured: true,
    latest: false,
    bestSeller: true,
    onSale: true,
    salePercentage: 13,
    stock: 18,
    colors: ["Warm Oak", "Ebony Stain"],
    dimensions: { width: "45 cm", height: "55 cm", depth: "45 cm" },
    material: "Solid White Oak, Oak Veneer Board",
    careInstructions: "Use trivets and coasters. Clean with wood-safe cleaner once a month.",
    createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-015",
    name: "Globe Pendant Light",
    slug: "globe-pendant-light",
    category: "Lighting",
    description: "Add timeless mid-century aesthetic above your kitchen island or dining table. Features a hand-blown milk glass sphere suspended from an adjustable cord with a premium brass ceiling canopy.",
    price: 9999,
    salePrice: 7999,
    images: [
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: true,
    bestSeller: false,
    onSale: true,
    salePercentage: 20,
    stock: 30,
    colors: ["Polished Brass", "Matte Black Steel"],
    dimensions: { width: "25 cm", height: "120 cm", depth: "25 cm" },
    material: "Hand-Blown Glass, Solid Brass Fittings",
    careInstructions: "Turn off power before dusting glass sphere. Wipe glass with damp microfiber cloth.",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-016",
    name: "Loft Boucle Loveseat",
    slug: "loft-boucle-loveseat",
    category: "Sofas",
    description: "Compact size with maximum designer impact. The Loft Loveseat features high density block foam padding wrapped in dense cream bouclé wool, providing a cozy snuggle spot for smaller urban spaces.",
    price: 49999,
    salePrice: 49999,
    images: [
      "https://images.unsplash.com/photo-1634712282287-14ed57b9cc67?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: false,
    onSale: false,
    salePercentage: 0,
    stock: 4,
    colors: ["Cream Bouclé", "Clay Pink Bouclé"],
    dimensions: { width: "155 cm", height: "70 cm", depth: "85 cm" },
    material: "Birchwood Core frame, High-density Foam, Bouclé upholstery",
    careInstructions: "Vacuum with soft attachment. Spray with stain shield protector periodically.",
    createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-017",
    name: "Floating Wall Shelves",
    slug: "floating-wall-shelves",
    category: "Storage",
    description: "Display books, frames, and artwork elegantly. These floating shelves feature custom internal hardware that conceals wall brackets, creating clean floating lines on your wall. Sold as a set of three.",
    price: 5999,
    salePrice: 4999,
    images: [
      "https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: false,
    onSale: true,
    salePercentage: 16,
    stock: 40,
    colors: ["Walnut", "Matte White", "Natural Oak"],
    dimensions: { width: "80 cm", height: "5 cm", depth: "20 cm" },
    material: "Engineered wood with Solid Wood Veneer veneer",
    careInstructions: "Wipe with dry rag. Load max 10kg per shelf with secure drywall anchors.",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-018",
    name: "Nordic Armchair",
    slug: "nordic-armchair",
    category: "Chairs",
    description: "A Scandinavian classic. Features steam-bent light beechwood armrests combined with structured charcoal weave cushions. High backrest angle provides superb lumbar comfort.",
    price: 15999,
    salePrice: 15999,
    images: [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: false,
    bestSeller: false,
    onSale: false,
    salePercentage: 0,
    stock: 12,
    colors: ["Charcoal Weave", "Muted Yellow Tweed"],
    dimensions: { width: "70 cm", height: "92 cm", depth: "82 cm" },
    material: "Lacquered Beechwood Frame, Wool Weave Cushions",
    careInstructions: "Rotate cushions regularly. Clean stains using a damp towel and dry thoroughly.",
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-019",
    name: "Linear Desk",
    slug: "linear-desk",
    category: "Tables",
    description: "Improve your home office productivity. The Linear Desk features a clean workspace made of solid ash, equipped with two soft-close drawers and an integrated cable management slot along the rear edge.",
    price: 39999,
    salePrice: 34999,
    images: [
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80"
    ],
    featured: false,
    latest: true,
    bestSeller: false,
    onSale: true,
    salePercentage: 12,
    stock: 7,
    colors: ["Natural Light Ash", "Black Stained Ash"],
    dimensions: { width: "130 cm", height: "74 cm", depth: "60 cm" },
    material: "FSC Solid Ash Wood",
    careInstructions: "Dust weekly. Wipe coffee spills immediately. Do not place in direct warm vent pathways.",
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prod-020",
    name: "Canopy Bed Frame",
    slug: "canopy-bed-frame",
    category: "Beds",
    description: "Make the bed a beautiful modern focal point. Features a tall, clean structural canopy frame made of sand-coated matte black iron. Suitable for high ceiling bedrooms.",
    price: 89999,
    salePrice: 89999,
    images: [
      "https://images.unsplash.com/photo-1582582624425-e176d1163685?auto=format&fit=crop&w=800&q=80"
    ],
    featured: true,
    latest: false,
    bestSeller: false,
    onSale: false,
    salePercentage: 0,
    stock: 3,
    colors: ["Matte Charcoal Black", "Satin Gold Finish"],
    dimensions: { width: "190 cm", height: "210 cm", depth: "215 cm" },
    material: "Powder-coated Iron frame, Pine wood support slats",
    careInstructions: "Wipe canopy columns with damp microfiber rag. Avoid high load on canopy top rails.",
    createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const INITIAL_CONTENT = {
  hero: {
    heading: "Furniture Designed for Modern Living.",
    subtitle: "Thoughtfully designed pieces for spaces that feel like home. Crafted with premium materials to elevate your daily environment.",
    btnText: "SHOP COLLECTION",
    btnLink: "/shop",
    bgImage: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80"
  },
  saleBanner: {
    title: "SUMMER SALE",
    subtitle: "Up to 40% OFF",
    description: "Transform your living space with selected modern classics, crafted for durability.",
    btnText: "SHOP SALE",
    btnLink: "/sale"
  },
  brandStory: {
    heading: "Timeless Quality, Thoughtful Detail",
    text1: "At PV Traders, we believe a home should be a sanctuary of calm. That is why we collaborate with leading designers to create furniture that balances classic geometries with modern ergonomics.",
    text2: "Every piece we make is constructed from sustainably harvested timber and premium upholstery. From solid oak coffee tables to heavy-weight bouclé lounge chairs, our products are built to last.",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80"
  },
  testimonials: [
    {
      id: "t-1",
      name: "Marcus V.",
      role: "Architect, Copenhagen",
      text: "The Luna Lounge Chair is a stellar piece of craftsmanship. The oak frame joins are perfectly aligned, and the bouclé fabric has held up beautifully to daily use in my studio.",
      rating: 5
    },
    {
      id: "t-2",
      name: "Sophia L.",
      role: "Interior Designer, New York",
      text: "I have sourced furniture from PV Traders for multiple clients now. The sectional sofas have the perfect balance of comfort and clean posture. Delivery is always punctual.",
      rating: 5
    },
    {
      id: "t-3",
      name: "Daniel K.",
      role: "Homeowner, Berlin",
      text: "The platform bed was incredibly straightforward to assemble. It feels robust and has a beautiful, low-profile minimalist aesthetic that transformed my bedroom completely.",
      rating: 5
    }
  ]
};

export const INITIAL_SALES = {
  title: "Summer Sale",
  discountPercentage: 20,
  active: true,
  includedProductIds: ["prod-001", "prod-002", "prod-004", "prod-005", "prod-007", "prod-009", "prod-010", "prod-012", "prod-014", "prod-015", "prod-017", "prod-019"]
};

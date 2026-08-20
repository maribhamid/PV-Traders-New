import { useMemo, useState } from 'react'
import { ArrowRight, Heart, Menu, Minus, Plus, Search, ShoppingBag, X } from 'lucide-react'
import { useProducts } from './hooks/useProducts'
import { useCart } from './hooks/useCart'
import { useSiteContent } from './hooks/useSiteContent'
import './App.css'

function App() {
  const { products } = useProducts()
  const { cart, addToCart, updateCartQty, removeFromCart, cartTotal } = useCart()
  const { siteContent } = useSiteContent()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const categories = ['All', ...new Set(products.map((product) => product.category))]
  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category
    const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase())
    return matchesCategory && matchesQuery
  }), [category, products, query])

  const formatPrice = (price) => `Rs. ${price.toLocaleString('en-IN')}`
  const showNotice = (message) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2200)
  }

  const addProduct = (product) => {
    addToCart(product)
    setCartOpen(true)
    showNotice(`${product.name} added to your bag`)
  }

  return (
    <div className="app-shell">
      <div className="announcement">Complimentary delivery on orders over Rs. 50,000</div>
      <header className="site-header">
        <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}><Menu size={21} /></button>
        <a className="brand" href="#top">AURA<span>.</span></a>
        <nav className={menuOpen ? 'nav-links is-open' : 'nav-links'}>
          <a href="#collection">Collection</a><a href="#story">Our story</a><a href="#journal">Journal</a>
        </nav>
        <div className="header-actions">
          <label className="search-box"><Search size={17} /><input aria-label="Search products" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" /></label>
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label="Open shopping bag"><ShoppingBag size={19} /><span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span></button>
        </div>
      </header>

      <main id="top">
        <section className="hero" style={{ backgroundImage: `url(${siteContent.hero.bgImage})` }}>
          <div className="hero-copy"><p className="eyebrow">A considered home</p><h1>{siteContent.hero.heading}</h1><p>{siteContent.hero.subtitle}</p><a className="dark-button" href="#collection">{siteContent.hero.btnText}<ArrowRight size={16} /></a></div>
        </section>

        <section className="sale-strip"><div><p className="eyebrow">Limited time</p><h2>{siteContent.saleBanner.title}</h2></div><p>{siteContent.saleBanner.description}</p><a className="text-link" href="#collection">{siteContent.saleBanner.btnText}<ArrowRight size={15} /></a></section>

        <section className="collection" id="collection"><div className="section-heading"><div><p className="eyebrow">The edit</p><h2>Made to be lived with.</h2></div><p>Quiet forms, honest materials, and pieces that become part of your everyday.</p></div>
          <div className="collection-toolbar"><div className="category-list">{categories.map((item) => <button className={category === item ? 'active' : ''} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div><span>{visibleProducts.length} pieces</span></div>
          <div className="product-grid">{visibleProducts.map((product) => <article className="product-card" key={product.id}><div className="product-image"><img src={product.images[0]} alt={product.name} loading="lazy" />{product.onSale && <span className="sale-tag">-{product.salePercentage}%</span>}<button className="wish-button" aria-label={`Add ${product.name} to wishlist`} onClick={() => showNotice('Wishlist saved for later')}><Heart size={18} /></button><button className="quick-add" onClick={() => addProduct(product)}>Add to bag</button></div><div className="product-info"><div><p className="product-category">{product.category}</p><h3>{product.name}</h3></div><div className="price">{product.onSale && <del>{formatPrice(product.price)}</del>}<strong>{formatPrice(product.effectivePrice)}</strong></div></div></article>)}</div>
        </section>

        <section className="story" id="story"><img src={siteContent.brandStory.image} alt="A calm, warm-toned interior" /><div><p className="eyebrow">The AURA way</p><h2>{siteContent.brandStory.heading}</h2><p>{siteContent.brandStory.text1}</p><p>{siteContent.brandStory.text2}</p><a className="text-link" href="#collection">Discover our materials <ArrowRight size={15} /></a></div></section>
      </main>

      <footer id="journal"><div className="brand footer-brand">AURA<span>.</span></div><p>Objects with a sense of place.</p><span>© 2026 AURA Home</span></footer>
      {notice && <div className="toast">{notice}</div>}
      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-heading"><div><p className="eyebrow">Your selection</p><h2>Shopping bag</h2></div><button className="icon-button" aria-label="Close shopping bag" onClick={() => setCartOpen(false)}><X size={20} /></button></div>{cart.length === 0 ? <div className="empty-bag"><ShoppingBag size={30} /><p>Your bag is waiting for something beautiful.</p></div> : <><div className="cart-items">{cart.map((item) => <div className="cart-item" key={`${item.product.id}-${item.selectedColor}`}><img src={item.product.images[0]} alt="" /><div><h3>{item.product.name}</h3><p>{formatPrice(item.product.effectivePrice)}</p><div className="quantity"><button onClick={() => updateCartQty(item.product.id, item.selectedColor, item.quantity - 1)}><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => updateCartQty(item.product.id, item.selectedColor, item.quantity + 1)}><Plus size={13} /></button><button className="remove" onClick={() => removeFromCart(item.product.id, item.selectedColor)}>Remove</button></div></div></div>)}</div><div className="cart-total"><span>Subtotal</span><strong>{formatPrice(cartTotal)}</strong></div><button className="dark-button full-width" onClick={() => showNotice('Checkout is ready to connect')}>Proceed to checkout <ArrowRight size={16} /></button></>}</aside></div>}
    </div>
  )
}

export default App

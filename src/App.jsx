import { useMemo, useState } from 'react'
import './App.css'

class Product {
  constructor({ name, cost, profitRate }) {
    this.name = name
    this.cost = cost
    this.profitRate = profitRate
  }

  get profit() {
    return this.cost * (this.profitRate ?? 0.35)
  }

  get price() {
    return this.cost + this.profit
  }
}

class GeneralProduct extends Product {}

class ProductFactory {
  static createProduct(type, data) {
    switch (type) {
      case 'general':
        return new GeneralProduct(data)
      default:
        return new Product(data)
    }
  }
}

const rawProducts = [
  { name: 'Libro de algebra', cost: 48.0 },
  { name: 'Libro de literatura', cost: 52.5 },
  { name: 'Cuaderno universitario', cost: 12.0 },
  { name: 'Cuaderno cuadriculado', cost: 9.5 },
  { name: 'Lapicero gel azul', cost: 3.8 },
  { name: 'Lapicero gel negro', cost: 3.8 },
  { name: 'Set de marcadores', cost: 22.0 },
  { name: 'Resaltador amarillo', cost: 4.2 },
  { name: 'Calculadora cientifica', cost: 68.0 },
  { name: 'Grapadora compacta', cost: 16.5 },
]

const currency = new Intl.NumberFormat('es-BO', {
  style: 'currency',
  currency: 'BOB',
  maximumFractionDigits: 2,
})

function App() {
  const [items, setItems] = useState(rawProducts)
  const [selectedIndex, setSelectedIndex] = useState(
    rawProducts.length ? 0 : null,
  )
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    cost: '',
    profitPercent: '35',
  })

  const isNameValid = form.name.trim().length >= 3
  const costValue = Number(form.cost)
  const isCostValid = !Number.isNaN(costValue) && costValue > 0
  const profitValue = Number(form.profitPercent)
  const isProfitValid =
    Number.isNaN(profitValue) || (profitValue >= 0 && profitValue <= 100)
  const isFormValid = isNameValid && isCostValid && isProfitValid

  const products = useMemo(
    () =>
      items.map((item) =>
        ProductFactory.createProduct('general', {
          ...item,
          profitRate: Number(item.profitRate ?? 0.35),
        }),
      ),
    [items],
  )

  const totals = useMemo(
    () =>
      products.reduce(
        (acc, product) => {
          acc.base += product.cost
          acc.profit += product.profit
          acc.price += product.price
          return acc
        },
        { base: 0, profit: 0, price: 0 },
      ),
    [products],
  )

  const selectedProduct =
    selectedIndex === null ? null : products[selectedIndex]

  const handleChange = (event) => {
    const { name, value } = event.target
    setError('')
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!isNameValid) {
      setError('El nombre debe tener al menos 3 caracteres.')
      return
    }
    if (!isCostValid) {
      setError('Ingresa un costo valido mayor a 0.')
      return
    }
    if (!isProfitValid) {
      setError('El porcentaje debe estar entre 0 y 100.')
      return
    }

    const profitPercentValue = Number(form.profitPercent)
    const resolvedProfitRate = Number.isNaN(profitPercentValue)
      ? 0.35
      : profitPercentValue / 100

    const newItem = {
      name: form.name.trim(),
      cost: costValue,
      profitRate: resolvedProfitRate,
    }

    setItems((prev) => [...prev, newItem])
    setSelectedIndex(items.length)
    setForm({ name: '', cost: '', profitPercent: '35' })
  }

  return (
    <div className="page">
      <header className="hero">
        <h1>Calculadora de ganancia</h1>
        <p className="hero-subtitle">
          Agrega productos y calcula el precio de venta con ganancia.
        </p>
        <div className="hero-meta">
          <div>
            Moneda: <strong>Bs.</strong>
          </div>
          <div>
            Productos: <strong>{products.length}</strong>
          </div>
        </div>
      </header>

      <section className="form-card">
        <div>
          <h2>Agregar producto</h2>
          <p className="form-help">
            Ingresa el nombre y costo. El porcentaje por defecto es 35%.
          </p>
        </div>
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Nombre
            <input
              name="name"
              placeholder="Ej: Lapicero tinta negra"
              value={form.name}
              onChange={handleChange}
              required
              aria-invalid={!isNameValid}
              aria-describedby="form-error"
            />
          </label>
          <label className="field">
            Costo de compra
            <input
              name="cost"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Ej: 12.50"
              value={form.cost}
              onChange={handleChange}
              required
              aria-invalid={!isCostValid}
              aria-describedby="form-error"
            />
          </label>
          <label className="field">
            Porcentaje de ganancia
            <input
              name="profitPercent"
              type="number"
              min="0"
              step="0.1"
              value={form.profitPercent}
              onChange={handleChange}
              aria-invalid={!isProfitValid}
              aria-describedby="form-error"
            />
          </label>
          <button className="primary" type="submit" disabled={!isFormValid}>
            Agregar
          </button>
        </form>
        <p className="form-error" id="form-error" aria-live="polite">
          {error}
        </p>
      </section>

      <section className="summary">
        <div>
          <p className="summary-label">Costo total de productos (Bs.)</p>
          <p className="summary-value">{currency.format(totals.base)}</p>
        </div>
        <div>
          <p className="summary-label">Ganancia total de productos (Bs.)</p>
          <p className="summary-value">{currency.format(totals.profit)}</p>
        </div>
        <div>
          <p className="summary-label">Precio de venta total de productos (Bs.)</p>
          <p className="summary-value">{currency.format(totals.price)}</p>
        </div>
      </section>

      <section className="detail">
        <h2>Detalle del producto</h2>
        {selectedProduct ? (
          <div className="detail-card">
            <div>
              <p className="row-title">{selectedProduct.name}</p>
              <p className="detail-note">
                Porcentaje: {Math.round(selectedProduct.profitRate * 100)}%
              </p>
            </div>
            <div className="detail-grid">
              <div>
                <span className="detail-label">Se compro en</span>
                <span className="detail-value">
                  {currency.format(selectedProduct.cost)}
                </span>
              </div>
              <div>
                <span className="detail-label">Ganancia</span>
                <span className="detail-value">
                  {currency.format(selectedProduct.profit)}
                </span>
              </div>
              <div>
                <span className="detail-label">Se vende en</span>
                <span className="detail-value accent">
                  {currency.format(selectedProduct.price)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <p className="form-help">Selecciona un producto para ver el detalle.</p>
        )}
      </section>

      <section className="table">
        <div className="table-head">
          <span>Producto</span>
          <span>Costo</span>
          <span>Ganancia</span>
          <span>Precio de venta</span>
        </div>
        <div className="table-body">
          {products.map((product, index) => (
            <article
              className={`table-row${
                index === selectedIndex ? ' selected' : ''
              }`}
              key={`${product.name}-${index}`}
              onClick={() => setSelectedIndex(index)}
              role="button"
              aria-pressed={index === selectedIndex}
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelectedIndex(index)
                }
              }}
            >
              <div>
                <p className="row-title">{product.name}</p>
              </div>
              <span>{currency.format(product.cost)}</span>
              <span>{currency.format(product.profit)}</span>
              <span className="row-total">
                {currency.format(product.price)}
              </span>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default App

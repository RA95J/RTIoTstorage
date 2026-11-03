<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import api from '../api'
import {getUserInfo} from '../helpers'

const products = ref([])
const categories = ref([])
const selectedCategory = ref('')
const searchText = ref('')
const cart = ref([])
const showCart = ref(false)
const user = ref(null)
const loanNote = ref('')
const submitting = ref(false)
// tree-routen palauttamat category id:t
const categoryTreeIds = ref([])

// Ilmoitus (korvaa alert-ikkunat)
const toast = ref({ visible: false, text: '', type: 'success' })
let toastTimer = null
const showToast = (text, type = 'success') => {
  toast.value = { visible: true, text, type }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value.visible = false), 3500)
}

const loadProducts = async () => {
  const res = await api.get('/products')
  products.value = res.data
}

// Esc sulkee kärryn
const onKeydown = (e) => {
  if (e.key === 'Escape' && showCart.value) showCart.value = false
}

onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  user.value = await getUserInfo()
  await loadProducts()

  const categoryRes = await api.get('/categories')
  categories.value = categoryRes.data
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  clearTimeout(toastTimer)
})

// käyttää backendin /categories/:id/tree routea
const loadCategoryTree = async (categoryId) => {
  if (!categoryId) {
    categoryTreeIds.value = []
    return
  }

  try {
    // axios palauttaa datan kentässä res.data (ei res.json())
    const res = await api.get(`/categories/${categoryId}/tree`)
    const data = res.data

    // kerätään valittu kategoria + kaikki lapset rekursiivisesti
    const ids = []
    const collectIds = (node) => {
      ids.push(Number(node.id))
      if (node.Children && Array.isArray(node.Children)) {
        node.Children.forEach((child) => collectIds(child))
      }
    }

    collectIds(data)
    categoryTreeIds.value = ids
  } catch (error) {
    console.error('Kategoriapuun haku epäonnistui', error)
    categoryTreeIds.value = []
  }
}

// aina kun valittu kategoria vaihtuu, haetaan sen tree backendistä
watch(selectedCategory, async (newValue) => {
  await loadCategoryTree(newValue)
})

const categoryOptions = computed(() => {
  const parents = categories.value.filter((category) => category.parent_id === null)
  const result = []

  parents.forEach((parent) => {
    result.push({ ...parent, displayName: parent.name })

    const children = categories.value.filter(
      (category) => category.parent_id === parent.id
    )

    children.forEach((child) => {
      result.push({ ...child, displayName: `- ${child.name}` })
    })
  })

  return result
})

const filteredProducts = computed(() => {
  let result = products.value

  if (selectedCategory.value) {
    result = result.filter((product) =>
      categoryTreeIds.value.includes(Number(product.category_id))
    )
  }

  if (searchText.value.trim()) {
    const query = searchText.value.toLowerCase().trim()

    result = result.filter((product) => {
      const valuesToSearch = [
        product.id,
        product.name,
        product.part_number,
        product.manufacturer,
        product.hyperlink,
        product.category_id,
        product.quantity
      ]

      return valuesToSearch.some((value) =>
        String(value ?? '').toLowerCase().includes(query)
      )
    })
  }

  return result
})

/* ---------- Cart ---------- */

const cartCount = computed(() =>
  cart.value.reduce((sum, item) => sum + item.quantity, 0)
)

const getCartQty = (productId) =>
  cart.value.find((item) => item.product_id === productId)?.quantity ?? 0

// How much more of the product can still be added (stock - already in cart)
const getAvailable = (product) => Math.max(0, product.quantity - getCartQty(product.id))

const canAdd = (product) => {
  const qty = Number(product.inputQuantity)
  return Number.isInteger(qty) && qty > 0 && qty <= getAvailable(product)
}

const addToCart = (product) => {
  if (!canAdd(product)) return

  const qty = Number(product.inputQuantity)
  const existing = cart.value.find((item) => item.product_id === product.id)

  if (existing) {
    existing.quantity += qty
  } else {
    cart.value.push({
      product_id: product.id,
      name: product.name,
      quantity: qty
    })
  }

  product.inputQuantity = null
  showToast(`${product.name} (${qty} pcs) added to loan cart`)
}

const getStock = (productId) =>
  products.value.find((p) => p.id === productId)?.quantity ?? 0

const changeCartQty = (item, delta) => {
  const next = item.quantity + delta
  if (next < 1 || next > getStock(item.product_id)) return
  item.quantity = next
}

const removeFromCart = (productId) => {
  cart.value = cart.value.filter((item) => item.product_id !== productId)
}

const clearCart = () => {
  if (cart.value.length === 0 && !loanNote.value) return
  if (confirm('Clear the loan cart and note?')) {
    cart.value = []
    loanNote.value = ''
  }
}

const toggleCart = () => {
  showCart.value = !showCart.value
}

const closeCart = () => {
  showCart.value = false
}

const makeLoan = async () => {

  if (cart.value.length === 0 || submitting.value) return

  submitting.value = true
  try {
      
    const stockUpdates = []

    const loanData = {
      userId: user.value.id,
      note: loanNote.value.trim(),
      active: true
    }

    const loanResponse = await api.post('/loan', loanData)
    const loanId = loanResponse.data.loan.id

    for (const item of cart.value) {
      await api.post('/loanproduct', {
        loanId: loanId,
        productId: item.product_id,
        quantity: item.quantity
      })
      stockUpdates.push({id: item.product_id, quantity: item.quantity})
      // await api.put(`/products/updqty/${item.product_id}`, {
      //   quantity: -item.quantity
      // })
    }

    //Loaning decreases amounts in stock
    await api.put('/products/decreaseqty', { updates: stockUpdates})

    await loadProducts()

    cart.value = []
    loanNote.value = ''
    showCart.value = false
    showToast('Loan created successfully!')
  } catch (error) {
    console.log('ERROR while creating loan: ', error)
    showToast('Creating the loan failed. Please try again.', 'error')
  } finally {
    submitting.value = false
  }
}

const getCategoryName = (categoryId) => {
  const category = categories.value.find((cat) => cat.id === categoryId)
  return category ? category.name : '-'
}

const getShelfLabel = (product) => {
  const shelfProduct = product.ShelfProducts?.[0]
  const shelf = shelfProduct?.Shelf

  return shelf ? `${shelf.location} / ${shelf.shelf_space}` : '-'
}
</script>

<template>
  <section class="products-page">
    <header class="page-header">
    <div>
      <h1 style="font-weight: bold;">Products</h1>
      <p class="page-intro">Browse products, check stock, and create loans.</p>
    </div>
    </header>

    <div class="filters">
      <div class="filter-group">
        <label for="category">Category</label>
        <select id="category" v-model="selectedCategory">
          <option value="">All categories</option>
          <option
            v-for="category in categoryOptions"
            :key="category.id"
            :value="category.id"
          >
            {{ category.displayName }}
          </option>
        </select>
      </div>

      <div class="filter-group search-group">
        <label for="search">Search</label>
        <input
          id="search"
          v-model="searchText"
          type="text"
          placeholder="Search by name, part number, manufacturer, hyperlink..."
        />
      </div>
    </div>

    <div class="results-info">
      Found {{ filteredProducts.length }} product<span v-if="filteredProducts.length !== 1">s</span>
    </div>

    <div class="product-table-wrapper">
      <table class="product-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Part number</th>
            <th>Manufacturer</th>
            <th>Hyperlink</th>
            <th>Category</th>
            <th>Shelf</th>
            <th>In Stock</th>
            <th>Add to Cart</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in filteredProducts" :key="product.id">
            <td>{{ product.id }}</td>
            <td>{{ product.name }}</td>
            <td>{{ product.part_number }}</td>
            <td>{{ product.manufacturer }}</td>
            <td>
              <a
                v-if="product.hyperlink"
                :href="product.hyperlink"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open
              </a>
              <span v-else>-</span>
            </td>
            <td>{{ getCategoryName(product.category_id) }}</td>
            <td>{{ getShelfLabel(product) }}</td>
            <td>
              <span
                class="stock-value"
                :class="product.quantity > 0 ? 'stock-green' : 'stock-red'"
              >
                {{ product.quantity }}
              </span>
              <small v-if="getCartQty(product.id) > 0" class="in-cart-hint">
                {{ getCartQty(product.id) }} in cart
              </small>
            </td>
            <td>
              <div class="add-row">
                <input
                  type="number"
                  min="1"
                  :max="getAvailable(product)"
                  v-model.number="product.inputQuantity"
                  :disabled="getAvailable(product) === 0"
                  :placeholder="getAvailable(product) === 0 ? 'Unavailable' : 'Amount'"
                  :aria-label="`Quantity: ${product.name}`"
                  @keyup.enter="addToCart(product)"
                />
                <button
                  class="btn btn-primary"
                  @click="addToCart(product)"
                  :disabled="!canAdd(product)"
                >
                  Add
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="filteredProducts.length === 0">
            <td colspan="9" class="empty-state">No products found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Tummennus (näkyy kun kärry on auki) -->
    <transition name="fade">
      <div v-if="showCart" class="cart-backdrop" @click="closeCart"></div>
    </transition>

    <aside
  class="cart-drawer"
  :class="{ open: showCart }"
  role="dialog"
  aria-label="Loan cart"
  :aria-hidden="!showCart"
>
  <button
    class="cart-handle"
    @click="toggleCart"
    :aria-expanded="showCart"
    :aria-label="showCart ? 'Close loan cart' : 'Open loan cart'"
    :title="showCart ? 'Close loan cart' : 'Open loan cart'"
  >
    <span class="arrow" :class="{ flipped: showCart }">‹</span>
    <span class="handle-label">Loancart</span>
    <span v-if="cart.length > 0" class="badge">{{ cartCount }}</span>
  </button>

  <header class="cart-header">
    <h2>Loancart</h2>
    <button class="icon-btn" @click="closeCart" aria-label="Close">✕</button>
  </header>

  <div class="cart-body">
    <p v-if="cart.length === 0" class="cart-empty">
      Your cart is empty. Add products from the table.
    </p>

    <ul v-else class="cart-list">
      <li v-for="item in cart" :key="item.product_id" class="cart-item">
        <div class="cart-item-info">
          <strong>{{ item.name }}</strong>
          <small>ID: {{ item.product_id }}</small>
        </div>

        <div class="qty-controls">
          <button
            class="qty-btn"
            @click="changeCartQty(item, -1)"
            :disabled="item.quantity <= 1"
            aria-label="Decrease quantity"
          >−</button>
          <span class="qty-value">{{ item.quantity }}</span>
          <button
            class="qty-btn"
            @click="changeCartQty(item, 1)"
            :disabled="item.quantity >= getStock(item.product_id)"
            aria-label="Increase quantity"
          >+</button>
        </div>

        <button
          class="icon-btn danger"
          @click="removeFromCart(item.product_id)"
          :aria-label="`Remove ${item.name}`"
          title="Remove"
        >🗑</button>
      </li>
    </ul>

    <div class="note-group">
      <label for="loan-note">Note</label>
      <textarea
        id="loan-note"
        v-model="loanNote"
        rows="4"
        maxlength="500"
        placeholder="Add notes or details about this loan."
      ></textarea>
    </div>
  </div>

  <footer class="cart-footer">
    <div class="cart-actions">
      <button
        class="btn btn-secondary"
        @click="clearCart"
        :disabled="submitting || (cart.length === 0 && !loanNote)"
      >
        Clear
      </button>
      <button class="btn btn-secondary" @click="closeCart" :disabled="submitting">
        Cancel
      </button>
      <button
        class="btn btn-primary"
        @click="makeLoan"
        :disabled="cart.length === 0 || submitting"
      >
        {{ submitting ? 'Creating…' : 'Start Loaning' }}
      </button>
    </div>
  </footer>
</aside>

    <!-- Ilmoitus -->
    <transition name="fade">
      <div
        v-if="toast.visible"
        class="toast"
        :class="toast.type"
        role="status"
        aria-live="polite"
      >
        {{ toast.text }}
      </div>
    </transition>
  </section>
</template>

<style scoped>
.products-page {
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  color: #2c3e50;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 28px;
}

h1 {
  margin: 0;
  font-size: 2rem;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 220px;
}

.search-group {
  flex: 1;
  min-width: 280px;
}

label {
  font-size: 0.95rem;
  font-weight: 600;
}

select,
input,
textarea {
  padding: 10px 12px;
  font-size: 1rem;
  border: 1px solid #cfd8dc;
  border-radius: 8px;
  background: #fff;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

select:focus,
input:focus,
textarea:focus {
  outline: 2px solid #90caf9;
  outline-offset: 1px;
  border-color: #1976d2;
}

input:disabled {
  background: #f1f3f5;
  cursor: not-allowed;
}

.results-info {
  margin-bottom: 12px;
  font-size: 0.95rem;
  color: #555;
}

.product-table-wrapper {
  overflow-x: auto;
  background: #fff;
  border: 1px solid #e3e8ee;
  border-radius: 12px;
}

.product-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1000px;
}

.product-table th,
.product-table td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #edf1f5;
  vertical-align: middle;
}

.product-table th {
  background: #f8fafc;
  font-weight: 700;
}

.product-table tbody tr:hover {
  background: #f9fbfd;
}

.product-table a {
  color: #1976d2;
  text-decoration: none;
}

.product-table a:hover {
  text-decoration: underline;
}

.stock-value {
  display: inline-block;
  min-width: 36px;
  text-align: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-weight: 700;
}

.stock-green {
  background: #e8f7ec;
  color: #1f7a35;
}

.stock-red {
  background: #fdeceb;
  color: #b42318;
}

.in-cart-hint {
  display: block;
  margin-top: 4px;
  color: #1976d2;
  font-size: 0.78rem;
}

.empty-state {
  text-align: center;
  color: #777;
  padding: 24px;
}

.add-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.add-row input {
  min-width: 90px;
}

/* ---------- Napit ---------- */
.btn {
  padding: 10px 16px;
  font-size: 0.95rem;
  font-weight: 600;
  border-radius: 8px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background 0.15s, opacity 0.15s;
  white-space: nowrap;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #1976d2;
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: #145ca8;
}

.btn-secondary {
  background: #fff;
  color: #2c3e50;
  border-color: #cfd8dc;
}

.btn-secondary:hover:not(:disabled) {
  background: #f1f5f9;
}

.icon-btn {
  background: transparent;
  border: none;
  font-size: 1.1rem;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  line-height: 1;
}

.icon-btn:hover {
  background: #eef2f6;
}

.icon-btn.danger:hover {
  background: #fdeceb;
}

/* ---------- Lainakärry (sivupaneeli) ---------- */
.cart-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  z-index: 90;
}

.cart-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(400px, 100vw);
  background: #fff;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  transform: translateX(100%);
  transition: transform 0.3s ease;
  z-index: 100;
}

.cart-drawer.open {
  transform: translateX(0);
}

/* Nuolikahva paneelin vasemmassa reunassa */
.cart-handle {
  position: absolute;
  left: -46px;
  top: 30%;
  width: 46px;
  padding: 14px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: #1976d2;
  color: #fff;
  border: none;
  border-radius: 10px 0 0 10px;
  box-shadow: -3px 2px 10px rgba(0, 0, 0, 0.15);
  cursor: pointer;
}

.cart-handle:hover {
  background: #145ca8;
}

.cart-handle:focus-visible {
  outline: 3px solid #90caf9;
  outline-offset: 2px;
}

.arrow {
  font-size: 1.8rem;
  line-height: 1;
  transition: transform 0.3s ease;
}

.arrow.flipped {
  transform: rotate(180deg);
}

.handle-label {
  writing-mode: vertical-rl;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.badge {
  position: absolute;
  top: -8px;
  left: -8px;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  box-sizing: border-box;
  background: #e53935;
  color: #fff;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #edf1f5;
}

.cart-header h2 {
  margin: 0;
  font-size: 1.3rem;
}

.cart-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}

.cart-empty {
  color: #777;
  text-align: center;
  padding: 24px 0;
}

.cart-list {
  list-style: none;
  margin: 0 0 20px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid #e3e8ee;
  border-radius: 10px;
  background: #f8fafc;
}

.cart-item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow-wrap: anywhere;
}

.cart-item-info small {
  color: #667085;
}

.qty-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.qty-btn {
  width: 30px;
  height: 30px;
  border: 1px solid #cfd8dc;
  background: #fff;
  border-radius: 6px;
  font-size: 1.1rem;
  cursor: pointer;
  line-height: 1;
}

.qty-btn:hover:not(:disabled) {
  background: #eef2f6;
}

.qty-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.qty-value {
  min-width: 24px;
  text-align: center;
  font-weight: 700;
}

.note-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.note-group textarea {
  resize: vertical;
  min-height: 90px;
}

.cart-footer {
  padding: 14px 20px 18px;
  border-top: 1px solid #edf1f5;
  background: #f8fafc;
}

.cart-summary {
  font-size: 0.9rem;
  color: #555;
  margin-bottom: 10px;
}

.cart-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cart-actions .btn-primary {
  flex: 1;
}

/* ---------- Ilmoitus ---------- */
.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100vw - 32px);
  padding: 12px 20px;
  border-radius: 10px;
  color: #fff;
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  z-index: 200;
}

.toast.success {
  background: #1f7a35;
}

.toast.error {
  background: #b42318;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ---------- Responsiivisuus ---------- */
@media (max-width: 1200px) {
  .filters {
    align-items: stretch;
  }

  .filter-group,
  .search-group {
    flex: 1 1 100%;
    min-width: 0;
  }

  .product-table-wrapper {
    overflow: visible;
    border: 0;
    background: transparent;
  }

  .product-table,
  .product-table tbody {
    display: block;
    width: 100%;
    min-width: 0;
  }

  .product-table thead {
    display: none;
  }

  .product-table tbody tr {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 16px;
    margin-bottom: 14px;
    padding: 8px 14px;
    border: 1px solid #e3e8ee;
    border-radius: 8px;
    background: #fff;
  }

  .product-table tbody td {
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
    padding: 10px 0;
    overflow-wrap: anywhere;
  }

  .product-table tbody td::before {
    color: #667085;
    font-size: 0.78rem;
    font-weight: 700;
  }

  .product-table tbody td:nth-child(1)::before { content: 'ID'; }
  .product-table tbody td:nth-child(2)::before { content: 'Name'; }
  .product-table tbody td:nth-child(3)::before { content: 'Part number'; }
  .product-table tbody td:nth-child(4)::before { content: 'Manufacturer'; }
  .product-table tbody td:nth-child(5)::before { content: 'Hyperlink'; }
  .product-table tbody td:nth-child(6)::before { content: 'Category'; }
  .product-table tbody td:nth-child(7)::before { content: 'Shelf'; }
  .product-table tbody td:nth-child(8)::before { content: 'In Stock'; }

  .product-table tbody td:nth-child(9) {
    grid-column: 1 / -1;
    align-items: stretch;
    gap: 8px;
    padding-top: 12px;
    border-top: 1px solid #edf1f5;
  }

  .product-table tbody td:nth-child(9)::before {
    content: 'Add to Cart';
  }

  .product-table tbody td:nth-child(9) input,
  .product-table tbody td:nth-child(9) button {
    min-height: 44px;
  }

  .product-table tbody td:nth-child(9) .add-row input {
    flex: 1;
  }

  .product-table tbody tr:has(.empty-state) {
    display: block;
  }

  .product-table .empty-state::before {
    content: none;
  }
}

@media (max-width: 480px) {
  h1 {
    font-size: 1.6rem;
  }

  .product-table tbody tr {
    grid-template-columns: minmax(0, 1fr);
  }

  .product-table tbody td:nth-child(9) {
    grid-column: auto;
  }

  /* Kärry täyttää koko ruudun, napit isommiksi sormelle */
  .cart-drawer {
    width: 100vw;
  }

  .cart-actions .btn {
    flex: 1 1 calc(50% - 8px);
    min-height: 44px;
  }

  .cart-actions .btn-primary {
    flex: 1 1 100%;
    order: -1;
  }

  .cart-handle {
    left: -42px;
    width: 42px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cart-drawer,
  .arrow,
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }
}

.page-intro {
  margin-top: 4px;
  color: #687789;
}

</style>
<script setup>
import { ref, computed, onMounted } from 'vue'

const products = ref([])
const categories = ref([])
const selectedCategory = ref('')
const searchText = ref('')

const showLoanModal = ref(false)
const selectedProduct = ref(null)
const loanPurpose = ref('')
const loanAmount = ref(1)

const loanCart = ref([])

onMounted(async () => {
  const storedCart = localStorage.getItem('loanCart')
  if (storedCart) {
    loanCart.value = JSON.parse(storedCart)
  }

  const productRes = await fetch('/api/products')
  products.value = await productRes.json()

  const categoryRes = await fetch('/api/categories')
  categories.value = await categoryRes.json()
})

const categoryOptions = computed(() => {
  const parents = categories.value.filter(category => category.parent_id === null)
  const result = []

  parents.forEach(parent => {
    result.push({
      ...parent,
      displayName: parent.name
    })

    const children = categories.value.filter(
      category => category.parent_id === parent.id
    )

    children.forEach(child => {
      result.push({
        ...child,
        displayName: `— ${child.name}`
      })
    })
  })

  return result
})

const filteredProducts = computed(() => {
  let result = products.value

  if (selectedCategory.value) {
    result = result.filter(
      product => product.category_id === Number(selectedCategory.value)
    )
  }

  if (searchText.value.trim()) {
    const query = searchText.value.toLowerCase().trim()

    result = result.filter(product => {
      const valuesToSearch = [
        product.id,
        product.name,
        product.part_number,
        product.manufacturer,
        product.hyperlink,
        product.category_id
      ]

      return valuesToSearch.some(value =>
        String(value ?? '').toLowerCase().includes(query)
      )
    })
  }

  return result
})

const getCategoryName = (categoryId) => {
  const category = categories.value.find(cat => cat.id === categoryId)
  return category ? category.name : '-'
}

const openLoanModal = (product) => {
  selectedProduct.value = product
  loanPurpose.value = ''
  loanAmount.value = 1
  showLoanModal.value = true
}

const closeLoanModal = () => {
  showLoanModal.value = false
  selectedProduct.value = null
  loanPurpose.value = ''
  loanAmount.value = 1
}

const addToLoanCart = () => {
  if (!selectedProduct.value) return

  const available = Number(selectedProduct.value.stock_quantity ?? 0)
  const amount = Number(loanAmount.value)

  if (!loanPurpose.value.trim()) {
    alert('Kirjoita lainan asia.')
    return
  }

  if (amount < 1) {
    alert('Lainamäärän pitää olla vähintään 1.')
    return
  }

  if (amount > available) {
    alert('Ei tarpeeksi tuotteita varastossa.')
    return
  }

  const existingIndex = loanCart.value.findIndex(
    item => item.product_id === selectedProduct.value.id
  )

  const cartItem = {
    product_id: selectedProduct.value.id,
    name: selectedProduct.value.name,
    part_number: selectedProduct.value.part_number,
    manufacturer: selectedProduct.value.manufacturer,
    purpose: loanPurpose.value,
    quantity: amount
  }

  if (existingIndex !== -1) {
    loanCart.value[existingIndex] = cartItem
  } else {
    loanCart.value.push(cartItem)
  }

  localStorage.setItem('loanCart', JSON.stringify(loanCart.value))
  closeLoanModal()
}

const cartCount = computed(() => {
  return loanCart.value.reduce((sum, item) => sum + Number(item.quantity), 0)
})
</script>

<template>
  <section class="products-page">
    <div class="page-header">
      <h1>Products</h1>
      <div class="cart-badge">
        Lainakorissa: {{ cartCount }}
      </div>
    </div>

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
            <th>Varastossa</th>
            <th></th>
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
            <td>
              <span class="stock-value stock-green">
                {{ product.stock_quantity ?? 0 }}
              </span>
            </td>
            <td>
              <button
                class="loan-btn"
                @click="openLoanModal(product)"
                :disabled="Number(product.stock_quantity ?? 0) < 1"
              >
                Cart
              </button>
            </td>
          </tr>

          <tr v-if="filteredProducts.length === 0">
            <td colspan="9" class="empty-state">
              No products found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showLoanModal" class="modal-overlay" @click="closeLoanModal">
      <div class="modal-card" @click.stop>
        <h2>Lainakoriin</h2>

        <div v-if="selectedProduct" class="modal-product-info">
          <p><strong>Tuote:</strong> {{ selectedProduct.name }}</p>
          <p><strong>Osanumero:</strong> {{ selectedProduct.part_number }}</p>
          <p><strong>Varastossa:</strong> {{ selectedProduct.stock_quantity ?? 0 }}</p>
        </div>

        <div class="modal-field">
          <label for="loanAmount">Määrä</label>
          <input
            id="loanAmount"
            v-model.number="loanAmount"
            type="number"
            min="1"
            :max="selectedProduct?.stock_quantity ?? 1"
          />
        </div>

        <div class="modal-field">
          <label for="loanPurpose">Lainan asia</label>
          <textarea
            id="loanPurpose"
            v-model="loanPurpose"
            rows="4"
            placeholder="Kirjoita tähän mihin laina liittyy..."
          />
        </div>

        <div class="modal-actions">
          <button class="secondary-btn" @click="closeLoanModal">
            Peruuta
          </button>
          <button class="primary-btn" @click="addToLoanCart">
            Lisää lainakoriin
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.products-page {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px;
  color: #2c3e50;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

h1 {
  margin: 0;
  font-size: 2rem;
}

.cart-badge {
  background: #eef6ff;
  color: #185ea8;
  border: 1px solid #cfe4ff;
  border-radius: 999px;
  padding: 8px 14px;
  font-weight: 600;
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

.loan-btn,
.primary-btn,
.secondary-btn {
  border: none;
  border-radius: 8px;
  padding: 9px 14px;
  cursor: pointer;
  font-weight: 600;
}

.loan-btn,
.primary-btn {
  background: #1976d2;
  color: #fff;
}

.loan-btn:disabled {
  background: #b0bec5;
  cursor: not-allowed;
}

.secondary-btn {
  background: #eceff1;
  color: #37474f;
}

.empty-state {
  text-align: center;
  color: #777;
  padding: 24px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-card {
  width: 100%;
  max-width: 520px;
  background: #fff;
  border-radius: 14px;
  padding: 22px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
}

.modal-card h2 {
  margin-top: 0;
  margin-bottom: 16px;
}

.modal-product-info {
  background: #f8fafc;
  border-radius: 10px;
  padding: 12px 14px;
  margin-bottom: 16px;
}

.modal-product-info p {
  margin: 6px 0;
}

.modal-field {
  margin-bottom: 14px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}
</style>
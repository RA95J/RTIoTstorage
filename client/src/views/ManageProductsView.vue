<script setup>
import { ref, computed, onMounted } from 'vue'

const shelves = ref([])
const products = ref([])
const categories = ref([])

const form = ref({
  id: null,
  name: '',
  part_number: '',
  hyperlink: '',
  manufacturer: '',
  category_id: '',
  shelf_id: '',
  quantity: ''
})

const selectedLocation = ref('')
const isEditing = ref(false)
const message = ref('')

const loadShelves = async () => {
  const res = await fetch('/api/shelves')
  shelves.value = await res.json()
}

const loadProducts = async () => {
  const res = await fetch('/api/products')
  products.value = await res.json()
}

const loadCategories = async () => {
  const res = await fetch('/api/categories')
  categories.value = await res.json()
}

const uniqueLocations = computed(() => {
  return [...new Set(shelves.value.map(shelf => shelf.location))]
})

const filteredShelves = computed(() => {
  return shelves.value.filter(shelf => shelf.location === selectedLocation.value)
})

onMounted(async () => {
  await loadShelves()
  await loadProducts()
  await loadCategories()
})

const resetForm = () => {
  form.value = {
    id: null,
    name: '',
    part_number: '',
    hyperlink: '',
    manufacturer: '',
    category_id: '',
    shelf_id: '',
    quantity: ''
  }
  selectedLocation.value = ''
  isEditing.value = false
}

const saveProduct = async () => {
  message.value = ''
  const wasEditing = isEditing.value

  const payload = {
    name: form.value.name,
    part_number: form.value.part_number,
    hyperlink: form.value.hyperlink,
    manufacturer: form.value.manufacturer,
    category_id: Number(form.value.category_id),
    shelf_id: Number(form.value.shelf_id),
    quantity: Number(form.value.quantity)
  }

  try {
    if (isEditing.value) {
      const res = await fetch(`/api/products/${form.value.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        throw new Error('Product update failed')
      }

      message.value = 'Product updated'
    } else {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        throw new Error('Product creation failed')
      }

      message.value = 'Product added'
    }

    await loadProducts()
    if (wasEditing) {
      window.alert('Product updated successfully')
    } else {
      resetForm()
    }
  } catch (error) {
    message.value = error.message
  }
}

const editProduct = (product) => {
  
  const shelfProduct = product.ShelfProducts?.[0]
  const shelfId = shelfProduct?.shelf_id ?? product.shelf_id

  form.value = {
    id: product.id,
    name: product.name ?? '',
    part_number: product.part_number ?? '',
    hyperlink: product.hyperlink ?? '',
    manufacturer: product.manufacturer ?? '',
    category_id: product.category_id ?? '',
    shelf_id: shelfId ?? '',
    quantity: product.quantity ?? ''
  }

  const shelf = shelves.value.find(
    s => Number(s.id) === Number(shelfId)
  )

  selectedLocation.value = shelf ? shelf.location : ''

  isEditing.value = true
}

const deleteProduct = async (id) => {
  const confirmed = window.confirm('Are you sure you want to delete this product?')
  if (!confirmed) return

  try {
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE'
    })

    if (!res.ok) {
      throw new Error('Product deletion failed')
    }

    message.value = 'Product deleted'
    await loadProducts()

    if (form.value.id === id) {
      resetForm()
    }
  } catch (error) {
    message.value = error.message
  }
}

const getCategoryName = (categoryId) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category ? category.name : '-'
}

const getShelfLabel = (product) => {
  const shelfProduct = product.ShelfProducts?.[0]
  const shelf = shelfProduct?.Shelf ?? shelves.value.find(
    item => Number(item.id) === Number(shelfProduct?.shelf_id ?? product.shelf_id)
  )
  return shelf ? `${shelf.location} / ${shelf.shelf_space}` : '-'
}
</script>

<template>
  <section class="manage-products-page">
    <header class="page-header">
      <div>
        <h1>Manage Products</h1>
        <p class="page-intro">Add new products, edit existing ones or remove products.</p>
      </div>
      <span class="count-badge">
        {{ products.length }}
        products
      </span>
    </header>

    <p v-if="message" class="message">{{ message }}</p>

    <div class="form-card">
      <div class="card-header">
        <div>
          <span class="card-label">{{ isEditing ? 'Editing' : 'New' }}</span>
          <h2>{{ isEditing ? 'Edit product' : 'Add product' }}</h2>
        </div>
      </div>

      <form @submit.prevent="saveProduct" class="product-form">
        <div class="form-group">
          <label for="name">Name</label>
          <input id="name" v-model="form.name" type="text" required />
        </div>

        <div class="form-group">
          <label for="part_number">Part number</label>
          <input id="part_number" v-model="form.part_number" type="text" required />
        </div>

        <div class="form-group">
          <label for="manufacturer">Manufacturer</label>
          <input id="manufacturer" v-model="form.manufacturer" type="text" required />
        </div>

        <div class="form-group">
          <label for="hyperlink">Hyperlink</label>
          <input id="hyperlink" v-model="form.hyperlink" type="text" />
        </div>

        <div class="form-group">
          <label for="category_id">Category</label>
          <select id="category_id" v-model="form.category_id" required>
            <option value="" disabled>Select category</option>
            <option
              v-for="category in categories"
              :key="category.id"
              :value="category.id"
            >
              {{ category.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="location">Location</label>
          <select
            id="location"
            v-model="selectedLocation"
            @change="form.shelf_id = ''"
            required
          >
            <option value="" disabled>Select location</option>
            <option
              v-for="location in uniqueLocations"
              :key="location"
              :value="location"
            >
              {{ location }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="shelf_id">Shelf space</label>
          <select id="shelf_id" v-model="form.shelf_id" required>
            <option value="" disabled>Select shelf space</option>
            <option
              v-for="shelf in filteredShelves"
              :key="shelf.id"
              :value="shelf.id"
            >
              {{ shelf.shelf_space }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="quantity">Quantity</label>
          <input id="quantity" v-model="form.quantity" type="number" min="0" required />
        </div>

        <div class="form-actions">
          <button type="submit" class="primary-btn">
            {{ isEditing ? 'Update product' : 'Add product' }}
          </button>

          <button
            v-if="isEditing"
            type="button"
            class="secondary-btn"
            @click="resetForm"
          >
            Clear
          </button>
        </div>
      </form>
    </div>

    <div class="table-card">
      <div class="card-header">
        <div>
          <h2>Product list</h2>
        </div>
      </div>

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
            <th>Quantity</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="product in products" :key="product.id" class="product-row">
            <td data-label="ID">{{ product.id }}</td>
            <td data-label="Name" class="name-cell">{{ product.name }}</td>
            <td data-label="Part number">{{ product.part_number }}</td>
            <td data-label="Manufacturer">{{ product.manufacturer }}</td>
            <td data-label="Hyperlink">{{ product.hyperlink || '-' }}</td>
            <td data-label="Category">{{ getCategoryName(product.category_id) }}</td>
            <td data-label="Shelf">{{ getShelfLabel(product) }}</td>
            <td data-label="Quantity">{{ product.quantity ?? 0 }}</td>
            <td class="actions-cell">
              <div class="actions">
                <button class="edit-btn" @click="editProduct(product)">
                  Edit
                </button>
                <button class="delete-btn" @click="deleteProduct(product.id)">
                  Delete
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="products.length === 0">
            <td colspan="9" class="empty-state">
              <strong>No products found</strong>
              <span>There are no products to display right now.</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.manage-products-page {
  width: 100%;
  min-width: 0;
  color: #24364a;
}

/* ---------- Header ---------- */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 28px;
}

.eyebrow,
.card-label {
  color: #187f8c;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1,
h2 {
  color: #24364a;
}

h1 {
  margin-top: 4px;
  margin-bottom: 0;
  font-size: 2.1rem;
  font-weight: 700;
}

h2 {
  margin: 2px 0 0;
  font-size: 1.25rem;
  font-weight: 700;
}

.page-intro {
  margin-top: 4px;
  color: #687789;
}

.count-badge {
  border-radius: 999px;
  padding: 7px 12px;
  background: #e6f5f4;
  color: #146c76;
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
}

/* ---------- Message ---------- */
.message {
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 1px solid #cdeae8;
  border-radius: 8px;
  background: #e6f5f4;
  color: #146c76;
  font-weight: 600;
}

/* ---------- Cards ---------- */
.form-card,
.table-card {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  margin-bottom: 24px;
  padding: 22px;
  border: 1px solid #e0e7ed;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 5px 18px rgba(36, 54, 74, 0.06);
}

.card-header {
  padding-bottom: 16px;
  margin-bottom: 18px;
  border-bottom: 1px solid #edf1f5;
}

/* ---------- Form ---------- */
.product-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 16px;
}

.form-group {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.95rem;
  font-weight: 600;
}

.form-group input,
.form-group select {
  width: 100%;
  min-width: 0;
  padding: 10px 12px;
  box-sizing: border-box;
  border: 1px solid #cfd8dc;
  border-radius: 8px;
  background: #fff;
  font: inherit;
}

.form-group input:focus,
.form-group select:focus {
  outline: 2px solid #90caf9;
  outline-offset: 1px;
  border-color: #187f8c;
}

.form-group input[type='number'] {
  appearance: textfield;
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 6px;
}

.form-actions button {
  flex: 0 1 auto;
  min-width: 160px;
  min-height: 44px;
}

/* ---------- Buttons ---------- */
.primary-btn,
.secondary-btn,
.edit-btn,
.delete-btn {
  border: none;
  border-radius: 6px;
  padding: 10px 15px;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  white-space: nowrap;
  transition: background-color 0.2s ease;
}

.primary-btn,
.edit-btn {
  background: #187f8c;
  color: #fff;
}

.primary-btn:hover,
.edit-btn:hover {
  background: #126a75;
}

.secondary-btn {
  background: #eef2f6;
  color: #37474f;
}

.secondary-btn:hover {
  background: #e1e8ee;
}

.delete-btn {
  background: #fee2e2;
  color: #991b1b;
}

.delete-btn:hover {
  background: #fecaca;
}

.primary-btn:focus-visible,
.secondary-btn:focus-visible,
.edit-btn:focus-visible,
.delete-btn:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}

/* ---------- Table ---------- */
.product-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

.product-table th,
.product-table td {
  padding: 12px;
  border-bottom: 1px solid #e5ecef;
  text-align: left;
  vertical-align: middle;
  overflow-wrap: anywhere;
}

.product-table th {
  background: #f7fafb;
  color: #778596;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.product-table th:first-child {
  border-top-left-radius: 8px;
}

.product-table th:last-child {
  border-top-right-radius: 8px;
}

.product-table tbody tr:hover {
  background: #f7fafb;
}

.name-cell {
  font-weight: 600;
}

/* Column widths on desktop: narrow ID, fixed-width actions */
.product-table th:first-child {
  width: 56px;
}

.product-table th:last-child {
  width: 190px;
}

.actions-cell {
  vertical-align: middle;
}

.actions {
  display: flex;
  gap: 8px;
}

.actions button {
  flex: 1 1 0;
  padding: 8px 12px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 36px;
  border: 1px dashed #cbd7df;
  border-radius: 10px;
  color: #687789;
  text-align: center;
}

.empty-state strong {
  color: #24364a;
}

/* ---------- Responsive ---------- */
@media (max-width: 1199px) {
  .table-card {
    overflow-x: hidden;
  }

  .product-table,
  .product-table tbody,
  .product-table tr,
  .product-table td {
    display: block;
    width: 100%;
  }

  .product-table thead {
    display: none;
  }

  /* Each product becomes a small card, like the loan cards */
  .product-table tr.product-row {
    margin-bottom: 14px;
    padding: 8px 16px;
    border: 1px solid #e0e7ed;
    border-radius: 10px;
    background: #f7fafb;
  }

  .product-table tbody tr:hover {
    background: #f7fafb;
  }

  .product-table td {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 10px 0;
    border-bottom: 1px solid #e5ecef;
    text-align: right;
  }

  .product-table td::before {
    flex: 0 0 40%;
    color: #778596;
    content: attr(data-label);
    font-size: 0.8rem;
    font-weight: 700;
    text-align: left;
  }

  /* Actions become a full-width button row at the bottom of the product card */
  .product-table td.actions-cell {
    display: block;
    padding-top: 14px;
    border-bottom: 0;
  }

  .product-table td.actions-cell::before {
    display: none;
  }

  .actions button {
    min-height: 44px;
  }

  .product-table td.empty-state {
    display: flex;
    text-align: center;
    border-bottom: 1px dashed #cbd7df;
  }

  .product-table td.empty-state::before {
    display: none;
  }
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    gap: 14px;
  }

  .form-card,
  .table-card {
    padding: 16px;
  }

  .product-form {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .form-group input,
  .form-group select {
    min-height: 44px;
    font-size: 16px;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions button {
    width: 100%;
    min-width: 0;
  }

  h1 {
    font-size: 1.7rem;
  }
}
</style>
<script setup>
import { ref, onMounted } from 'vue'

const products = ref([])
const categories = ref([])

const form = ref({
  id: null,
  name: '',
  part_number: '',
  hyperlink: '',
  manufacturer: '',
  category_id: ''
})

const isEditing = ref(false)
const message = ref('')

const loadProducts = async () => {
  const res = await fetch('/api/products')
  products.value = await res.json()
}

const loadCategories = async () => {
  const res = await fetch('/api/categories')
  categories.value = await res.json()
}

onMounted(async () => {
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
    category_id: ''
  }
  isEditing.value = false
}

const saveProduct = async () => {
  message.value = ''

  const payload = {
    name: form.value.name,
    part_number: form.value.part_number,
    hyperlink: form.value.hyperlink,
    manufacturer: form.value.manufacturer,
    category_id: Number(form.value.category_id)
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
        throw new Error('Tuotteen muokkaus epäonnistui')
      }

      message.value = 'Tuote päivitetty'
    } else {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        throw new Error('Tuotteen lisäys epäonnistui')
      }

      message.value = 'Tuote lisätty'
    }

    await loadProducts()
    resetForm()
  } catch (error) {
    message.value = error.message
  }
}

const editProduct = (product) => {
  form.value = {
    id: product.id,
    name: product.name ?? '',
    part_number: product.part_number ?? '',
    hyperlink: product.hyperlink ?? '',
    manufacturer: product.manufacturer ?? '',
    category_id: product.category_id ?? ''
  }

  isEditing.value = true
}

const deleteProduct = async (id) => {
  const confirmed = window.confirm('Haluatko varmasti poistaa tuotteen?')
  if (!confirmed) return

  try {
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE'
    })

    if (!res.ok) {
      throw new Error('Tuotteen poisto epäonnistui')
    }

    message.value = 'Tuote poistettu'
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
</script>

<template>
  <section class="manage-products-page">
    <h1>Manage Products</h1>

    <p v-if="message" class="message">{{ message }}</p>

    <div class="form-card">
      <h2>{{ isEditing ? 'Edit product' : 'Add product' }}</h2>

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
            Cancel
          </button>
        </div>
      </form>
    </div>

    <div class="table-card">
      <h2>Product list</h2>

      <table class="product-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Part number</th>
            <th>Manufacturer</th>
            <th>Hyperlink</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="product in products" :key="product.id">
            <td>{{ product.id }}</td>
            <td>{{ product.name }}</td>
            <td>{{ product.part_number }}</td>
            <td>{{ product.manufacturer }}</td>
            <td>{{ product.hyperlink || '-' }}</td>
            <td>{{ getCategoryName(product.category_id) }}</td>
            <td class="actions">
              <button class="edit-btn" @click="editProduct(product)">
                Edit
              </button>
              <button class="delete-btn" @click="deleteProduct(product.id)">
                Delete
              </button>
            </td>
          </tr>

          <tr v-if="products.length === 0">
            <td colspan="7" class="empty-state">No products found.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.manage-products-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

h1 {
  margin-bottom: 20px;
}

h2 {
  margin-top: 0;
}

.message {
  margin-bottom: 16px;
  padding: 10px 14px;
  background: #eef6ff;
  border: 1px solid #cfe4ff;
  color: #185ea8;
  border-radius: 8px;
}

.form-card,
.table-card {
  background: #fff;
  border: 1px solid #e3e8ee;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
}

.product-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(220px, 1fr));
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group input,
.form-group select {
  padding: 10px 12px;
  border: 1px solid #cfd8dc;
  border-radius: 8px;
  font-size: 1rem;
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 10px;
}

.primary-btn,
.secondary-btn,
.edit-btn,
.delete-btn {
  border: none;
  border-radius: 8px;
  padding: 9px 14px;
  cursor: pointer;
  font-weight: 600;
}

.primary-btn,
.edit-btn {
  background: #1976d2;
  color: white;
}

.secondary-btn {
  background: #eceff1;
  color: #37474f;
}

.delete-btn {
  background: #d32f2f;
  color: white;
}

.table-card {
  overflow-x: auto;
}

.product-table {
  width: 100%;
  border-collapse: collapse;
}

.product-table th,
.product-table td {
  padding: 12px;
  border-bottom: 1px solid #edf1f5;
  text-align: left;
}

.product-table th {
  background: #f8fafc;
}

.actions {
  display: flex;
  gap: 8px;
}

.empty-state {
  text-align: center;
  color: #777;
  padding: 24px;
}
</style>
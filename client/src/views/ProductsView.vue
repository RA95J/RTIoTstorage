<script setup>
import { ref, computed, onMounted } from 'vue'

const products = ref([])
const categories = ref([])
const selectedCategory = ref('')

onMounted(async () => {
  const productRes = await fetch('/api/products')
  products.value = await productRes.json()

  const categoryRes = await fetch('/api/categories')
  categories.value = await categoryRes.json()
})

const categoryOptions = computed(() => {
  const parents = categories.value.filter(category => category.parent_id === null)
  const result = []

  parents.forEach(parent => {
    result.push(parent)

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
  if (!selectedCategory.value) {
    return products.value
  }

  return products.value.filter(
    product => product.category_id === Number(selectedCategory.value)
  )
})

</script>

<template>
  <section>
    <h1>Products</h1>

    <select v-model="selectedCategory">
      <option value="">All categories</option>
      <option
        v-for="category in categoryOptions"
        :key="category.id"
        :value="category.id"
      >
        {{ category.displayName || category.name }}
      </option>
    </select>

    <ul>
      <ul>
        <li v-for="product in filteredProducts" :key="product.id">
          {{ product.id }} {{ product.name }} {{ product.part_number }}
          {{ product.hyperlink }} {{ product.manufacturer }}
          {{ product.category_id }}
      </li>
    </ul>
    </ul>
  </section>
</template>


<style scoped>
h1 {
  margin: 0 0 12px;
  font-size: 2.5rem;
  color: #2c3e50;
}

p {
  margin: 0;
  font-size: 1.1rem;
  color: #444;
}
</style>
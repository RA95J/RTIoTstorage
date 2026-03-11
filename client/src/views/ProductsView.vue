<script setup>
import { ref, computed, onMounted } from 'vue'

const products = ref([])
const search = ref('')

onMounted(async () => {
  const res = await fetch('api/products')
  products.value = await res.json()
})

const filteredProducts = computed(() => {
  return products.value.filter(product =>
    product.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

</script>

<template>
  <section>
    <h1>Products</h1>

    <input v-model="search" type="text" placeholder="Search product" />

    <button>Search</button>

    <ul>
      <li v-for="product in filteredProducts" :key="product.id">
        {{ product.id }}{{ product.name }} {{ product.part_number }} {{ product.hyperlink }} {{ product.manufacturer }} {{ product.category_id }}
      </li>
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
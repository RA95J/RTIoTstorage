<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios';

const products = ref([])
const categories = ref([])
const selectedCategory = ref('')
const searchText = ref('')
const cart = ref([])
const showCart = ref(false)

// tree-routen palauttamat category id:t
const categoryTreeIds = ref([])

const loadProducts = async () => {
  const productRes = await fetch('/api/products')
  products.value = await productRes.json()
}

//Tässä haetaan tuotteet ja kategoriat backendistä kun komponentti latautuu
onMounted(async () => {
  // const productRes = await fetch('/api/products')
  // products.value = await productRes.json()
  loadProducts()

  const categoryRes = await fetch('/api/categories')
  categories.value = await categoryRes.json()
})

// käyttää backendin /api/categories/:id/tree routea
const loadCategoryTree = async (categoryId) => {
  if (!categoryId) {
    categoryTreeIds.value = []
    return
  }

  const res = await fetch(`/api/categories/${categoryId}/tree`)
  const data = await res.json()

  if (!res.ok) {
    console.error(data.error || 'Kategoriapuun haku epäonnistui')
    categoryTreeIds.value = []
    return
  }

  // kerätään valittu kategoria + kaikki lapset rekursiivisesti
  const ids = []

  const collectIds = (node) => {
    ids.push(Number(node.id))

    if (node.Children && Array.isArray(node.Children)) {
      node.Children.forEach(child => collectIds(child))
    }
  }

  collectIds(data)
  categoryTreeIds.value = ids
}

// aina kun valittu kategoria vaihtuu, haetaan sen tree backendistä
watch(selectedCategory, async (newValue) => {
  await loadCategoryTree(newValue)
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
        displayName: `- ${child.name}`
      })
    })
  })

  return result
})

const filteredProducts = computed(() => {
  let result = products.value

  // käyttää tree-routen palauttamia id:itä
  if (selectedCategory.value) {
    result = result.filter(product =>
      categoryTreeIds.value.includes(Number(product.category_id))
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
        product.category_id,
        product.quantity
      ]

      return valuesToSearch.some(value =>
        String(value ?? '').toLowerCase().includes(query)
      )
    })
  }

  return result
})
//Tähän muokkaus vastaamaan sitä että product taulussa on quantity eikä shelf_productissa
// Tässä käyttäjä on vakiona 2 Pasi Kaunisto ja note on valmiina, TODO: Se pitäisi pystyä laittamaan itse käyttäjän
const makeLoan = async () => {
  try {
     const loanData = {
      userId: 2,
      note: 'TEST Loan from user 2',
      active: true
     };


    // POST-pyyntö lainan luomiseksi
    const loanResponse = await axios.post('/api/loan', loanData);
    const loanId = loanResponse.data.loan.id; // Oletetaan, että API palauttaa lainan ID:n


    // Lisätään jokainen kärryssä oleva tuote lainatuotteisiin
    for (const item of cart.value) {
      const loanProductData = {
        loanId: loanId,
        productId: item.product_id,
        quantity: item.quantity,
      };

      // POST-pyyntö lainatuotteen lisäämiseksi
      await axios.post('/api/loanproduct', loanProductData);
      
      // Päivitä tuotteen hyllymäärä tässä tarvittaessa
      await axios.put(`/api/products/updquantity/${item.product_id}`, {
        quantity: -item.quantity, // Vähennetään hyllymäärää
      });

      loadProducts()

    }

    // Tyhjennetään kärry lainan jälkeen !!
    cart.value = [];
    alert('Laina luotu onnistuneesti!');
  }catch(error){
    console.log('VIRHE lainan luomisen aikana: ', error);
    alert('Lainan luominen epäonnistui. Tarkista konsoli virheilmoituksista: ');
  }
}

const getCategoryName = (categoryId) => {
  const category = categories.value.find(cat => cat.id === categoryId)
  return category ? category.name : '-'
}

const getShelfLabel = (product) => {
  const shelfProduct = product.ShelfProducts?.[0]
  const shelf = shelfProduct?.Shelf

  return shelf ? `${shelf.location} / ${shelf.shelf_space}` : '-'
}

//Tähän muokkaus vastaamaan sitä että product taulussa on quantity eikä shelf_productissa
const addToCart = (product, quantity) => {
  if (quantity > 0 && quantity <= product.quantity) {
    cart.value.push({
      product_id: product.id,
      name: product.name,
      quantity: quantity,
    });
  }
};



const toggleCart = () => {
  showCart.value = !showCart.value
}


</script>

<template>
  <section class="products-page">
    <div class="page-header">
      <h1>Products</h1>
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
              <span class="stock-value stock-green">
                  {{ product.quantity }}
              </span>
            </td>
            <td>
              <input type="number" 
              min="0" 
              :max="product.quantity"
              v-model.number="product.inputQuantity"
              placeholder="Amount"
              >
              <button @click="addToCart(product, product.inputQuantity)"
                :disabled="product.inputQuantity <= 0 || product.inputQuantity > product.quantity"
              >             
                Add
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

  <div>
    <button class="toggle-cart" @click="toggleCart">Show Loancart</button>

    <div class="loan-cart" v-if="showCart">
        <h2>Loancart</h2>
        <ul>
          <li v-for="product in cart" :key="product.product_id">
            ID: {{ product.product_id}} Product Name: {{ product.name}}, Amount: {{ product.quantity }}
          </li>
        </ul>
        <button class="submit-loan" @click="makeLoan">Start Loaning</button>
    </div>
  </div>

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
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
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


.empty-state {
  text-align: center;
  color: #777;
  padding: 24px;
}

/* Lisää tyylit lainakärrylle */
.loan-cart {
    position: fixed; /* Kiinnitetään oikeaan laitaan */
    right: 0;
    top: 20%;
    width: 300px;
    background: #f9f9f9;
    border: 1px solid #ccc;
    padding: 15px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.toggle-cart {
    position: fixed;
    right: 320px; /* Lainakärryn leveyden mukaan */
    top: 20%;
    cursor: pointer;
    padding: 10px;
    background-color: #007BFF;
    color: white;
    border: none;
    border-radius: 5px;
}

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

  .product-table tbody tr:has(.empty-state) {
    display: block;
  }

  .product-table .empty-state::before {
    content: none;
  }

  .toggle-cart {
    position: static;
    margin: 16px 0;
  }

  .loan-cart {
    position: static;
    width: 100%;
    margin-bottom: 20px;
    box-shadow: none;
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
}


</style>
import { createRouter, createWebHistory } from 'vue-router'
import Users from '../views/UsersView.vue'
import Products from '../views/ProductsView.vue'
import Loans from '../views/LoansView.vue'
import Shelves from '../views/ShelvesView.vue'
import ManageProductsView from '../views/ManageProductsView.vue'

const routes = [
  {
    path: '/users',
    component: Users
  },
  {
    path: '/products',
    component: Products
  },
  {
    path: '/loans',
    component: Loans
  },
  {
    path: '/shelves',
    component: Shelves
  },
  {
    path: '/manage-products',
    component: ManageProductsView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
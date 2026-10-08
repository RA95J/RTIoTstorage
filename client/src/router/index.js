import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import Users from '../views/UsersView.vue'
import Products from '../views/ProductsView.vue'
import Loans from '../views/LoansView.vue'
import Shelves from '../views/ShelvesView.vue'
import ManageProductsView from '../views/ManageProductsView.vue'

const routes = [
  {
    path: '/login',
    component: LoginView
  },
  {
    path: '/users',
    component: Users,
    meta: { requiresAuth: true,
      roles: ['admin']
     }
  },
  {
    path: '/products',
    component: Products,
    meta: { requiresAuth: true,
      roles: ['admin', 'user']
     }
  },
  {
    path: '/loans',
    component: Loans,
    meta: { requiresAuth: true,
      roles: ['admin', 'user']
     }
  },
  {
    path: '/shelves',
    component: Shelves,
    meta: { requiresAuth: true,
      roles: ['admin']
     }
  },
  {
    path: '/manage-products',
    component: ManageProductsView,
    meta: { requiresAuth: true,
      roles: ['admin']
     }
  },
  { path: '/:pathMatch(.*)*', redirect: '/login' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (to.path === '/' && user) {
    if (user.role === 'admin') return next('/manage-products')
    if (user.role === 'user') return next('/products')
  }

  if (to.meta.requiresAuth && !user) {
    return next('/')
  }

  if (to.meta.roles && !to.meta.roles.includes(user.role)) {
    if (user?.role === 'admin') return next('/manage-products')
    if (user?.role === 'user') return next('/products')
  }

  next()
})

export default router
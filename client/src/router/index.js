import { createRouter, createWebHistory } from 'vue-router'
import {auth} from '../auth'
import LoginView from '../views/LoginView.vue'
import Users from '../views/UsersView.vue'
import Products from '../views/ProductsView.vue'
import Loans from '../views/LoansView.vue'
import Shelves from '../views/ShelvesView.vue'
import ManageProductsView from '../views/ManageProductsView.vue'
import CategoriesView from '@/views/CategoriesView.vue'

const routes = [
  {
    path: '/login',
    component: LoginView
  },
  {
    path: '/users',
    component: Users,
    meta: { requiresAuth: true,
      roles: ['admin', 'root']
     }
  },
  {
    path: '/products',
    component: Products,
    meta: { requiresAuth: true,
      roles: ['admin', 'user', 'root']
     }
  },
  {
    path: '/loans',
    component: Loans,
    meta: { requiresAuth: true,
      roles: ['admin', 'user', 'root']
     }
  },
  {
    path: '/shelves',
    component: Shelves,
    meta: { requiresAuth: true,
      roles: ['admin', 'root']
     }
  },
  {
    path: '/manage-products',
    component: ManageProductsView,
    meta: { requiresAuth: true,
      roles: ['admin', 'root']
     }
  },
  { path: '/:pathMatch(.*)*', redirect: '/login' },
  {
    path: '/categories',
    component: CategoriesView,
    meta: { requiresAuth: true,
      roles: ['admin', 'root']
     }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})
//Router guard below
// router.beforeEach(async (to) => {
//   if (!auth.loaded) await auth.fetchMe()       // no store call needed

//   const user = auth.user
//   const home = user?.role === 'user' ? '/products' : '/manage-products'

//   if (to.path === '/login') return user ? home : true
//   if (to.meta.requiresAuth && !user) return '/login'
//   if (to.meta.roles && !to.meta.roles.includes(user.role)) return home

//   return true
// })

router.beforeEach(async (to) => {
  if (!auth.loaded) await auth.fetchMe()

  const user = auth.user
  const home = user?.role === 'user' ? '/products' : '/manage-products'

  if (to.path === '/login') return user ? home : true
  if (to.meta.requiresAuth && !user) return '/login'

  if (to.meta.roles && !to.meta.roles.includes(user.role)) {
    // never redirect to the page we're already heading to
    return to.path === home ? '/login' : home
  }

  return true
})

// router.beforeEach((to, from, next) => {
//   const user = JSON.parse(localStorage.getItem('user') || 'null')

//   if (to.path === '/' && user) {
//     if (user.role === 'admin') return next('/manage-products')
//     if (user.role === 'user') return next('/products')
//   }

//   if (to.meta.requiresAuth && !user) {
//     return next('/')
//   }

//   if (to.meta.roles && !to.meta.roles.includes(user.role)) {
//     if (user?.role === 'admin') return next('/manage-products')
//     if (user?.role === 'user') return next('/products')
//   }

//   next()
// })

export default router
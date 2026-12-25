import {
  createRouter,
  createWebHistory,
  START_LOCATION,
  type RouteRecordRaw,
} from "vue-router";

import Home from "../views/Home.vue";

const routes: RouteRecordRaw[] = [
  { path: "/", name: 'home',component: Home },
  { path: "/detail", name: "detail", component: () => import('../views/Detail.vue') },
  { path: "/favorites", name: "favorites", component: () => import('../views/Favorites.vue') },
  { path: "/history", name: "history", component: () => import('../views/History.vue') },
  { path: "/favorites/:slug", name: "favorite-details", component: () => import('../views/Detail.vue'), props: { isFavorite: true }},
  { path: "/:slug", name: "details", component: () => import('../views/Detail.vue'), props: { isFavorite: false }}
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Cada página se abre desde arriba, también al actualizar (START_LOCATION: la app recién carga).
  // Solo al volver atrás o adelante se recupera la posición anterior
  scrollBehavior: (_to, from, savedPosition) =>
    from !== START_LOCATION && savedPosition ? savedPosition : { top: 0 },
});

export default router;

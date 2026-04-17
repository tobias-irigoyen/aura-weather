import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";

import Home from "../views/Home.vue";

const routes: RouteRecordRaw[] = [
  { path: "/", name: 'home',component: Home },
  { path: "/detail", name: "detail", component: () => import('../views/Detail.vue') },
  { path: "/favorites", name: "favorites", component: () => import('../views/Favorites.vue') },
  { path: "/history", name: "history", component: () => import('../views/History.vue') },
  { path: "/settings", name: "settings", component: () => import('../views/Settings.vue') },
  { path: "/favorites/:slug", name: "favorite-details", component: () => import('../views/Detail.vue'), props: { isFavorite: true }},
  { path: "/:slug", name: "details", component: () => import('../views/Detail.vue'), props: { isFavorite: false }}
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;

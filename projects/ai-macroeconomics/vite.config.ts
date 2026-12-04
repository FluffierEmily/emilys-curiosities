import { defineProjectConfig } from '@curiosities/config/vite';

// Served at /<folder name>/ in production.
export default defineProjectConfig(import.meta.url);

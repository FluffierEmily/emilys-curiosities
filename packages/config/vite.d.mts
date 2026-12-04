import type { UserConfig } from 'vite';

export function defineSiteConfig(configUrl: string, options?: { base?: string }): UserConfig;
export function defineProjectConfig(configUrl: string): UserConfig;

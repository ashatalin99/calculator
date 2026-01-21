/**
 * Type declarations for Next.js modules
 * These are optional peer dependencies
 */

declare module 'next/cache' {
  export function revalidateTag(tag: string): void;
  export function revalidatePath(path: string): void;
}

// Extend fetch RequestInit with Next.js-specific options
declare global {
  interface RequestInit {
    next?: {
      revalidate?: number | false;
      tags?: string[];
    };
  }
}

export {};

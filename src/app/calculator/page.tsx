/**
 * Calculator Page - Server Component
 *
 * This is a Next.js App Router page that fetches calculator configuration
 * from the CMS and renders the OfferCalculator client component.
 *
 * Features:
 * - Server-side data fetching (RSC)
 * - Automatic caching (ISR)
 * - Error handling
 * - TypeScript type safety
 */

import { Suspense } from 'react';
import { OfferCalculator } from '@/components/calculator/OfferCalculator';
import {
  fetchCalculatorConfig,
  getMockCalculatorConfig,
} from '@/lib/cms/fetchCalculatorConfig';

/**
 * Page metadata (Next.js 13+ App Router)
 */
export const metadata = {
  title: 'Device Offer Calculator',
  description: 'Get an instant offer for your device',
};

/**
 * Page component props from Next.js routing
 */
interface CalculatorPageProps {
  searchParams: {
    deviceId?: string;
    showBreakdown?: string;
  };
}

/**
 * Calculator Page (Server Component)
 *
 * This page:
 * 1. Extracts deviceId from URL params
 * 2. Fetches calculator config from CMS
 * 3. Handles errors gracefully
 * 4. Renders the client-side calculator component
 *
 * @example
 * // URL: /calculator?deviceId=7885
 * // URL: /calculator?deviceId=7885&showBreakdown=true
 */
export default async function CalculatorPage({
  searchParams,
}: CalculatorPageProps) {
  // Extract params
  const deviceId = searchParams.deviceId || '7885'; // Default device ID
  const showBreakdown = searchParams.showBreakdown === 'true';

  // Determine if we should use mock data (for development)
  const useMockData = process.env.USE_MOCK_CALCULATOR_DATA === 'true';

  try {
    // Fetch calculator configuration
    const config = useMockData
      ? getMockCalculatorConfig(deviceId)
      : await fetchCalculatorConfig(deviceId);

    return (
      <main className="calculator-page">
        <Suspense fallback={<CalculatorSkeleton />}>
          <OfferCalculator config={config} showBreakdown={showBreakdown} />
        </Suspense>
      </main>
    );
  } catch (error) {
    // Handle fetch/validation errors
    console.error('[CalculatorPage] Error loading calculator:', error);

    return (
      <main className="calculator-page">
        <CalculatorErrorState
          deviceId={deviceId}
          error={error instanceof Error ? error : new Error('Unknown error')}
        />
      </main>
    );
  }
}

/**
 * Loading skeleton shown while calculator is being fetched.
 * This is displayed during server-side data fetching.
 *
 * @private
 */
function CalculatorSkeleton() {
  return (
    <div className="calculator-skeleton">
      <div className="skeleton skeleton--header" />
      <div className="skeleton skeleton--tabs" />
      <div className="skeleton skeleton--content" />
      <div className="skeleton skeleton--price" />

      <style jsx>{`
        .calculator-skeleton {
          max-width: 800px;
          margin: 0 auto;
          padding: 2rem;
        }

        .skeleton {
          background: linear-gradient(
            90deg,
            #f0f0f0 25%,
            #e0e0e0 50%,
            #f0f0f0 75%
          );
          background-size: 200% 100%;
          animation: loading 1.5s ease-in-out infinite;
          border-radius: 8px;
          margin-bottom: 1rem;
        }

        .skeleton--header {
          height: 80px;
        }

        .skeleton--tabs {
          height: 60px;
        }

        .skeleton--content {
          height: 200px;
        }

        .skeleton--price {
          height: 120px;
        }

        @keyframes loading {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }
      `}</style>
    </div>
  );
}

/**
 * Error state displayed when calculator config fails to load.
 * Shows user-friendly message with retry option.
 *
 * @private
 */
function CalculatorErrorState({
  deviceId,
  error,
}: {
  deviceId: string;
  error: Error;
}) {
  return (
    <div className="calculator-error-state">
      <h1>Unable to Load Calculator</h1>
      <p>
        We&apos;re sorry, but we couldn&apos;t load the calculator for this
        device. This might be a temporary issue.
      </p>

      <div className="calculator-error-state__actions">
        <a
          href={`/calculator?deviceId=${deviceId}`}
          className="calculator-error-state__button"
        >
          Try Again
        </a>
        <a href="/" className="calculator-error-state__button--secondary">
          Go Home
        </a>
      </div>

      {process.env.NODE_ENV === 'development' && (
        <details className="calculator-error-state__details">
          <summary>Error Details (Development Only)</summary>
          <pre>{error.message}</pre>
          <pre>{error.stack}</pre>
        </details>
      )}

      <style jsx>{`
        .calculator-error-state {
          max-width: 600px;
          margin: 4rem auto;
          padding: 2rem;
          text-align: center;
        }

        .calculator-error-state h1 {
          color: #d9534f;
          margin-bottom: 1rem;
        }

        .calculator-error-state p {
          color: #666;
          margin-bottom: 2rem;
          line-height: 1.6;
        }

        .calculator-error-state__actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-bottom: 2rem;
        }

        .calculator-error-state__button {
          padding: 0.75rem 1.5rem;
          background: #007bff;
          color: white;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 600;
          transition: background 0.2s ease;
        }

        .calculator-error-state__button:hover {
          background: #0056b3;
        }

        .calculator-error-state__button--secondary {
          padding: 0.75rem 1.5rem;
          background: #6c757d;
          color: white;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 600;
          transition: background 0.2s ease;
        }

        .calculator-error-state__button--secondary:hover {
          background: #5a6268;
        }

        .calculator-error-state__details {
          text-align: left;
          background: #f5f5f5;
          padding: 1rem;
          border-radius: 4px;
          margin-top: 2rem;
          font-size: 0.875rem;
        }

        .calculator-error-state__details pre {
          overflow-x: auto;
          margin: 0.5rem 0 0 0;
        }
      `}</style>
    </div>
  );
}

/**
 * Generate static params for static generation (optional).
 * Uncomment and customize if you want to pre-generate pages at build time.
 *
 * @example
 * export async function generateStaticParams() {
 *   // Fetch list of device IDs from your CMS
 *   const deviceIds = await fetchAllDeviceIds();
 *
 *   return deviceIds.map((deviceId) => ({
 *     deviceId: String(deviceId),
 *   }));
 * }
 */

/**
 * Configure revalidation (ISR).
 * Set to false for static generation, or a number for ISR.
 *
 * @example
 * export const revalidate = 3600; // Revalidate every hour
 */
// export const revalidate = 3600;

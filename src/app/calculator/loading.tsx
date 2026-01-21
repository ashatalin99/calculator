/**
 * Loading State for Calculator Page
 *
 * This component is automatically shown by Next.js App Router
 * while the page.tsx component is loading (during SSR or data fetching).
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/loading
 */

export default function Loading() {
  return (
    <div className="calculator-loading">
      <div className="calculator-loading__container">
        {/* Header Skeleton */}
        <div className="skeleton skeleton--header">
          <div className="skeleton__line skeleton__line--title" />
          <div className="skeleton__line skeleton__line--subtitle" />
        </div>

        {/* Condition Tabs Skeleton */}
        <div className="skeleton skeleton--section">
          <div className="skeleton__line skeleton__line--heading" />
          <div className="skeleton skeleton--tabs">
            <div className="skeleton__tab" />
            <div className="skeleton__tab" />
            <div className="skeleton__tab" />
            <div className="skeleton__tab" />
          </div>
        </div>

        {/* Defects Toggle Skeleton */}
        <div className="skeleton skeleton--section">
          <div className="skeleton__line skeleton__line--heading" />
          <div className="skeleton skeleton--toggle">
            <div className="skeleton__radio" />
            <div className="skeleton__radio" />
          </div>
        </div>

        {/* Price Display Skeleton */}
        <div className="skeleton skeleton--price">
          <div className="skeleton__price-label" />
          <div className="skeleton__price-value" />
        </div>
      </div>

      <style jsx>{`
        .calculator-loading {
          max-width: 800px;
          margin: 0 auto;
          padding: 2rem;
          animation: fadeIn 0.3s ease-in;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .calculator-loading__container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        /* Skeleton Base Styles */
        .skeleton {
          background: #f9f9f9;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1.5rem;
          position: relative;
          overflow: hidden;
        }

        .skeleton::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.6),
            transparent
          );
          animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
          0% {
            left: -100%;
          }
          100% {
            left: 100%;
          }
        }

        /* Header Skeleton */
        .skeleton--header {
          text-align: center;
          padding: 2rem;
          background: transparent;
          border: none;
        }

        .skeleton__line {
          height: 20px;
          background: #e0e0e0;
          border-radius: 4px;
          margin-bottom: 0.75rem;
          animation: pulse 1.5s ease-in-out infinite;
        }

        .skeleton__line--title {
          height: 32px;
          max-width: 500px;
          margin: 0 auto 1rem auto;
        }

        .skeleton__line--subtitle {
          height: 20px;
          max-width: 400px;
          margin: 0 auto;
        }

        .skeleton__line--heading {
          height: 24px;
          max-width: 300px;
          margin-bottom: 1rem;
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        /* Tabs Skeleton */
        .skeleton--tabs {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.5rem;
          padding: 0;
        }

        .skeleton__tab {
          height: 80px;
          background: #e0e0e0;
          border-radius: 6px;
          animation: pulse 1.5s ease-in-out infinite;
        }

        .skeleton__tab:nth-child(1) {
          animation-delay: 0s;
        }

        .skeleton__tab:nth-child(2) {
          animation-delay: 0.1s;
        }

        .skeleton__tab:nth-child(3) {
          animation-delay: 0.2s;
        }

        .skeleton__tab:nth-child(4) {
          animation-delay: 0.3s;
        }

        /* Toggle Skeleton */
        .skeleton--toggle {
          display: flex;
          gap: 1.5rem;
          padding: 0;
        }

        .skeleton__radio {
          height: 50px;
          flex: 1;
          background: #e0e0e0;
          border-radius: 6px;
          animation: pulse 1.5s ease-in-out infinite;
        }

        .skeleton__radio:nth-child(1) {
          animation-delay: 0s;
        }

        .skeleton__radio:nth-child(2) {
          animation-delay: 0.2s;
        }

        /* Price Skeleton */
        .skeleton--price {
          padding: 2rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          text-align: center;
        }

        .skeleton__price-label {
          height: 20px;
          max-width: 150px;
          margin: 0 auto 1rem auto;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 4px;
          animation: pulse 1.5s ease-in-out infinite;
        }

        .skeleton__price-value {
          height: 60px;
          max-width: 200px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.4);
          border-radius: 8px;
          animation: pulse 1.5s ease-in-out infinite;
        }

        /* Responsive */
        @media (max-width: 640px) {
          .calculator-loading {
            padding: 1rem;
          }

          .skeleton--tabs {
            grid-template-columns: 1fr 1fr;
            gap: 0.5rem;
          }

          .skeleton--toggle {
            flex-direction: column;
            gap: 0.75rem;
          }
        }
      `}</style>
    </div>
  );
}

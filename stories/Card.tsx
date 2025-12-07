import * as React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  image?: string;
  price?:number
  footer?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  variant?: 'default' | 'simple';
}

export const Card: React.FC<CardProps> = ({
  title,
  description,
  image,
  footer,
  price,
  actions,
  className,
  variant = 'default',
  ...props
}) => {
  if (variant === 'simple') {
    return (
      <div className={["bg-neutral-primary-soft block max-w-sm p-6 border border-default rounded-base shadow-xs", className].filter(Boolean).join(' ')} {...props}>
        {image && (
          <a href="#">
            <img className="rounded-base" src={image} alt={title || ''} />
          </a>
        )}
        {title && (
          <a href="#">
            <h5 className="mt-6 mb-2 text-2xl font-semibold tracking-tight text-heading">{title}</h5>
          </a>
        )}
        {description && (
          <p className="mb-3 text-body">{description}</p>
        )}
        {price && (
          <p className="mb-3 text-body text-pink-600 text-lg font-bold">Lkr {price}</p>
        )}
        {footer}
      </div>
    );
  }
  // Default variant
  return (
    <div
      className={["bg-white dark:bg-neutral-900 shadow-md rounded-lg overflow-hidden border border-gray-200 dark:border-neutral-800 flex flex-col", className].filter(Boolean).join(' ')}
      {...props}
    >
      {/* IMAGE */}
      {image && (
        <div className="w-full h-48 overflow-hidden relative">
          <img
            src={image}
            alt={title || "Card image"}
            className="object-cover w-full h-full"
          />
        </div>
      )}
      {/* CONTENT */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {title && (
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>
          )}
          {description && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {description}
            </p>
          )}
        </div>
        {/* ACTIONS */}
        {actions && <div className="mt-4 flex space-x-2">{actions}</div>}
        {/* FOOTER */}
        {footer && <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">{footer}</div>}
      </div>
    </div>
  );
};

import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  layout?: 'horizontal' | 'stacked';
}

const LOGO_HORIZONTAL_LIGHT = '/assets/aistudio/logo_hongson_horizontal.png';
const LOGO_HORIZONTAL_DARK = '/assets/aistudio/logo_hongson_horizontal_dark.png';
const LOGO_STACKED_LIGHT = '/assets/aistudio/logo_hongson_stacked.png';

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  layout = 'horizontal'
}) => {
  const src =
    variant === 'dark'
      ? LOGO_HORIZONTAL_DARK
      : layout === 'stacked'
      ? LOGO_STACKED_LIGHT
      : LOGO_HORIZONTAL_LIGHT;

  const sizeClass =
    layout === 'stacked'
      ? size === 'lg'
        ? 'h-32 sm:h-40 w-auto'
        : size === 'sm'
        ? 'h-16 w-auto'
        : 'h-24 w-auto'
      : size === 'lg'
      ? 'h-12 sm:h-14 w-auto'
      : size === 'sm'
      ? 'h-8 sm:h-9 w-auto'
      : 'h-10 sm:h-11 w-auto';

  return (
    <div className="inline-flex items-center select-none">
      <img
        src={src}
        alt="Hồng Sơn Studio"
        referrerPolicy="no-referrer"
        className={`${sizeClass} object-contain`}
      />
    </div>
  );
};

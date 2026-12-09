import React from "react";

interface BrandLogoProps {
  variant?: "hero" | "header";
  showTagline?: boolean;
  className?: string;
}

/**
 * Logomarca vetorial oficial I.Acessórios — fundo 100% transparente para modo claro,
 * sem recipientes ou caixas, com presença imponente.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "header",
  className = "",
}) => {
  const isHero = variant === "hero";

  return (
    <div
      className={`inline-flex items-center justify-center select-none bg-transparent ${className}`}
      aria-label="I.Acessórios"
    >
      {/* Monograma vetorial IA com fundo 100% transparente */}
      <svg
        viewBox="0 0 132 104"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={
          isHero
            ? "h-24 sm:h-28 w-auto shrink-0 drop-shadow-[0_3px_10px_rgba(11,45,107,0.16)]"
            : "h-10 sm:h-11 w-auto shrink-0"
        }
        role="img"
        aria-hidden="true"
      >
        {/* Perna esquerda inclinada (I) */}
        <path
          d="M27 10C28.2 6.8 31.2 5 34.6 5H50.5C52.5 5 53.9 7 53.1 8.9L30.2 68.5C24.5 74.2 17.5 81.2 10.5 89.2C9.2 90.7 6.8 89.4 7.4 87.5L27 10Z"
          fill="#0B2D6B"
        />

        {/* Corpo superior do A (ápice e pernas superiores acima do arco) */}
        <path
          d="M57.5 11.5C60.2 6.9 65.2 4.5 70.5 4.5H77.5C81.8 4.5 85.7 6.9 87.6 10.8L108.6 52.8C101.8 49.8 94.2 47.9 86.2 47.4L73.2 22.8L58.8 50.4C52.2 52.8 45.6 56.2 39.2 60.6L57.5 11.5Z"
          fill="#0B2D6B"
        />

        {/* Triângulo interno inferior do A */}
        <path
          d="M72.4 64.2L84.8 88.5H50.5C55.5 78.2 63.2 70.2 72.4 64.2Z"
          fill="#0B2D6B"
        />

        {/* Arco dinâmico laranja principal */}
        <path
          d="M6.5 96.5C25.5 72.5 57.5 52.2 91.5 54.5C95.2 54.8 98.6 55.4 101.8 56.3L116.5 88.5H105.8L93.5 64.8C65.5 60.8 35.8 74.8 9.2 98.2C7.8 99.4 5.4 98.0 6.5 96.5Z"
          fill="#FF7A00"
        />

        {/* Faixa paralela direita do arco laranja */}
        <path
          d="M107.2 58.1C110.8 59.4 114.2 61.1 117.3 63.1L128.5 88.5H120.2L107.2 58.1Z"
          fill="#FF7A00"
        />
      </svg>
    </div>
  );
};

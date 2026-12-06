import { Box, SvgIcon } from '@mui/material';

const SIZES = {
  medium: { icon: 28, font: '1.25rem' },
  large: { icon: 44, font: '2rem' },
};

/**
 * Logo de Squared²: ícono cuadrado propio (SVG) y la palabra «Squared» con el «²» en lima de la marca.
 * Responsable: Jhostin (Persona A)
 * Props: size ('medium' por defecto o 'large').
 * El texto hereda el color del contenedor; el cuadrado menor y el «²» usan `brand.lime` en ambos modos.
 * Se anuncia como una sola imagen con `aria-label="Squared²"`.
 */
export default function BrandLogo({ size = 'medium' }) {
  const { icon, font } = SIZES[size] ?? SIZES.medium;

  return (
    <Box
      role="img"
      aria-label="Squared²"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, flexShrink: 0, color: 'inherit' }}
    >
      <SvgIcon
        aria-hidden
        viewBox="0 0 24 24"
        sx={(theme) => ({ width: icon, height: icon, '& .brand-accent': { fill: theme.vars.palette.brand.lime } })}
      >
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <rect className="brand-accent" x="12.5" y="5" width="6.5" height="6.5" rx="1.5" />
      </SvgIcon>
      <Box
        component="span"
        aria-hidden
        sx={{ fontSize: font, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}
      >
        Squared
        <Box component="sup" sx={{ color: 'brand.lime', fontSize: '0.6em', ml: 0.25 }}>²</Box>
      </Box>
    </Box>
  );
}

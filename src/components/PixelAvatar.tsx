import React from 'react';
import {
  DEFAULT_PIXEL_AVATAR,
  outlineFor,
  shadeHex,
  type PixelAvatarConfig,
} from '../lib/pixelAvatar';

interface PixelAvatarProps {
  config?: PixelAvatarConfig;
  size?: number;
  mode?: 'full' | 'avatar';
  showBg?: boolean;
  eyesClosed?: boolean;
  className?: string;
}

/** Draw a crisp integer pixel rectangle (helper keeps SVG markup tidy). */
const px = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  key?: string,
  opacity?: number,
) => (
  <rect
    key={key}
    x={x}
    y={y}
    width={w}
    height={h}
    fill={fill}
    opacity={opacity}
  />
);

/**
 * 100% original layered chibi pastel pixel-art avatar renderer (32x38 pixel grid).
 * Layers: Background -> Back Hair/Hijab -> Body & Outfit -> Head/Ears ->
 * Face & Eyes -> Front Hair/Hijab Frame -> Accessories.
 */
export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  config,
  size = 160,
  mode = 'full',
  showBg = true,
  eyesClosed = false,
  className = '',
}) => {
  const c = config ?? DEFAULT_PIXEL_AVATAR;

  // Derived warm shades for soft pixel-art outlines & volume
  const skinOut = outlineFor(c.skin, 0.34);
  const skinShade = shadeHex(c.skin, -0.1);
  const blush = '#f49cb8';

  const hairOut = outlineFor(c.hairColor, 0.4);
  const hairShade = shadeHex(c.hairColor, -0.18);
  const hairHi = shadeHex(c.hairColor, 0.28);

  const eyeOut = outlineFor(c.eyeColor, 0.45);
  const eyeHi = shadeHex(c.eyeColor, 0.35);

  const outColor = c.outfitColor;
  const outOut = outlineFor(outColor, 0.36);
  const outShade = shadeHex(outColor, -0.15);
  const outHi = shadeHex(outColor, 0.28);

  const accColor = c.accessoryColor;
  const accOut = outlineFor(accColor, 0.38);
  const accShade = shadeHex(accColor, -0.16);
  const accHi = shadeHex(accColor, 0.32);

  const bgAccent = shadeHex(c.bgColor, -0.14);
  const bgSpark = '#ffffff';
  const bottomColor =
    c.gender === 'boy'
      ? '#4b5568'
      : c.outfitStyle === 'dress'
        ? outShade
        : shadeHex(outColor, -0.22);
  const bottomOut = outlineFor(bottomColor, 0.34);
  const shoeColor = c.gender === 'boy' ? '#4a3d3c' : shadeHex(outColor, -0.45);
  const shoeOut = outlineFor(shoeColor, 0.3);

  const isAvatar = mode === 'avatar';
  const viewBox = isAvatar ? '3 1 26 26' : '0 0 32 38';
  const height = isAvatar ? size : Math.round((size * 38) / 32);

  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={height}
      shapeRendering="crispEdges"
      className={`pixel-avatar-svg ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      {/* LAYER 1: Pastel background & optional pixel pattern */}
      {showBg && (
        <g>
          {px(0, 0, 32, 38, c.bgColor)}
          {c.bgPattern === 'stars' && (
            <>
              {px(4, 5, 1, 3, bgSpark)}
              {px(3, 6, 3, 1, bgSpark)}
              {px(27, 8, 1, 3, bgSpark)}
              {px(26, 9, 3, 1, bgSpark)}
              {px(6, 20, 1, 1, bgAccent)}
              {px(25, 22, 1, 1, bgSpark)}
              {px(5, 29, 1, 3, bgSpark)}
              {px(4, 30, 3, 1, bgSpark)}
              {px(26, 31, 1, 1, bgAccent)}
            </>
          )}
          {c.bgPattern === 'dots' && (
            <>
              {px(4, 5, 1, 1, bgAccent)}
              {px(11, 3, 1, 1, bgSpark)}
              {px(26, 6, 1, 1, bgAccent)}
              {px(28, 15, 1, 1, bgSpark)}
              {px(3, 16, 1, 1, bgSpark)}
              {px(5, 25, 1, 1, bgAccent)}
              {px(26, 24, 1, 1, bgAccent)}
              {px(4, 33, 1, 1, bgSpark)}
              {px(27, 32, 1, 1, bgSpark)}
            </>
          )}
          {c.bgPattern === 'hearts' && (
            <>
              {/* Tiny left heart */}
              {px(3, 7, 1, 1, '#f49cb8')}
              {px(5, 7, 1, 1, '#f49cb8')}
              {px(3, 8, 3, 1, '#f49cb8')}
              {px(4, 9, 1, 1, '#f49cb8')}
              {/* Tiny right heart */}
              {px(26, 11, 1, 1, bgSpark)}
              {px(28, 11, 1, 1, bgSpark)}
              {px(26, 12, 3, 1, bgSpark)}
              {px(27, 13, 1, 1, bgSpark)}
              {/* Bottom tiny heart */}
              {px(4, 27, 1, 1, bgSpark)}
              {px(6, 27, 1, 1, bgSpark)}
              {px(4, 28, 3, 1, bgSpark)}
              {px(5, 29, 1, 1, bgSpark)}
            </>
          )}
        </g>
      )}

      {/* Soft ground shadow in full mode */}
      {!isAvatar && px(10, 35, 12, 2, shadeHex(c.bgColor, -0.18), undefined, 0.5)}

      {/* LAYER 2: Back Hair / Hijab Drape */}
      <g>
        {c.hairStyle === 'long' && (
          <>
            {px(6, 9, 20, 17, hairOut)}
            {px(7, 10, 18, 15, c.hairColor)}
            {px(6, 24, 2, 2, hairOut)}
            {px(24, 24, 2, 2, hairOut)}
            {px(7, 24, 18, 1, hairShade)}
            {px(8, 12, 1, 12, hairShade)}
            {px(23, 12, 1, 12, hairShade)}
          </>
        )}
        {c.hairStyle === 'wavy' && (
          <>
            {px(6, 9, 20, 14, hairOut)}
            {px(5, 13, 22, 8, hairOut)}
            {px(5, 21, 22, 5, hairOut)}
            {px(6, 14, 20, 11, c.hairColor)}
            {px(7, 10, 18, 15, c.hairColor)}
            {px(6, 16, 1, 2, hairShade)}
            {px(25, 16, 1, 2, hairShade)}
            {px(6, 22, 1, 3, hairShade)}
            {px(25, 22, 1, 3, hairShade)}
            {px(8, 25, 16, 1, hairShade)}
          </>
        )}
        {c.hairStyle === 'braids' && (
          <>
            {px(7, 9, 18, 11, hairOut)}
            {px(8, 10, 16, 9, c.hairColor)}
            {/* Left hanging braid */}
            {px(5, 16, 4, 12, hairOut)}
            {px(6, 17, 2, 10, c.hairColor)}
            {px(6, 19, 2, 1, hairShade)}
            {px(6, 22, 2, 1, hairShade)}
            {px(6, 24, 2, 1, accColor)}
            {px(6, 26, 2, 1, hairShade)}
            {/* Right hanging braid */}
            {px(23, 16, 4, 12, hairOut)}
            {px(24, 17, 2, 10, c.hairColor)}
            {px(24, 19, 2, 1, hairShade)}
            {px(24, 22, 2, 1, hairShade)}
            {px(24, 24, 2, 1, accColor)}
            {px(24, 26, 2, 1, hairShade)}
          </>
        )}
        {c.hairStyle === 'short' && (
          <>
            {px(7, 8, 18, 10, hairOut)}
            {px(8, 9, 16, 8, c.hairColor)}
          </>
        )}
        {c.hairStyle === 'hijab' && (
          <>
            {/* Modest full rounded hijab back */}
            {px(6, 6, 20, 18, hairOut)}
            {px(7, 5, 18, 1, hairOut)}
            {px(7, 7, 18, 16, c.hairColor)}
            {px(8, 6, 16, 1, c.hairColor)}
          </>
        )}
      </g>

      {/* LAYER 3: Neck, Arms, Legs, Socks & Shoes */}
      <g>
        {/* Neck */}
        {px(14, 19, 4, 3, skinOut)}
        {px(14, 20, 4, 2, skinShade)}
        {px(15, 20, 2, 2, c.skin)}

        {/* Arms behind torso edges */}
        {px(9, 22, 3, 6, outOut)}
        {px(20, 22, 3, 6, outOut)}
        {px(10, 22, 2, 5, outColor)}
        {px(20, 22, 2, 5, outColor)}
        {/* Cute little hands */}
        {px(9, 27, 3, 2, skinOut)}
        {px(20, 27, 3, 2, skinOut)}
        {px(10, 27, 1, 1, c.skin)}
        {px(21, 27, 1, 1, c.skin)}

        {/* Legs & white socks */}
        {px(12, 29, 3, 4, skinOut)}
        {px(17, 29, 3, 4, skinOut)}
        {px(13, 29, 1, 2, c.skin)}
        {px(18, 29, 1, 2, c.skin)}
        {px(13, 31, 1, 2, '#fff9fc')}
        {px(18, 31, 1, 2, '#fff9fc')}

        {/* Shoes */}
        {px(11, 33, 4, 3, shoeOut)}
        {px(17, 33, 4, 3, shoeOut)}
        {px(12, 33, 2, 2, shoeColor)}
        {px(18, 33, 2, 2, shoeColor)}
        {px(12, 33, 1, 1, shadeHex(shoeColor, 0.25))}
        {px(18, 33, 1, 1, shadeHex(shoeColor, 0.25))}
      </g>

      {/* LAYER 4: Outfit */}
      <g>
        {c.outfitStyle === 'cardigan' && (
          <>
            {px(11, 21, 10, 9, outOut)}
            {px(12, 22, 8, 7, outColor)}
            {/* Inner cream shirt */}
            {px(14, 21, 4, 6, '#fffaf5')}
            {px(15, 22, 2, 1, skinOut)}
            {/* Cardigan buttons & pockets */}
            {px(13, 24, 1, 1, outHi)}
            {px(13, 26, 1, 1, outHi)}
            {px(18, 26, 1, 1, outShade)}
            {/* Skirt / pants */}
            {px(11, 28, 10, 3, bottomOut)}
            {px(12, 28, 8, 2, bottomColor)}
            {c.gender === 'boy' && px(15, 29, 2, 2, bgAccent, undefined, 0.6)}
            {c.gender === 'girl' && (
              <>
                {px(14, 28, 1, 2, shadeHex(bottomColor, -0.18))}
                {px(17, 28, 1, 2, shadeHex(bottomColor, -0.18))}
              </>
            )}
          </>
        )}

        {c.outfitStyle === 'hoodie' && (
          <>
            {px(10, 21, 12, 9, outOut)}
            {px(11, 22, 10, 7, outColor)}
            {/* Hood collar & drawstrings */}
            {px(13, 21, 6, 2, outShade)}
            {px(14, 23, 1, 2, '#fffaf5')}
            {px(17, 23, 1, 2, '#fffaf5')}
            {/* Front pocket */}
            {px(13, 26, 6, 2, outShade)}
            {px(12, 28, 8, 1, outHi)}
            {/* Bottom */}
            {px(11, 29, 10, 2, bottomOut)}
            {px(12, 29, 8, 1, bottomColor)}
          </>
        )}

        {c.outfitStyle === 'dress' && (
          <>
            {px(11, 21, 10, 9, outOut)}
            {px(10, 26, 12, 5, outOut)}
            {px(12, 22, 8, 5, outColor)}
            {px(11, 26, 10, 4, outColor)}
            {/* White scalloped collar & bow */}
            {px(13, 21, 6, 2, '#fffafc')}
            {px(15, 22, 2, 1, accColor)}
            {px(12, 29, 8, 1, '#fffafc')}
            {px(14, 26, 1, 4, outShade)}
            {px(17, 26, 1, 4, outShade)}
          </>
        )}

        {c.outfitStyle === 'sweater' && (
          <>
            {px(11, 21, 10, 8, outOut)}
            {px(12, 22, 8, 6, outColor)}
            {/* Ribbed collar & knit stripe */}
            {px(13, 21, 6, 1, outHi)}
            {px(12, 24, 8, 1, outHi)}
            {px(12, 27, 8, 1, outShade)}
            {/* Bottom */}
            {px(11, 28, 10, 3, bottomOut)}
            {px(12, 28, 8, 2, bottomColor)}
            {c.gender === 'boy' && px(15, 29, 2, 2, bgAccent, undefined, 0.55)}
          </>
        )}

        {c.outfitStyle === 'shirt' && (
          <>
            {px(11, 21, 10, 8, outOut)}
            {px(12, 22, 8, 6, '#fffdf9')}
            {/* Outer open overshirt sides */}
            {px(12, 22, 2, 6, outColor)}
            {px(18, 22, 2, 6, outColor)}
            {px(14, 21, 4, 1, outShade)}
            {px(15, 23, 1, 1, outShade)}
            {px(15, 25, 1, 1, outShade)}
            {/* Bottom */}
            {px(11, 28, 10, 3, bottomOut)}
            {px(12, 28, 8, 2, bottomColor)}
            {c.gender === 'boy' && px(15, 29, 2, 2, bgAccent, undefined, 0.55)}
          </>
        )}

        {c.outfitStyle === 'vest' && (
          <>
            {/* White shirt sleeves */}
            {px(9, 22, 3, 5, outlineFor('#fff', 0.25))}
            {px(20, 22, 3, 5, outlineFor('#fff', 0.25))}
            {px(10, 22, 2, 4, '#fffaf5')}
            {px(20, 22, 2, 4, '#fffaf5')}
            {/* Knit vest body */}
            {px(11, 21, 10, 8, outOut)}
            {px(12, 22, 8, 6, outColor)}
            {/* V-neck white shirt peek */}
            {px(14, 21, 4, 2, '#fffaf5')}
            {px(15, 23, 2, 1, '#fffaf5')}
            {px(12, 27, 8, 1, outShade)}
            {/* Bottom */}
            {px(11, 28, 10, 3, bottomOut)}
            {px(12, 28, 8, 2, bottomColor)}
          </>
        )}
      </g>

      {/* LAYER 5: Head, Ears & Skin */}
      <g>
        {/* Ears (hidden under hijab) */}
        {c.hairStyle !== 'hijab' && (
          <>
            {px(7, 13, 2, 3, skinOut)}
            {px(23, 13, 2, 3, skinOut)}
            {px(8, 14, 1, 1, skinShade)}
            {px(23, 14, 1, 1, skinShade)}
          </>
        )}
        {/* Rounded chibi head outline */}
        {px(9, 6, 14, 14, skinOut)}
        {px(8, 8, 16, 10, skinOut)}
        {/* Skin fill */}
        {px(9, 8, 14, 10, c.skin)}
        {px(10, 7, 12, 12, c.skin)}
        {/* Soft forehead/chin shading */}
        {px(10, 18, 12, 1, skinShade)}
      </g>

      {/* LAYER 6: Face Features (Eyebrows, Eyes, Blush, Mouth) */}
      <g>
        {/* Eyebrows */}
        {px(10, 11, 3, 1, hairShade, undefined, 0.85)}
        {px(19, 11, 3, 1, hairShade, undefined, 0.85)}

        {/* Blush pixels */}
        {px(9, 15, 2, 1, blush, undefined, 0.65)}
        {px(21, 15, 2, 1, blush, undefined, 0.65)}

        {/* Eyes */}
        {eyesClosed && (
          <>
            {px(10, 14, 4, 1, eyeOut)}
            {px(11, 15, 2, 1, skinShade)}
            {px(18, 14, 4, 1, eyeOut)}
            {px(19, 15, 2, 1, skinShade)}
          </>
        )}

        {!eyesClosed && c.eyeStyle === 'sparkle' && (
          <>
            {/* Left */}
            {px(10, 12, 4, 1, eyeOut)}
            {px(10, 13, 3, 3, eyeOut)}
            {px(11, 13, 2, 2, c.eyeColor)}
            {px(11, 15, 2, 1, eyeHi)}
            {px(11, 13, 1, 1, '#ffffff')}
            {/* Right */}
            {px(18, 12, 4, 1, eyeOut)}
            {px(19, 13, 3, 3, eyeOut)}
            {px(19, 13, 2, 2, c.eyeColor)}
            {px(19, 15, 2, 1, eyeHi)}
            {px(20, 13, 1, 1, '#ffffff')}
          </>
        )}

        {!eyesClosed && c.eyeStyle === 'round' && (
          <>
            {px(10, 12, 3, 4, eyeOut)}
            {px(11, 13, 2, 2, c.eyeColor)}
            {px(11, 13, 1, 1, '#ffffff')}
            {px(12, 15, 1, 1, eyeHi)}

            {px(19, 12, 3, 4, eyeOut)}
            {px(19, 13, 2, 2, c.eyeColor)}
            {px(20, 13, 1, 1, '#ffffff')}
            {px(19, 15, 1, 1, eyeHi)}
          </>
        )}

        {!eyesClosed && c.eyeStyle === 'sleepy' && (
          <>
            {px(10, 13, 4, 1, eyeOut)}
            {px(10, 14, 3, 2, eyeOut)}
            {px(11, 14, 2, 1, c.eyeColor)}
            {px(11, 14, 1, 1, '#ffffff')}

            {px(18, 13, 4, 1, eyeOut)}
            {px(19, 14, 3, 2, eyeOut)}
            {px(19, 14, 2, 1, c.eyeColor)}
            {px(20, 14, 1, 1, '#ffffff')}
          </>
        )}

        {!eyesClosed && c.eyeStyle === 'happy' && (
          <>
            {px(10, 14, 1, 1, eyeOut)}
            {px(11, 13, 2, 1, eyeOut)}
            {px(13, 14, 1, 1, eyeOut)}

            {px(18, 14, 1, 1, eyeOut)}
            {px(19, 13, 2, 1, eyeOut)}
            {px(21, 14, 1, 1, eyeOut)}
          </>
        )}

        {!eyesClosed && c.eyeStyle === 'cat' && (
          <>
            {px(9, 12, 1, 1, eyeOut)}
            {px(10, 13, 3, 1, eyeOut)}
            {px(10, 14, 3, 2, c.eyeColor)}
            {px(11, 14, 1, 1, eyeOut)}
            {px(10, 13, 1, 1, '#ffffff')}

            {px(22, 12, 1, 1, eyeOut)}
            {px(19, 13, 3, 1, eyeOut)}
            {px(19, 14, 3, 2, c.eyeColor)}
            {px(20, 14, 1, 1, eyeOut)}
            {px(21, 13, 1, 1, '#ffffff')}
          </>
        )}

        {/* Sweet gentle pixel mouth */}
        {px(15, 17, 2, 1, '#c97b8a')}
      </g>

      {/* LAYER 7: Front Hair / Bangs / Hijab Frame */}
      <g>
        {c.hairStyle !== 'hijab' && (
          <>
            {/* Top hair cap */}
            {px(9, 4, 14, 2, hairOut)}
            {px(8, 5, 16, 4, hairOut)}
            {px(9, 5, 14, 4, c.hairColor)}
            {px(10, 4, 12, 1, c.hairColor)}
            {/* Soft hair shine pixels */}
            {px(10, 6, 4, 1, hairHi)}
            {px(18, 6, 4, 1, hairHi)}
          </>
        )}

        {c.hairStyle === 'short' && (
          <>
            {/* Fluffy parted boy/short bangs */}
            {px(8, 9, 4, 3, c.hairColor)}
            {px(12, 8, 2, 3, c.hairColor)}
            {px(15, 8, 3, 2, c.hairColor)}
            {px(18, 8, 2, 3, c.hairColor)}
            {px(20, 9, 4, 3, c.hairColor)}
            {px(8, 11, 1, 4, hairOut)}
            {px(23, 11, 1, 4, hairOut)}
            {px(8, 9, 1, 2, hairOut)}
            {px(23, 9, 1, 2, hairOut)}
            {/* Tiny cute ahoge tuft */}
            {px(15, 3, 2, 1, hairOut)}
            {px(16, 2, 1, 1, c.hairColor)}
          </>
        )}

        {c.hairStyle === 'long' && (
          <>
            {/* Soft wispy bangs + side locks */}
            {px(8, 8, 16, 2, c.hairColor)}
            {px(8, 10, 3, 2, c.hairColor)}
            {px(12, 9, 2, 2, c.hairColor)}
            {px(15, 9, 2, 2, c.hairColor)}
            {px(18, 9, 2, 2, c.hairColor)}
            {px(21, 10, 3, 2, c.hairColor)}
            {/* Framing strands */}
            {px(7, 10, 2, 10, c.hairColor)}
            {px(23, 10, 2, 10, c.hairColor)}
            {px(6, 10, 1, 10, hairOut)}
            {px(25, 10, 1, 10, hairOut)}
          </>
        )}

        {c.hairStyle === 'wavy' && (
          <>
            {/* Side-parted soft curtain bangs */}
            {px(8, 8, 6, 3, c.hairColor)}
            {px(18, 8, 6, 3, c.hairColor)}
            {px(13, 8, 2, 2, c.hairColor)}
            {px(17, 8, 1, 2, c.hairColor)}
            {px(7, 11, 2, 8, c.hairColor)}
            {px(23, 11, 2, 8, c.hairColor)}
            {px(6, 11, 1, 8, hairOut)}
            {px(25, 11, 1, 8, hairOut)}
          </>
        )}

        {c.hairStyle === 'braids' && (
          <>
            {/* Sweet rounded bangs */}
            {px(8, 8, 16, 2, c.hairColor)}
            {px(9, 10, 3, 2, c.hairColor)}
            {px(13, 10, 2, 1, c.hairColor)}
            {px(17, 10, 2, 1, c.hairColor)}
            {px(20, 10, 3, 2, c.hairColor)}
            {px(7, 10, 2, 7, c.hairColor)}
            {px(23, 10, 2, 7, c.hairColor)}
            {px(7, 10, 1, 7, hairOut)}
            {px(24, 10, 1, 7, hairOut)}
          </>
        )}

        {c.hairStyle === 'hijab' && (
          <>
            {/* Neat wrap arching softly over forehead & hugging cheeks */}
            {px(8, 4, 16, 3, hairOut)}
            {px(9, 5, 14, 3, c.hairColor)}
            {px(10, 4, 12, 1, c.hairColor)}
            {px(10, 6, 5, 1, hairHi)}
            {/* Inner framing edge */}
            {px(8, 7, 2, 12, c.hairColor)}
            {px(22, 7, 2, 12, c.hairColor)}
            {px(7, 7, 1, 12, hairOut)}
            {px(24, 7, 1, 12, hairOut)}
            {/* Modest draped chest wrap covering neck & shoulders */}
            {px(9, 19, 14, 4, hairOut)}
            {px(10, 19, 12, 3, c.hairColor)}
            {px(12, 22, 8, 1, hairOut)}
            {px(13, 22, 6, 1, c.hairColor)}
            {px(10, 20, 4, 1, hairShade)}
            {px(18, 21, 3, 1, hairShade)}
            {px(11, 19, 3, 1, hairHi)}
          </>
        )}
      </g>

      {/* LAYER 8: Accessories */}
      <g>
        {c.accessory === 'glasses' && (
          <>
            {/* Left frame */}
            {px(9, 12, 6, 1, accOut)}
            {px(9, 16, 6, 1, accOut)}
            {px(9, 13, 1, 3, accOut)}
            {px(14, 13, 1, 3, accOut)}
            {px(10, 13, 4, 3, '#e8f6ff', undefined, 0.25)}
            {/* Nose bridge */}
            {px(15, 13, 2, 1, accOut)}
            {/* Right frame */}
            {px(17, 12, 6, 1, accOut)}
            {px(17, 16, 6, 1, accOut)}
            {px(17, 13, 1, 3, accOut)}
            {px(22, 13, 1, 3, accOut)}
            {px(18, 13, 4, 3, '#e8f6ff', undefined, 0.25)}
            {/* Lens shine */}
            {px(10, 13, 1, 1, '#ffffff', undefined, 0.75)}
            {px(18, 13, 1, 1, '#ffffff', undefined, 0.75)}
          </>
        )}

        {c.accessory === 'bow' && (
          <>
            {/* Cute pastel oversized bow on top */}
            {px(11, 2, 10, 3, accOut)}
            {px(12, 2, 3, 2, accColor)}
            {px(17, 2, 3, 2, accColor)}
            {px(15, 3, 2, 2, accShade)}
            {px(12, 2, 2, 1, accHi)}
            {px(18, 2, 2, 1, accHi)}
            {px(13, 5, 2, 1, accOut)}
            {px(17, 5, 2, 1, accOut)}
          </>
        )}

        {c.accessory === 'flower_crown' && (
          <>
            {/* Leafy base across crown */}
            {px(9, 5, 14, 1, '#6ca370')}
            {/* 3 pastel blossoms */}
            {px(10, 3, 3, 3, accOut)}
            {px(11, 4, 1, 1, '#fff39c')}
            {px(10, 4, 1, 1, accColor)}
            {px(12, 4, 1, 1, accColor)}
            {px(11, 3, 1, 1, accHi)}

            {px(14, 2, 4, 3, accOut)}
            {px(15, 3, 2, 1, '#fff39c')}
            {px(15, 2, 2, 1, accHi)}
            {px(14, 3, 1, 1, accColor)}
            {px(17, 3, 1, 1, accColor)}

            {px(19, 3, 3, 3, accOut)}
            {px(20, 4, 1, 1, '#fff39c')}
            {px(19, 4, 1, 1, accColor)}
            {px(21, 4, 1, 1, accColor)}
            {px(20, 3, 1, 1, accHi)}
          </>
        )}

        {c.accessory === 'headphones' && (
          <>
            {/* Headband arch */}
            {px(9, 3, 14, 1, accOut)}
            {px(10, 3, 12, 1, accColor)}
            {px(7, 4, 2, 2, accOut)}
            {px(23, 4, 2, 2, accOut)}
            {px(6, 6, 2, 6, accOut)}
            {px(24, 6, 2, 6, accOut)}
            {px(7, 6, 1, 5, accColor)}
            {px(24, 6, 1, 5, accColor)}
            {/* Earcups */}
            {px(5, 11, 4, 6, accOut)}
            {px(23, 11, 4, 6, accOut)}
            {px(6, 12, 2, 4, accColor)}
            {px(24, 12, 2, 4, accColor)}
            {px(6, 12, 1, 2, accHi)}
            {px(24, 12, 1, 2, accHi)}
          </>
        )}

        {c.accessory === 'hat' && (
          <>
            {/* Cozy artist beret tilted slightly */}
            {px(15, 1, 2, 2, accOut)}
            {px(9, 2, 15, 3, accOut)}
            {px(7, 4, 18, 4, accOut)}
            {px(8, 5, 16, 2, accColor)}
            {px(10, 3, 13, 2, accColor)}
            {px(11, 3, 5, 1, accHi)}
            {px(8, 7, 16, 1, accShade)}
          </>
        )}
      </g>
    </svg>
  );
};

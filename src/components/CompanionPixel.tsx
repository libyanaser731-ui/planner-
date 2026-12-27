import React from 'react';
import type {CompanionId} from '../lib/companions';

interface CompanionPixelProps {
  id: CompanionId;
  size?: number;
  silhouette?: boolean;
  className?: string;
}

interface SpriteDef {
  palette: Record<string, string>;
  rows: string[];
}

/**
 * 100% original pastel chibi pixel-art companion sprites (20x20 crisp integer grid).
 * Each character maps through a warm pastel palette for outlines, base tones,
 * highlights, blush cheeks, and sparkling accents.
 */
const SPRITES: Record<CompanionId, SpriteDef> = {
  // 1. Cat (قطة) — peach-cream kitty with pink inner ears & heart collar
  cat: {
    palette: {
      O: '#6d505e', // warm outline
      B: '#ffe9d8', // body cream
      S: '#f4ceb4', // soft shade
      W: '#fffaf5', // highlight
      P: '#f9a8c9', // pink ear / nose / blush
      H: '#ec6f9d', // heart charm
      E: '#3f2e3a', // eye
      C: '#f7c5dc', // collar
      G: '#ffe484', // sparkle
    },
    rows: [
      '....................',
      '....................',
      '....OO.......OO.....',
      '...OBPO.....OPBO....',
      '...OBPBOOOOOOBPO....',
      '...OBBBBBBBBBBBBO...',
      '...OBWBBBBBBBBBSO...',
      '..OOBBBBBBBBBBBBOO..',
      '...OBBEWBBBWBEBSO...',
      '...OBBEBBBBBEBBSO...',
      '...OBBPBBPBBPBBSO...',
      '....OSBBBBBBBBSO....',
      '....OOCCCCOCCCCOO...',
      '...OBBBBOHHOOBBBSO..',
      '...OBWWBBBBBBBSBSO..',
      '...OBBBBBBBBBBSSSOOO',
      '....OBBSBBBBSSSOOBPO',
      '....OOOBB..BBOOO.OO.',
      '.....OOOO..OOOO.....',
      '....................',
    ],
  },

  // 2. Rabbit (أرنب) — fluffy cream bunny with tall ears & puff tail
  rabbit: {
    palette: {
      O: '#6e5266',
      B: '#fff6fa',
      S: '#f0dae5',
      W: '#ffffff',
      P: '#f9b3cf',
      E: '#3e2d3b',
      R: '#f27aa8',
    },
    rows: [
      '.....OO.....OO......',
      '....OBBO...OBBO.....',
      '....OBPO...OPBO.....',
      '....OBPO...OPBO.....',
      '....OBPO...OPBO.....',
      '....OBPO...OPBO.....',
      '.....OBOOOOOBO......',
      '....OBBBBBBBBBO.....',
      '...OBWBBBBBBBBSO....',
      '...OBBEWBBBWBEBSO...',
      '...OBBEBBBBBEBBSO...',
      '...OBBPBBRBBPBBSO...',
      '....OSBBBBBBBBSO....',
      '....OOBBBBBBBBOO....',
      '...OBWWBBBBBBBSO.OO.',
      '...OBBBBBBBBBBSSOWWO',
      '...OBBSBBBBSSSOO.OO.',
      '....OOOBB..BBOO.....',
      '.....OOOO..OOOO.....',
      '....................',
    ],
  },

  // 3. Frog (ضفدع) — minty round frog with raised cute eyes & rosy cheeks
  frog: {
    palette: {
      O: '#3f6254',
      B: '#9ce0b5',
      S: '#78c498',
      W: '#e2faeb',
      C: '#f7f4dc', // cream belly
      P: '#f7a5bd', // blush
      E: '#2a3d36',
    },
    rows: [
      '....................',
      '....................',
      '....OOOO...OOOO.....',
      '...OBBBBO.OBBBBO....',
      '...OBWEBO.OBEWBO....',
      '...OBEBBOBOBBEBO....',
      '...OBBBBOOBBBBBO....',
      '..OBBBBBBBBBBBBBO...',
      '..OBWBBBBBBBBBBSO...',
      '..OBBBBBBBBBBBBSO...',
      '..OBBPPBOOBBPPBSO...',
      '..OBBBBBOOBBBBBSO...',
      '...OOBBCCCCBBBOO....',
      '...OBBCCCCCCCBBSO...',
      '..OBBCCCCCCCCCBBSO..',
      '..OBSCCCCCCCCCSSSO..',
      '..OOBBCCCCCCCBBOO...',
      '...OOBOO...OOBOO....',
      '...OOOO.....OOOO....',
      '....................',
    ],
  },

  // 4. Dog (كلب) — cozy apricot puppy with floppy caramel ears
  dog: {
    palette: {
      O: '#65493a',
      B: '#f7dcc2',
      S: '#dfba98',
      F: '#c69372', // floppy ear & spots
      W: '#fffaf4',
      N: '#4f372c', // nose
      P: '#f4a5b8', // tongue/blush
      E: '#3c2a22',
    },
    rows: [
      '....................',
      '....................',
      '....OOOOOOOOOOOO....',
      '...OFFBBBBBBBBFFO...',
      '..OFFOBWBBBBBBBOFFO.',
      '..OFFOBBBBBBBBBOFFO.',
      '..OFFOBBEWBBWBEBOFO.',
      '..OFFOBBEBBBBBEBOFO.',
      '..OFSOBBWWNNWWBBOFO.',
      '...OOOBBPWPPWPBBOOO.',
      '....OOBBBBBBBBBBOO..',
      '.....OOSBBBBBSOO....',
      '....OBBBBBBBBBBBBO..',
      '...OBWWBBWFFBBBSBSO.',
      '...OBBBBBBFFBBSSSOO.',
      '....OBBSBBBBSSSOOFO.',
      '....OOOBB..BBOOO.OO.',
      '.....OOOO..OOOO.....',
      '....................',
      '....................',
    ],
  },

  // 5. Ghost (شبح لطيف) — friendly lavender-sky floating ghost with tiny star
  ghost: {
    palette: {
      O: '#605a85',
      B: '#f2f0ff',
      S: '#d9d3fb',
      W: '#ffffff',
      P: '#f7adc9',
      E: '#433c66',
      G: '#ffe184', // star
      A: '#bde7ff', // aura dot
    },
    rows: [
      '....................',
      '...............G....',
      '......OOOOOO..GGG...',
      '....OOBBBBBBOO.G....',
      '...OBWWBBBBBBSO.....',
      '..OBWBBBBBBBBBSO....',
      '..OBBBBBBBBBBBBSO...',
      '.OBBBBBBBBBBBBBBSO..',
      '.OBBBEWBBBBWBEBBSO..',
      '.OBBBEBBBBBBBEBBSO..',
      '.OBBBPPBBBBBBPPBSO..',
      '.OBBBBBBOOBBBBBBSO..',
      '.OBBBBBBBBBBBBBSSO..',
      '.OBBBSSSSSSSSSSSSO..',
      '.OBSSBBBBBBBBBSSSO..',
      '.OBOOBBOOBBOOBBOOBO.',
      '..O..OO..OO..OO..O..',
      '...A................',
      '....................',
      '....................',
    ],
  },

  // 6. Jellyfish (قنديل) — pastel aqua-pink floating jellyfish with ribbon tentacles
  jellyfish: {
    palette: {
      O: '#486c82',
      B: '#b5e8ff',
      S: '#89ccf0',
      P: '#ffcae2',
      D: '#f2a1c7',
      W: '#f0fbff',
      E: '#32485c',
    },
    rows: [
      '....................',
      '.......OOOOOO.......',
      '.....OOBBBBBBOO.....',
      '....OBWWBBBBBBPO....',
      '...OBWBBBBBBBBPPO...',
      '..OBBBBBBBBBBBPPPO..',
      '..OBBBBBBBBBBBBPPO..',
      '..OBBBEWBBWBEBBBSO..',
      '..OBBBEBBBBBEBBBSO..',
      '..OBBBPPBBPPBBBSSO..',
      '..OSSSSSSSSSSSSSSO..',
      '...OOBPOOBPOOBPOO...',
      '....OBO.OPO.OBO.....',
      '...OBO..OPO..OPO....',
      '...OBO...OPO..OPO...',
      '....OPO..OBO.OPO....',
      '....OPO.OBO..OBO....',
      '.....O...O....O.....',
      '....................',
      '....................',
    ],
  },

  // 7. Dragon (تنين صغير) — mint baby dragon with golden horns & cream wings
  dragon: {
    palette: {
      O: '#3c5e56',
      B: '#9de0cf',
      S: '#72c2ae',
      W: '#e6fff8',
      C: '#fff2cf', // cream belly & wings
      G: '#f7c95c', // golden horns/spikes
      P: '#f6a7bd', // blush
      E: '#2a3d39',
    },
    rows: [
      '....OO.......OO.....',
      '...OGGO.....OGGO....',
      '....OGOBBBBBOOO.....',
      '...OBBBBBBBBBBBO....',
      '..OBWBBBBBBBBBBSO...',
      '..OBBEWBBBWBEBBSO...',
      '..OBBEBBBBBEBBBSO...',
      '..OBBPBBBBBBPPBSO...',
      '...OOBBBBBBBBBGO....',
      '.OO.OOBBCCCCBOGGO...',
      'OCCOOBBCCCCCCBBOOO..',
      'OCCCOBBCCCCCCBSSOGOO',
      '.OOCOBBCCCCCCBSSO.O.',
      '..O.OBBSCCCCCSSOO...',
      '....OOOBB..BBOOO....',
      '.....OOOO..OOOO.....',
      '....................',
      '....................',
      '....................',
      '....................',
    ],
  },

  // 8. Cloud Pony (مهر الغيمة) — dreamy sky-blue & fluffy cloud mane pony
  cloud_pony: {
    palette: {
      O: '#5a688a',
      B: '#e8f3ff', // body
      S: '#c6dbf5', // shade
      W: '#ffffff', // fluffy cloud mane/tail
      M: '#9fd0fa', // sky mane accent
      P: '#f7b2cc', // blush
      H: '#99a8cc', // hooves
      E: '#36415c',
    },
    rows: [
      '............OO.OO...',
      '...........OBWOOBO..',
      '..........OMWWMWBO..',
      '.........OMWWWWWWBO.',
      '........OMMWWWBBBSO.',
      '.......OOMWWBBEWBSO.',
      '......OOMMWWBBEBBSO.',
      '......OMMWWWBBPBBSO.',
      '.....OMWWMMBBBBBSOO.',
      '.....OMMWWOBBBBSO...',
      '.OO...OOOOOBBBBBBO..',
      'OWWO..OBWBBBBBBBSO..',
      'OMWWOOOBBBBBBBBBSO..',
      'OMWWMWOBBBSBBBBSSO..',
      '.OMMOOOBBBO..OBBSO..',
      '..OO...OBBO..OBBO...',
      '.......OHHO..OHHO...',
      '.......OOOO..OOOO...',
      '....................',
      '....................',
    ],
  },

  // 9. Star Unicorn (يونيكورن النجوم) — lavender unicorn with golden horn & berry mane
  star_unicorn: {
    palette: {
      O: '#634f7a',
      B: '#f3ebff', // lavender-pearl body
      S: '#d8c7f7', // shade
      W: '#ffffff',
      G: '#ffcf5c', // golden horn & star
      Y: '#fff0a6', // horn highlight
      M: '#f79dc7', // pink mane
      N: '#b69df2', // violet mane
      P: '#f9b5cd',
      E: '#3d2c52',
    },
    rows: [
      '...............GG...',
      '..............GYGO..',
      '.............GGGO...',
      '...........OO.OO....',
      '..........OBMNOOBO..',
      '.........OMMWMNBBO..',
      '........OMNWWBBBBBO.',
      '.......OMNWBBEWBSO..',
      '......OMNWWBBEBBSO..',
      '......OMNNWBBPBBSO..',
      '.OO...OMMOWBBBGSO...',
      'OMNO..OOOOOBBGGGSO..',
      'OMMNO.OBWBBBBBBBBO..',
      'ONMWNOOBBBBBBBBBSO..',
      '.ONNO.OBBSBBBBSSSO..',
      '..OO..OBBO...OBBSO..',
      '......OGGO...OGGO...',
      '......OOOO...OOOO...',
      '....................',
      '....................',
    ],
  },

  // 10. Sky Pegasus (بيجاسوس السماء) — cream-azure winged horse with feathered wings
  sky_pegasus: {
    palette: {
      O: '#4d6580',
      B: '#f5fbff',
      S: '#cbe5fa',
      W: '#ffffff',
      A: '#8ccdf7', // azure wing & mane
      D: '#66aae0', // wing depth
      G: '#ffd573', // gold accents
      P: '#f9b5cd', // blush
      E: '#2f455e',
    },
    rows: [
      '....OOOO.....OO.OO..',
      '..OOWWWAO...OBWAOBO.',
      '.OWWWWWAAO.OAAWWBBO.',
      '.OWWAAWADOOAAWWBBBSO',
      '.OOWWAADDDOAWWBEWBSO',
      '..OOOWWADDOAWWBEBBSO',
      '....OOWWAAOAWWBPBBSO',
      '.....OOWWWOBBBBSOOO.',
      '.OO...OOOOOBBBBBBO..',
      'OAAO..OBWBBBBBBBSO..',
      'OAWWOOBBBBBBBBBBSO..',
      'ODAWAOOBBSBBBBSSSO..',
      '.ODDO.OBBO...OBBSO..',
      '..OO..OBBO...OBBO...',
      '......OGGO...OGGO...',
      '......OOOO...OOOO...',
      '....................',
      '....................',
      '....................',
      '....................',
    ],
  },

  // 11. Moon Steed (حصان القمر) — twilight periwinkle horse with crescent moon & silver mane
  moon_steed: {
    palette: {
      O: '#47436e',
      B: '#cfc8f7', // twilight lavender body
      S: '#a69cd9', // shade
      W: '#f4f2ff', // silvery mane/tail
      C: '#fff0a3', // crescent moon glow
      D: '#8479c4', // deep mane
      E: '#2a244a',
    },
    rows: [
      '...............C....',
      '............OO.OO...',
      '...........OBWCOBO..',
      '..........ODWWCOBBO.',
      '.........ODWWWWBBBO.',
      '........ODWWWWWBBBSO',
      '.......ODWWDWBEWBSO.',
      '......ODWWDWWBEBBSO.',
      '......ODWWDDWBWBBSO.',
      '.OO...ODDOOWBBBBBOO.',
      'OWDO..OOOOOBBCCCBO..',
      'OWWDO.OBWBBBBBBBBSO.',
      'ODWWDOOBBBBCCBBSSSO.',
      '.ODDO.OBBSBBBBSSSO..',
      '..OO..OBBO...OBBSO..',
      '......OWWO...OWWO...',
      '......OOOO...OOOO...',
      '....................',
      '....................',
      '....................',
    ],
  },

  // 12. Rainbow Alicorn (حصان قوس قزح) — pearl alicorn with pastel rainbow mane & wings
  rainbow_alicorn: {
    palette: {
      O: '#684e75',
      B: '#fffaff',
      S: '#ebd9f2',
      W: '#ffffff',
      G: '#ffcf5c', // golden horn & hooves
      R: '#ff9ec4', // pastel rose
      Y: '#ffe48f', // pastel yellow
      M: '#9ee8ca', // pastel mint
      A: '#9ed5ff', // pastel sky
      V: '#c7abff', // pastel violet
      P: '#f9b5cd', // blush
      E: '#3d2847',
    },
    rows: [
      '....OO.........GG...',
      '..OORVO.......GYGO..',
      '.OWWMYVO...O.GGGO...',
      '.OWWAMYVOOOROO.OO...',
      '..OWWAAVOORVYOMBO...',
      '...OOWWVOORVMYBBO...',
      '....OOOVOORAMYBBSO..',
      '......OOORABBEWBSO..',
      '.OO...OOVVABBEBBSO..',
      'ORYO..OOOYABBPBBSO..',
      'OMAYO.OBWBBBBBBBOO..',
      'OVMAOOBBBBBBBBBBSO..',
      '.OVRO.OBBSBBBBSSSO..',
      '..OO..OBBO...OBBSO..',
      '......OGGO...OGGO...',
      '......OOOO...OOOO...',
      '....................',
      '....................',
      '....................',
      '....................',
    ],
  },

  // 13. Star Princess (أميرة النجوم الوردية) — legendary pink star princess (5000 pts)
  star_princess: {
    palette: {
      O: '#693d54',
      G: '#ffd366', // crown & wand star
      Y: '#fff3b8', // sparkle highlight
      H: '#f7b2cd', // rose-pastel hair
      D: '#dc87ab', // hair shade
      K: '#ffe3d2', // warm skin
      P: '#f49bb8', // blush
      E: '#422536', // eyes
      R: '#ff9ac0', // royal gown
      S: '#e0729c', // gown shade
      W: '#fff4f9', // white trim
    },
    rows: [
      '......G..GG..G......',
      '......OGGYGGGO......',
      '......OHHHHHHO......',
      '.....OHWWWHHHHO.....',
      '....OHHKKKKKKHHO....',
      '....OHHKEWWKEHHO....',
      '....ODHPKKKKPHDO..G.',
      '....ODHHKKKKHHDO.GYG',
      '....OODWWRRWWDDO..G.',
      '.....OORWWWRROO...G.',
      '....ORRWWRRWWRRO..O.',
      '...ORRRRWRRRRRRRO.O.',
      '..ORRRRRRRRRRRRRROO.',
      '..ORRWWWRRRRRWWWRSO.',
      '.ORRRWWWRRRRRWWWRSSO',
      '.OSSRWWWRRRRRWWWRSSO',
      '.OOORRRRWRRRRRRRROOO',
      '...OOWWOOOOOOWWOO...',
      '....OOOO.....OOOO...',
      '....................',
    ],
  },

  // 14. Moon Princess (أميرة القمر الأسطورية) — legendary lavender moon princess (6000 pts)
  moon_princess: {
    palette: {
      O: '#483868',
      G: '#ffdf78', // crescent crown & stars
      Y: '#fff7c4', // moon orb glow
      H: '#cfc3ff', // silver-lavender hair
      D: '#9b8be0', // hair shade
      K: '#ffe8dc', // soft skin
      P: '#f4a9cb', // blush
      E: '#2f214f', // eyes
      V: '#a48ef0', // royal twilight gown
      S: '#7f67d6', // gown shade
      W: '#f7f5ff', // pearly trim
    },
    rows: [
      '.......GGYGG........',
      '......O.GGY.O.......',
      '.....OHHHHHHHO......',
      '....OHHWWWHHHHO.....',
      '...OHHHKKKKKKHHO..Y.',
      '...ODHHKEWWKEHDO.YGY',
      '...ODHHPKKKKPHDO..Y.',
      '...ODHHHKKKKHHDO....',
      '...OODDWVVWVVWDOO...',
      '....OOVVWWWWVVOO....',
      '...OVVVWVVVVWVVVO...',
      '..OVVVVWWVVWWVVVVO..',
      '..OVVVVVWVVWVVVVVO..',
      '.OVVVYVVVVVVVYVVVSO.',
      '.OVVWVVVVVVVVVVVWSSO',
      '.OSSWVVVVVVVVVVVWSSO',
      '.OOOVVVVWWWWVVVVOOOO',
      '...OOWWOOOOOOWWOO...',
      '....OOOO.....OOOO...',
      '....................',
    ],
  },
};

export const CompanionPixel: React.FC<CompanionPixelProps> = ({
  id,
  size = 56,
  silhouette = false,
  className = '',
}) => {
  const sprite = SPRITES[id] ?? SPRITES.cat;
  const silColor = '#66586e';

  // Compress consecutive horizontal pixels with identical color for crisp, light SVG
  const rects: React.ReactElement[] = [];
  sprite.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.') {
        x++;
        continue;
      }
      const rawFill = sprite.palette[ch] ?? '#66586e';
      const fill = silhouette ? silColor : rawFill;
      let runEnd = x + 1;
      while (runEnd < row.length && row[runEnd] !== '.') {
        const nextFill = silhouette
          ? silColor
          : (sprite.palette[row[runEnd]] ?? '#66586e');
        if (nextFill !== fill) break;
        runEnd++;
      }
      rects.push(
        <rect
          key={`${y}-${x}`}
          x={x}
          y={y}
          width={runEnd - x}
          height={1}
          fill={fill}
        />,
      );
      x = runEnd;
    }
  });

  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={`companion-pixel-svg${silhouette ? ' is-silhouette' : ''}${className ? ` ${className}` : ''}`}
      aria-hidden="true"
      focusable="false"
    >
      {rects}
    </svg>
  );
};

import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import type { BrandId, DesignVariant } from '../../types';

export type BrandIconName =
  // Bottom Navigation (6)
  | 'tab-home'
  | 'tab-categories'
  | 'tab-yuuid'
  | 'tab-ai'
  | 'tab-cart'
  | 'tab-me'
  // Header & General Navigation (15)
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'chevron-up'
  | 'arrow-right'
  | 'close'
  | 'search'
  | 'qr-scan'
  | 'qr-code'
  | 'share'
  | 'more'
  | 'settings'
  | 'edit'
  | 'trash'
  | 'copy'
  // Commerce & Fulfillment (16)
  | 'store'
  | 'truck'
  | 'cnc-bag'
  | 'time-outline'
  | 'plus'
  | 'minus'
  | 'addmore-cart'
  | 'promo-outline'
  | 'ticket'
  | 'gift'
  | 'filter'
  | 'sort-price'
  | 'crosshair'
  | 'map-pin'
  | 'navigation'
  | 'clipboard-list'
  // Form & Status (14)
  | 'radio-checked'
  | 'radio-blank'
  | 'checkbox-checked'
  | 'checkbox-blank'
  | 'heart-outline'
  | 'heart-solid'
  | 'star-solid'
  | 'alert-circle'
  | 'alert-triangle'
  | 'info'
  | 'eye'
  | 'shield-check'
  | 'check'
  // Me & After-sales (11)
  | 'wallet'
  | 'package'
  | 'to-review'
  | 'refund'
  | 'credit-card'
  | 'help-agent'
  | 'survey'
  | 'user-circle'
  | 'award'
  | 'history'
  | 'bell-notice';

const MP_BASELINE_OVERRIDE_SET = new Set<BrandIconName>([
  'tab-home',
  'tab-categories',
  'tab-yuuid',
  'tab-ai',
  'tab-cart',
  'tab-me',
  'addmore-cart',
  'bell-notice',
  'store',
  'truck',
  'qr-scan',
  'search',
  'edit',
]);

export function getBrandIconSrc(
  name: BrandIconName,
  brand: BrandId,
  variant: DesignVariant = 'proposal'
): string {
  if (brand === 'we') {
    return `/assets/figma/icons-we/${name}.svg`;
  }
  if (variant === 'baseline' && MP_BASELINE_OVERRIDE_SET.has(name)) {
    return `/assets/figma/icons-mp-before/${name}.svg`;
  }
  return `/assets/figma/icons-mp/${name}.svg`;
}

export interface BrandIconProps {
  name: BrandIconName;
  size?: number;
  className?: string;
  color?: string;
  brand?: BrandId;
  variant?: DesignVariant;
  /** Render as raw <img> preserving native multi-color fills instead of monochrome mask */
  preserveOriginalColors?: boolean;
  label?: string;
}

/**
 * Dual-brand icon renderer aligned with `docs/we-mp-icon-spec.md`:
 * - WE: 2px round cap/join, R1.5-R2 soft corners (`/assets/figma/icons-we/`)
 * - MP: 1.5px square/butt cap, miter join, R0 sharp corners (`/assets/figma/icons-mp/`)
 * - Monochrome icons render via CSS `mask-image` + `currentColor` so Tailwind `text-*` works cleanly.
 * - `bell-notice` preserves its dual-layer exemption (body follows `currentColor`, top-right badge preserves alert color).
 */
export const BrandIcon: React.FC<BrandIconProps> = ({
  name,
  size = 24,
  className = '',
  color,
  brand: brandProp,
  variant: variantProp,
  preserveOriginalColors = false,
  label,
}) => {
  const { brand: effectiveBrand, variant: effectiveVariant } = useEffectiveViewport();

  const resolvedBrand = brandProp ?? effectiveBrand;
  const resolvedVariant = variantProp ?? effectiveVariant;

  // Multi-color exemption per we-mp-icon-spec.md §5.2: bell body tints via currentColor, alert dot keeps semantic color
  if (name === 'bell-notice' && !preserveOriginalColors) {
    if (resolvedBrand === 'mp') {
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role={label ? 'img' : undefined}
          aria-label={label}
          aria-hidden={label ? undefined : true}
          className={`inline-block shrink-0 ${className}`}
          style={color ? { color } : undefined}
        >
          <path
            transform="translate(3.748 3.4)"
            d="M 10.9482421875 16.8779296875 C 10.718576490879059 17.452092826366425 10.40230455994606 17.959508329629898 9.9345703125 18.3193359375 C 9.454968005418777 18.688238620758057 8.88500303030014 18.849609375 8.251953125 18.849609375 C 7.619036674499512 18.849541974217573 7.04884997010231 18.688192903995514 6.5693359375 18.3193359375 C 6.10184371471405 17.95952868461609 5.785257086157799 17.451912343502045 5.5556640625 16.8779296875 L 6.9482421875 16.3212890625 C 7.118394896388054 16.74661409854889 7.302337020635605 16.989675864577293 7.484375 17.1298828125 C 7.654699295759201 17.260901525616646 7.885259002447128 17.349545476274216 8.251953125 17.349609375 C 8.618836581707 17.349609375 8.849151119589806 17.260924473404884 9.01953125 17.1298828125 C 9.201713815331459 16.989728286862373 9.38537386059761 16.74695748090744 9.5556640625 16.3212890625 L 10.9482421875 16.8779296875 Z"
            fill="currentColor"
          />
          <path
            transform="translate(3.748 3.4)"
            d="M 8.251953125 0 C 8.784671247005463 0 9.296102792024612 0.06658633053302765 9.7841796875 0.1884765625 L 9.4208984375 1.6435546875 C 9.047995030879974 1.5504190400242805 8.65846836566925 1.5 8.251953125 1.5 C 6.907067179679871 1.5000875688929227 5.786030292510986 1.952885925769806 5.0029296875 2.7353515625 C 4.221648871898651 3.5160438418388367 3.7177734375 4.683745980262756 3.7177734375 6.2255859375 L 3.7177734375 11.8310546875 L 2.8037109375 13.2001953125 L 13.701171875 13.2001953125 L 12.787109375 11.8310546875 L 12.787109375 7.9853515625 L 14.287109375 7.9853515625 L 14.287109375 11.376953125 L 16.50390625 14.7001953125 L 0 14.7001953125 L 2.2177734375 11.3759765625 L 2.2177734375 6.2255859375 C 2.2177734375 4.34526789188385 2.839972138404846 2.7753571271896362 3.9423828125 1.673828125 C 5.042871475219727 0.5742318630218506 6.563597321510315 0.00008853279723552987 8.251953125 0 Z"
            fill="currentColor"
          />
          <path
            transform="translate(15.5 3.9)"
            d="M 2.299999237060547 4.599999904632568 C 3.570254325866699 4.599999904632568 4.600000381469727 3.5702548027038574 4.600000381469727 2.299999713897705 C 4.600000381469727 1.0297447443008423 3.570254325866699 0 2.299999237060547 0 C 1.029744267463684 0 0 1.0297447443008423 0 2.299999713897705 C 0 3.5702548027038574 1.029744267463684 4.599999904632568 2.299999237060547 4.599999904632568 Z"
            fill="#CC2B1E"
          />
        </svg>
      );
    }
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={`inline-block shrink-0 ${className}`}
        style={color ? { color } : undefined}
      >
        <path
          transform="translate(4 3)"
          d="M 9.071305274963379 16.62890625 C 9.276373818516731 16.116238057613373 9.858410120010376 15.866423532366753 10.371109962463379 16.0712890625 C 10.883780598640442 16.27635730803013 11.133595302700996 16.858392655849457 10.928727149963379 17.37109375 C 10.689154624938965 17.97002422809601 10.350351572036743 18.52152669429779 9.834977149963379 18.91796875 C 9.303826868534088 19.326541751623154 8.677445352077484 19.5 8.000016212463379 19.5 C 7.32258814573288 19.499999308125666 6.696204960346222 19.326541393995285 6.165055751800537 18.91796875 C 5.649683594703674 18.52152693271637 5.310877278447151 17.97002249956131 5.071305751800537 17.37109375 C 4.866439998149872 16.858394145965576 5.11625474691391 16.276357665657997 5.628922939300537 16.0712890625 C 6.141622841358185 15.866420134902 6.7236573696136475 16.116238296031952 6.928727626800537 16.62890625 C 7.08905665576458 17.02961477637291 7.250222161412239 17.228472664952278 7.384782314300537 17.33203125 C 7.503629423677921 17.42345217615366 7.67745241522789 17.499999358774858 8.000016212463379 17.5 C 8.322582185268402 17.5 8.496402993798256 17.423452354967594 8.615250587463379 17.33203125 C 8.749811634421349 17.228473633527756 8.910974472761154 17.029619216918945 9.071305274963379 16.62890625 Z"
          fill="currentColor"
        />
        <path
          transform="translate(4 3)"
          d="M 8.000016212463379 0 C 8.52549523115158 0 9.026049733161926 0.05845392495393753 9.509781837463379 0.162109375 C 10.04968786239624 0.27792104333639145 10.393064893782139 0.8096534013748169 10.277359962463379 1.349609375 C 10.161591708660126 1.8893977999687195 9.630662560462952 2.2336108908057213 9.090836524963379 2.1181640625 C 8.734582424163818 2.0418254137039185 8.374521702528 2 8.000016212463379 2 C 6.679354190826416 2.000005124098152 5.595684170722961 2.443505644798279 4.844743251800537 3.1943359375 C 4.096255004405975 3.9428305625915527 3.5997108637166093 5.075196743011475 3.599626064300537 6.599609375 L 3.599626064300537 12.099609375 C 3.599626064300537 12.296998098492622 3.541130155324936 12.49004890024662 3.431657314300537 12.654296875 L 2.868180751800537 13.5 L 13.131852149963379 13.5 L 12.568375587463379 12.654296875 C 12.458907417953014 12.4900511354208 12.400406837463379 12.29699395596981 12.400406837463379 12.099609375 L 12.400406837463379 8.400390625 C 12.400406837463379 7.848113536834717 12.848132133483887 7.400402994489923 13.400406837463379 7.400390625 C 13.952512264251709 7.400601961751818 14.400406837463379 7.848236322402954 14.400406837463379 8.400390625 L 14.400406837463379 11.796875 L 15.832047462463379 13.9453125 C 16.036575093865395 14.252103954553604 16.0557529181242 14.64656087756157 15.881852149963379 14.9716796875 C 15.707831770181656 15.29683130979538 15.368808001279831 15.5 15.000016212463379 15.5 L 1.000016689300537 15.5 C 0.6312299966812134 15.499991769497683 0.2921961396932602 15.296830266714096 0.11818069219589233 14.9716796875 C -0.05571289360523224 14.646567314863205 -0.036533862352371216 14.252099514007568 0.16798537969589233 13.9453125 L 1.599626064300537 11.796875 L 1.599626064300537 6.599609375 C 1.5997123502456816 4.624404072761536 2.254323720932007 2.956636905670166 3.430680751800537 1.7802734375 C 4.604706883430481 0.6063593626022339 6.220911026000977 0.0000052005316319991834 8.000016212463379 0 Z"
          fill="currentColor"
        />
        <path
          transform="translate(15.2 3.6)"
          d="M 2.59999942779541 5.200000286102295 C 4.035939693450928 5.200000286102295 5.199999809265137 4.035940170288086 5.199999809265137 2.5999999046325684 C 5.199999809265137 1.1640595197677612 4.035939693450928 0 2.59999942779541 0 C 1.164059042930603 0 0 1.1640595197677612 0 2.5999999046325684 C 0 4.035940170288086 1.164059042930603 5.200000286102295 2.59999942779541 5.200000286102295 Z"
          fill="#CC2B1E"
        />
      </svg>
    );
  }

  const src = getBrandIconSrc(name, resolvedBrand, resolvedVariant);

  if (preserveOriginalColors) {
    return (
      <img
        src={src}
        alt={label ?? ''}
        aria-hidden={label ? undefined : true}
        width={size}
        height={size}
        className={`inline-block shrink-0 object-contain ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block shrink-0 transition-colors ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color ?? 'currentColor',
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  );
};

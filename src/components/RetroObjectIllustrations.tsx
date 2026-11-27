import React from 'react';

interface RetroIllustrationProps {
  id: string;
  className?: string;
}

/**
 * Colorful 32×32 SVG Pixel-Art Sprites (4–6 cohesive retro colors each, zero brand logos).
 * Rendered with crispEdges for razor-sharp pixel art at 160px+ or small app icon sizes.
 */
export function RetroObjectIllustration({
  id,
  className = 'w-40 h-40',
}: RetroIllustrationProps) {
  switch (id) {
    /* 1. LP Record (colorful sleeve + dark vinyl + orange label) */
    case 'lp':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Vinyl disc right */}
          <rect x="14" y="6" width="12" height="20" fill="#1E1C1A" />
          <rect x="12" y="8" width="16" height="16" fill="#1E1C1A" />
          <rect x="10" y="10" width="20" height="12" fill="#1E1C1A" />
          {/* Vinyl highlights */}
          <rect x="16" y="8" width="6" height="1" fill="#46423E" />
          <rect x="25" y="12" width="1" height="8" fill="#46423E" />
          <rect x="15" y="23" width="8" height="1" fill="#3B3835" />
          {/* Orange center label */}
          <rect x="17" y="12" width="6" height="8" fill="#C36E3F" />
          <rect x="16" y="13" width="8" height="6" fill="#C36E3F" />
          <rect x="18" y="14" width="4" height="4" fill="#F2D3A0" />
          <rect x="19" y="15" width="2" height="2" fill="#1E1C1A" />
          {/* Album sleeve left */}
          <rect x="3" y="5" width="15" height="22" fill="#2B2620" />
          <rect x="4" y="6" width="13" height="20" fill="#F2E6D0" />
          <rect x="4" y="6" width="13" height="6" fill="#5878A8" />
          <rect x="4" y="12" width="13" height="4" fill="#C36E3F" />
          <rect x="6" y="18" width="9" height="2" fill="#777C4E" />
          <rect x="6" y="21" width="6" height="2" fill="#2B2620" />
        </svg>
      );

    /* 2. Cassette Tape (warm cream shell + orange/navy label + twin reels) */
    case 'cassette':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="2" y="7" width="28" height="18" fill="#2B2620" />
          <rect x="3" y="8" width="26" height="16" fill="#EDE6D8" />
          {/* Corner screws */}
          <rect x="4" y="9" width="1" height="1" fill="#746F68" />
          <rect x="27" y="9" width="1" height="1" fill="#746F68" />
          <rect x="4" y="22" width="1" height="1" fill="#746F68" />
          <rect x="27" y="22" width="1" height="1" fill="#746F68" />
          {/* Colorful top label */}
          <rect x="5" y="10" width="22" height="9" fill="#FBF8F1" />
          <rect x="5" y="10" width="22" height="2" fill="#1F2A6B" />
          <rect x="5" y="12" width="22" height="2" fill="#C36E3F" />
          {/* Tape window & twin reels */}
          <rect x="7" y="14" width="18" height="4" fill="#2B2620" />
          <rect x="9" y="15" width="2" height="2" fill="#FBF8F1" />
          <rect x="21" y="15" width="2" height="2" fill="#FBF8F1" />
          <rect x="12" y="15" width="8" height="2" fill="#6B4A35" />
          {/* Bottom trapezoid bridge */}
          <rect x="8" y="20" width="16" height="4" fill="#CFC7B8" />
          <rect x="10" y="21" width="2" height="2" fill="#2B2620" />
          <rect x="20" y="21" width="2" height="2" fill="#2B2620" />
          <rect x="14" y="22" width="4" height="1" fill="#2B2620" />
        </svg>
      );

    /* 3. Flip Phone (metallic silver clamshell + glowing cyan LCD + keypad) */
    case 'folderphone':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Antenna */}
          <rect x="20" y="2" width="2" height="4" fill="#2B2620" />
          <rect x="20" y="2" width="2" height="1" fill="#C36E3F" />
          {/* Upper flip lid */}
          <rect x="9" y="5" width="14" height="11" fill="#2B2620" />
          <rect x="10" y="6" width="12" height="9" fill="#B8C0CC" />
          <rect x="11" y="7" width="10" height="7" fill="#58BAC3" />
          <rect x="12" y="8" width="5" height="2" fill="#DDF5F7" />
          <rect x="12" y="11" width="7" height="1" fill="#1F2A6B" />
          {/* Hinge */}
          <rect x="8" y="16" width="16" height="2" fill="#5D6470" />
          {/* Lower keypad body */}
          <rect x="9" y="18" width="14" height="12" fill="#2B2620" />
          <rect x="10" y="19" width="12" height="10" fill="#D6DCE6" />
          {/* Navigation D-pad */}
          <rect x="14" y="20" width="4" height="2" fill="#C36E3F" />
          {/* Numeric keys */}
          <rect x="11" y="23" width="2" height="1" fill="#2B2620" />
          <rect x="15" y="23" width="2" height="1" fill="#2B2620" />
          <rect x="19" y="23" width="2" height="1" fill="#2B2620" />
          <rect x="11" y="25" width="2" height="1" fill="#2B2620" />
          <rect x="15" y="25" width="2" height="1" fill="#2B2620" />
          <rect x="19" y="25" width="2" height="1" fill="#2B2620" />
          <rect x="11" y="27" width="2" height="1" fill="#2B2620" />
          <rect x="15" y="27" width="2" height="1" fill="#2B2620" />
          <rect x="19" y="27" width="2" height="1" fill="#2B2620" />
        </svg>
      );

    /* 4. Film Camera (matte silver top + charcoal grip + glass lens + orange shutter) */
    case 'camera':
    case 'digicam':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Top dial & orange shutter */}
          <rect x="6" y="7" width="4" height="2" fill="#C36E3F" />
          <rect x="12" y="6" width="9" height="3" fill="#2B2620" />
          <rect x="13" y="7" width="7" height="2" fill="#D4D0C8" />
          {/* Main camera chassis */}
          <rect x="3" y="9" width="26" height="17" fill="#2B2620" />
          <rect x="4" y="10" width="24" height="4" fill="#E5E1D8" />
          <rect x="4" y="14" width="24" height="11" fill="#3B3835" />
          {/* Viewfinder & flash */}
          <rect x="6" y="11" width="4" height="2" fill="#58BAC3" />
          <rect x="23" y="11" width="3" height="2" fill="#F2D3A0" />
          {/* Lens barrel */}
          <rect x="12" y="12" width="10" height="11" fill="#D4D0C8" />
          <rect x="13" y="13" width="8" height="9" fill="#1E1C1A" />
          <rect x="14" y="14" width="6" height="7" fill="#344D62" />
          <rect x="15" y="15" width="2" height="2" fill="#A8D8E6" />
          <rect x="18" y="18" width="1" height="1" fill="#C36E3F" />
        </svg>
      );

    /* 5. Handheld Game Console (generic warm cream + olive screen + dark D-pad + magenta buttons) */
    case 'handheld':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="7" y="3" width="18" height="26" fill="#2B2620" />
          <rect x="8" y="4" width="16" height="24" fill="#EAE2D2" />
          {/* Screen bezel */}
          <rect x="9" y="6" width="14" height="11" fill="#5C5A56" />
          {/* Olive green LCD */}
          <rect x="11" y="7" width="10" height="9" fill="#8FA362" />
          <rect x="12" y="9" width="2" height="2" fill="#2F3B1F" />
          <rect x="15" y="11" width="3" height="3" fill="#2F3B1F" />
          <rect x="18" y="9" width="2" height="2" fill="#2F3B1F" />
          {/* Red battery LED */}
          <rect x="9" y="10" width="1" height="1" fill="#C36E3F" />
          {/* D-pad */}
          <rect x="11" y="19" width="2" height="6" fill="#2B2620" />
          <rect x="9" y="21" width="6" height="2" fill="#2B2620" />
          {/* A/B buttons */}
          <rect x="20" y="20" width="2" height="2" fill="#B5496E" />
          <rect x="17" y="22" width="2" height="2" fill="#B5496E" />
          {/* Select / Start */}
          <rect x="13" y="26" width="2" height="1" fill="#746F68" />
          <rect x="17" y="26" width="2" height="1" fill="#746F68" />
        </svg>
      );

    /* 6. Portable CD Player (silver round body + iridescent disc window + controls) */
    case 'cdplayer':
    case 'mp3':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Outer round body */}
          <rect x="9" y="4" width="14" height="24" fill="#2B2620" />
          <rect x="6" y="7" width="20" height="18" fill="#2B2620" />
          <rect x="4" y="10" width="24" height="12" fill="#2B2620" />
          {/* Brushed silver fill */}
          <rect x="9" y="5" width="14" height="22" fill="#D5DBE2" />
          <rect x="7" y="7" width="18" height="18" fill="#D5DBE2" />
          <rect x="5" y="10" width="22" height="12" fill="#D5DBE2" />
          {/* Disc window */}
          <rect x="10" y="8" width="12" height="12" fill="#2B2620" />
          <rect x="11" y="9" width="10" height="10" fill="#91A8AB" />
          <rect x="12" y="10" width="4" height="3" fill="#E7D9C3" />
          <rect x="16" y="15" width="4" height="3" fill="#D579A5" />
          <rect x="15" y="13" width="2" height="2" fill="#2B2620" />
          {/* Play / Skip buttons */}
          <rect x="10" y="22" width="3" height="2" fill="#C36E3F" />
          <rect x="15" y="22" width="3" height="2" fill="#1F2A6B" />
          <rect x="20" y="22" width="2" height="2" fill="#2B2620" />
        </svg>
      );

    /* 7. Polaroid Instant Photo (white thick frame + warm sunset pixel landscape) */
    case 'polaroid':
    case 'cyworld':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Outer frame */}
          <rect x="5" y="3" width="22" height="26" fill="#2B2620" />
          <rect x="6" y="4" width="20" height="24" fill="#FBF8F1" />
          {/* Photo sky */}
          <rect x="8" y="6" width="16" height="15" fill="#E7BBA4" />
          <rect x="8" y="6" width="16" height="5" fill="#91A8AB" />
          {/* Setting sun */}
          <rect x="18" y="8" width="4" height="4" fill="#F9D08B" />
          {/* Mountains & ocean */}
          <rect x="8" y="14" width="16" height="3" fill="#C36E3F" />
          <rect x="10" y="12" width="6" height="2" fill="#795641" />
          <rect x="8" y="17" width="16" height="4" fill="#344D62" />
          <rect x="17" y="18" width="5" height="1" fill="#F9D08B" />
          {/* Handwritten caption line on bottom margin */}
          <rect x="10" y="24" width="12" height="1" fill="#746F68" />
        </svg>
      );

    /* 8. CRT Television (warm grey cabinet + colorful broadcast bars + antennas) */
    case 'crt':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Rabbit ear antennas */}
          <rect x="10" y="3" width="2" height="2" fill="#2B2620" />
          <rect x="12" y="5" width="2" height="2" fill="#2B2620" />
          <rect x="20" y="3" width="2" height="2" fill="#2B2620" />
          <rect x="18" y="5" width="2" height="2" fill="#2B2620" />
          {/* TV cabinet */}
          <rect x="3" y="7" width="26" height="19" fill="#2B2620" />
          <rect x="4" y="8" width="24" height="17" fill="#C8C2B6" />
          {/* Curved glass screen with color test bars */}
          <rect x="6" y="10" width="15" height="13" fill="#1E1C1A" />
          <rect x="7" y="11" width="3" height="11" fill="#F0D9A5" />
          <rect x="10" y="11" width="3" height="11" fill="#58BAC3" />
          <rect x="13" y="11" width="3" height="11" fill="#777C4E" />
          <rect x="16" y="11" width="4" height="11" fill="#D579A5" />
          {/* Right rotary dials & speaker grille */}
          <rect x="23" y="11" width="3" height="3" fill="#C36E3F" />
          <rect x="23" y="16" width="3" height="3" fill="#2B2620" />
          <rect x="23" y="21" width="3" height="1" fill="#5C5A56" />
          <rect x="23" y="23" width="3" height="1" fill="#5C5A56" />
          {/* Feet */}
          <rect x="6" y="26" width="4" height="2" fill="#2B2620" />
          <rect x="22" y="26" width="4" height="2" fill="#2B2620" />
        </svg>
      );

    /* Pager (삐삐 — 1990s) */
    case 'pager':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="4" y="8" width="24" height="16" fill="#2B2620" />
          <rect x="5" y="9" width="22" height="14" fill="#3C4048" />
          {/* LCD screen */}
          <rect x="7" y="11" width="18" height="7" fill="#92AA74" />
          <rect x="9" y="13" width="2" height="3" fill="#233018" />
          <rect x="12" y="13" width="2" height="3" fill="#233018" />
          <rect x="15" y="13" width="2" height="3" fill="#233018" />
          <rect x="18" y="13" width="2" height="3" fill="#233018" />
          <rect x="21" y="13" width="2" height="3" fill="#233018" />
          {/* Tactile buttons */}
          <rect x="8" y="20" width="4" height="2" fill="#C36E3F" />
          <rect x="14" y="20" width="4" height="2" fill="#D5DBE2" />
          <rect x="20" y="20" width="4" height="2" fill="#D5DBE2" />
        </svg>
      );

    /* Click-Wheel MP3 Player (2000s) */
    case 'mp3-player':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="8" y="3" width="16" height="26" fill="#2B2620" />
          <rect x="9" y="4" width="14" height="24" fill="#F4F1EA" />
          {/* Backlit LCD */}
          <rect x="11" y="6" width="10" height="8" fill="#1F2A6B" />
          <rect x="12" y="7" width="8" height="6" fill="#A8D8E6" />
          <rect x="13" y="9" width="5" height="1" fill="#1F2A6B" />
          <rect x="13" y="11" width="6" height="1" fill="#C36E3F" />
          {/* Click wheel */}
          <rect x="12" y="16" width="8" height="10" fill="#DCD8CE" />
          <rect x="11" y="17" width="10" height="8" fill="#DCD8CE" />
          <rect x="14" y="19" width="4" height="4" fill="#F4F1EA" />
          <rect x="15" y="20" width="2" height="2" fill="#C36E3F" />
        </svg>
      );

    /* Fit Checker App Icon: 네컷 사진 앱 */
    case 'app-fourcut':
    case 'app-filmcam':
    case 'app-album':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Film strip frame */}
          <rect x="8" y="2" width="16" height="28" fill="#2B2620" />
          <rect x="11" y="4" width="10" height="5" fill="#7AC7D4" />
          <rect x="11" y="10" width="10" height="5" fill="#F2B938" />
          <rect x="11" y="16" width="10" height="5" fill="#E37C58" />
          <rect x="11" y="22" width="10" height="5" fill="#8BBF8E" />
          {/* Sprocket holes */}
          <rect x="9" y="5" width="1" height="2" fill="#F4F1EA" />
          <rect x="9" y="11" width="1" height="2" fill="#F4F1EA" />
          <rect x="9" y="17" width="1" height="2" fill="#F4F1EA" />
          <rect x="9" y="23" width="1" height="2" fill="#F4F1EA" />
          <rect x="22" y="5" width="1" height="2" fill="#F4F1EA" />
          <rect x="22" y="11" width="1" height="2" fill="#F4F1EA" />
          <rect x="22" y="17" width="1" height="2" fill="#F4F1EA" />
          <rect x="22" y="23" width="1" height="2" fill="#F4F1EA" />
        </svg>
      );

    /* Fit Checker App Icon: 알람 앱 (Twin-bell clock) */
    case 'app-alarm':
    case 'app-messenger':
    case 'app-music':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Twin bells */}
          <rect x="5" y="4" width="7" height="5" fill="#C36E3F" />
          <rect x="20" y="4" width="7" height="5" fill="#C36E3F" />
          <rect x="14" y="3" width="4" height="3" fill="#2B2620" />
          {/* Clock body */}
          <rect x="6" y="8" width="20" height="19" fill="#2B2620" />
          <rect x="8" y="10" width="16" height="15" fill="#FBF8F1" />
          {/* Hands */}
          <rect x="15" y="12" width="2" height="6" fill="#2B2620" />
          <rect x="15" y="16" width="6" height="2" fill="#B84A39" />
          {/* Legs */}
          <rect x="8" y="27" width="3" height="3" fill="#2B2620" />
          <rect x="21" y="27" width="3" height="3" fill="#2B2620" />
        </svg>
      );

    /* Fit Checker App Icon: 버스 도착 알림 앱 */
    case 'app-bus':
    case 'app-subway':
    case 'app-nav':
    default:
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Bus body */}
          <rect x="4" y="6" width="24" height="19" fill="#2B2620" />
          <rect x="5" y="7" width="22" height="17" fill="#2F67B2" />
          {/* Destination LED strip */}
          <rect x="9" y="8" width="14" height="3" fill="#1E1E1E" />
          <rect x="11" y="9" width="10" height="1" fill="#F4C430" />
          {/* Front windshield */}
          <rect x="7" y="12" width="18" height="6" fill="#B8E1F2" />
          {/* Headlights */}
          <rect x="7" y="20" width="4" height="2" fill="#FFF3B0" />
          <rect x="21" y="20" width="4" height="2" fill="#FFF3B0" />
          <rect x="13" y="20" width="6" height="2" fill="#E8EEF5" />
          {/* Wheels */}
          <rect x="7" y="25" width="4" height="3" fill="#2B2620" />
          <rect x="21" y="25" width="4" height="3" fill="#2B2620" />
        </svg>
      );
  }
}


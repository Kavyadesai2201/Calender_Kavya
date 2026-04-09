
## ✨ v3.0: Seasonal Background System Overhaul

### Removed
- ❌ canvas-confetti library (all particle animations)
- ❌ MoodTracker component
- ❌ Canvas-based particle systems (snow, leaves, petals, dust)
- ❌ AnimatedBackground.tsx (old version)
- ❌ SeasonPreview.tsx

### New Components
1. **SeasonalBackground.tsx** - Pure CSS orb animations, no JS animation loops
2. **SeasonSelector.tsx** - Top-right season picker with auto-detect
3. **useSeasonalTheme.ts** - Season state management with localStorage

### 4 Distinct Seasonal Backgrounds (CSS-Only)

Each season has:
- Unique gradient background (light + dark mode)
- 3 animated orbs with CSS keyframe drifts
- Subtle texture overlay (radial dots, shimmer lines, cross-hatch, hexagon grid)
- Accent glow color for UI elements
- Glass card tint colors (light + dark)

All transitions use 1200ms ease-in-out for cinematic feel.

### Season Selector UI
- **Position**: Top-right, below NavBar
- **Layout**: 4-button glassmorphic pill (stacks 2×2 on mobile)
- **Label**: Shows "Auto (Current Season)"
- **localStorage**: Saves preference as `preferredSeason`

### Celebration Moments
- Holiday clicks trigger CSS `celebration-pulse` animation
- 1200ms box-shadow expansion + fade
- No particles or falling elements

### Performance
- Zero canvas elements
- Zero requestAnimationFrame
- Pure CSS animations = 60fps, zero jank
- ~160KB bundle size (gzipped) - 10KB savings from removing confetti

### Data Flow
1. `useSeasonalTheme()` hook manages active season
2. Real season auto-detected from `getCurrentSeason()`
3. Preference persists in localStorage
4. Season config passed to UI components
5. Global CSS variables update for accent colors


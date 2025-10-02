# Design Guidelines: Interactive Story-Math Learning Platform

## Design Approach

**Reference-Based Approach** drawing from leading educational platforms:
- **Khan Academy**: Clean, distraction-free learning interface with clear content hierarchy
- **Brilliant.org**: Visual problem presentation with engaging illustrations
- **Duolingo**: Gamified encouragement, friendly feedback, and progress celebration

**Core Principles:**
1. Approachable Learning: Warm, friendly aesthetic that reduces math anxiety
2. Visual Storytelling: Illustrations and animations as first-class content, not decoration
3. Clarity Over Decoration: Clean layouts that let problems and solutions shine
4. Encouraging Feedback: Positive reinforcement through color and messaging
5. Age-Appropriate Design: Professional yet playful for K-12 audience

## Color Palette

**Light Mode:**
- Primary: 220 85% 55% (Bright, trustworthy blue - learning platforms standard)
- Primary Hover: 220 85% 48%
- Background: 0 0% 100% (Pure white for maximum readability)
- Surface: 220 20% 97% (Subtle off-white cards)
- Text Primary: 222 47% 11% (Dark slate, high contrast)
- Text Secondary: 215 16% 47% (Medium gray)
- Success: 142 76% 36% (Vibrant green for correct answers)
- Success Light: 142 76% 95% (Pale green backgrounds)
- Error: 0 84% 60% (Warm red, not alarming)
- Error Light: 0 84% 97%
- Warning: 38 92% 50% (Bright orange for hints)
- Border: 220 13% 91%

**Dark Mode:**
- Primary: 220 85% 65%
- Background: 222 47% 11%
- Surface: 217 33% 17%
- Text Primary: 210 20% 98%
- Text Secondary: 215 20% 65%
- Success: 142 76% 45%
- Success Dark: 142 76% 12%
- Error: 0 84% 65%
- Error Dark: 0 84% 12%
- Border: 217 33% 25%

## Typography

**Font Families:**
- Primary: 'Inter' (Google Fonts) - Modern, highly legible, excellent for UI
- Math/Code: 'JetBrains Mono' (Google Fonts) - For expressions, steps, and answers
- Headings: 'Poppins' (Google Fonts, weights: 600, 700) - Friendly, playful for story titles

**Scale & Usage:**
- Hero Title (Home): Poppins 700, 3.5rem (desktop) / 2.25rem (mobile)
- Page Titles: Poppins 700, 2.5rem / 1.875rem
- Problem Title: Poppins 600, 1.875rem / 1.5rem
- Story Text: Inter 400, 1.125rem / 1rem (generous line-height 1.7 for readability)
- Body: Inter 400, 1rem
- Math Expressions: JetBrains Mono 500, 1.125rem
- Solution Steps: JetBrains Mono 400, 1rem
- Labels: Inter 600, 0.875rem, uppercase tracking-wide
- Small Text: Inter 400, 0.875rem

## Layout System

**Spacing Primitives:** Use Tailwind units: 2, 4, 6, 8, 12, 16, 20, 24
- Tight spacing: 2-4 (form elements, inline items)
- Standard spacing: 6-8 (card padding, section gaps)
- Generous spacing: 12-16 (between major sections)
- Large spacing: 20-24 (page sections, hero areas)

**Container Strategy:**
- Max-width: 1280px (max-w-7xl) for full pages
- Content max-width: 1024px (max-w-5xl) for reading
- Narrow content: 768px (max-w-3xl) for forms, single-column text

**Grid Systems:**
- Problem Gallery: 3 columns (lg) / 2 columns (md) / 1 column (sm)
- Dashboard Stats: 4 columns (lg) / 2 columns (md) / 1 column (sm)
- Problem Player: 2-column split (60/40) on desktop, stack on mobile

## Component Library

### Navigation
- Fixed top navbar with logo left, nav links center, user avatar/login right
- Height: 64px (16 Tailwind units)
- Backdrop blur with subtle border-bottom
- Active state: Primary color with bottom border indicator

### Problem Cards (Gallery)
- Rounded corners (rounded-xl)
- Subtle shadow (shadow-sm) with hover elevation (shadow-md)
- Thumbnail image top (aspect-ratio 16:9)
- Content padding: p-6
- Tag pills with rounded-full, small text, primary/10 background
- Difficulty indicator: Badge with color coding (easy=green, medium=warning, hard=error)

### Problem Player Interface
**Layout Structure:**
- Left Column (60%): Story text, narrative context
- Right Column (40%): Illustration/animation display
- Below (full-width): Answer input zone with step-by-step area
- Feedback Panel: Expandable card with rounded-lg, colored border based on correctness

**Answer Input:**
- Large text input (h-14) with math font when typing
- "Submit Answer" button: Large (h-12), primary color, full-width on mobile
- Step-by-step textarea: Border-2 dashed, placeholder guidance
- Character count helper text

**Feedback Display:**
- Success: Green border-l-4, pale green background, checkmark icon
- Error: Red border-l-4, pale red background, information icon
- Solution steps: Numbered list in mono font, each step with subtle background
- Expandable "View Solution" accordion

### Form Elements (Create Problem)
- Input fields: h-12, rounded-lg, border-2 focus state
- Labels: font-semibold, mb-2, small caps
- Image upload: Dashed border dropzone with icon and helper text
- Rich text editor for story: Toolbar with formatting options
- Variables section: Dynamic key-value pairs with add/remove buttons

### Dashboard Components
- Stat Cards: Grid layout, large numbers (text-4xl), trend indicators
- Problem performance table: Striped rows, sortable columns
- Charts: Use clean bar/line charts with primary color scheme

### Authentication Pages
- Centered card (max-w-md), generous padding (p-8)
- Social login buttons with brand colors
- Form validation: Inline error messages below fields
- "Remember me" toggle switch

## Images & Illustrations

**Required Images:**

1. **Hero Section (Home Page):**
   - Large banner image (1920x800px): Friendly illustration of children solving colorful math puzzles together, playful and encouraging
   - Style: Modern flat illustration with the color palette's primary blue and success green
   - Placement: Right 50% of hero section, left 50% for headline and CTA

2. **Problem Thumbnails:**
   - Gallery cards need 400x225px thumbnails
   - Each represents the story (apples in baskets, pizzas divided, etc.)
   - Consistent illustration style across all problems

3. **Empty States:**
   - No problems found: Friendly character searching (400x300px)
   - No submissions yet: Encouragement illustration (400x300px)

4. **Problem Player:**
   - Dynamic story illustrations (800x600px) or Lottie animations
   - Support for multi-frame stories

## Interactive States & Micro-interactions

**Buttons:**
- Hover: Slight scale (scale-105), shadow increase
- Active: scale-95
- Disabled: Opacity 50%, cursor-not-allowed
- Loading: Spinner animation in primary color

**Cards:**
- Hover: Lift effect (translateY -2px, shadow increase)
- Transition: All 200ms ease-in-out

**Form Validation:**
- Success: Green checkmark appears right of input
- Error: Red border pulse animation, error text fade-in
- Real-time: Debounced validation as user types

**Answer Submission:**
- Loading: Button shows spinner, form disabled
- Success: Confetti animation (brief), green fade-in
- Error: Shake animation on feedback panel

**Lottie Animations:**
- Autoplay on problem load
- Controls: Small pause/play button overlay
- Responsive sizing: max-height 400px

## Accessibility & Responsive Behavior

- All interactive elements: Min touch target 44x44px
- Focus states: 2px offset ring in primary color
- Color contrast: WCAG AA minimum (4.5:1 for body text)
- Dark mode toggle: Smooth transition, persist preference
- Math expressions: Semantic markup, screen-reader friendly
- Responsive breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)

**Mobile Optimizations:**
- Problem Player: Stack layout (story → image → input)
- Navigation: Hamburger menu below md breakpoint
- Cards: Full-width with horizontal padding
- Input fields: Larger (h-14) for touch comfort
- Step-by-step: Collapsible by default on mobile

## Page-Specific Layouts

**Home (Landing):**
- Hero: Split layout, headline + CTA left, illustration right
- Featured Problems: 3-column grid with "View All" link
- How It Works: 3-step visual process (icons + text)
- CTA Section: Centered, primary button "Get Started"

**Problem Gallery:**
- Filter sidebar (left, collapsible on mobile)
- Search bar (prominent, top)
- Grid of problem cards with pagination
- Quick stats: Total problems, difficulty distribution

**Dashboard:**
- Header: User greeting + quick stats row
- Recent submissions table
- Performance charts
- Problem management (if admin)

This design system balances educational clarity with engaging visuals, creating an approachable learning environment that encourages exploration while maintaining professional polish.
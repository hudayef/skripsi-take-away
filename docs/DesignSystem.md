# Design System & UI/UX Guidelines
**Project Name:** Skripizee

## 1. Core Principles
1. **Professional yet Approachable:** Kombinasi nuansa akademik (biru gelap) dengan antarmuka yang modern dan bersahabat.
2. **Minimalist & Clean:** Hindari clutter. Gunakan whitespace yang cukup (spacing scale standar Tailwind).
3. **Glassmorphism:** Digunakan secara halus pada sidebar, header, dan elemen melayang untuk memberi kesan premium dan futuristik.

## 2. Color Palette
- **Primary:** Dove Blue (`#6B8CAE`)
- **Primary Hover:** `#5A7A9C`
- **Secondary (Dark):** Soft Navy (`#2F4F6F`)
- **Background Soft:** `#F8F9FA`
- **Text Dark:** `#1E293B`
- **Text Muted:** `#64748B`
- **Success:** `#22C55E`
- **Warning:** `#F59E0B`
- **Error:** `#EF4444`

## 3. Typography
- **Font Family (Body & Headings):** `Inter`, sans-serif.
- **Font Family (Buttons & Display):** `Poppins`, sans-serif.
- **Hierarchy:**
  - H1: 2.5rem, Bold (700), tracking -0.025em.
  - H2: 2.0rem, SemiBold (600), tracking -0.02em.
  - Body: 1rem (16px), regular (400), line-height 1.6.

## 4. Components Rules
- **Buttons (`.btn`):**
  - Menggunakan Poppins.
  - Radius medium (`8px-12px`).
  - Efek hover berupa translasi Y (`-1px`) dan shadow drop yang halus.
- **Cards (`.card`):**
  - Background putih (`#FFFFFF`) di mode terang.
  - Border `#E2E8F0` dengan border-radius `12px` (lg) atau `16px` (xl).
  - Hover memunculkan shadow medium.
- **Inputs (`.input`):**
  - Padding nyaman. Outline saat focus berwarna Primary dengan ring yang sangat soft.

## 5. Animations
- Harus terasa mulus dan alami.
- Waktu animasi standar: `200ms ease`.
- `fadeInUp` untuk list item (staggered delay).
- `shimmer` untuk loading skeleton.

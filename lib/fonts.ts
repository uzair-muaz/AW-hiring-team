import { Cormorant_Garamond, Manrope } from "next/font/google";

/** Headlines: a high-contrast editorial serif. Used for display type only, never for controls, tables or forms. */
export const display = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

/** Body copy, navigation, buttons and the whole portal interface. */
export const body = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

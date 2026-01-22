// ============================================
// Chip Chip - Home Page
// ============================================
// Redirects to /games (Find Games tab)

import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/games");
  
  // This won't render but TypeScript needs something
  return null;
}

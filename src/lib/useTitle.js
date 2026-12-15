import { useEffect } from "react";

const DEFAULT = "Diet Crate | Nutrition-Matched Meals Delivered to Your Desk";

export default function useTitle(title) {
  useEffect(() => {
    document.title = title || DEFAULT;
    return () => { document.title = DEFAULT; };
  }, [title]);
}

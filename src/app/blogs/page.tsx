import { permanentRedirect } from "next/navigation";

export default function BlogsRootPage() {
  permanentRedirect("/blogs/news");
}

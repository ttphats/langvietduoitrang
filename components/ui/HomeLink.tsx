import Link from "next/link";
import { House } from "lucide-react";

export default function HomeLink() {
  return (
    <Link className="homeLink" href="/" aria-label="Về trang chủ">
      <House size={19} aria-hidden />
      <span>Trang chủ</span>
    </Link>
  );
}

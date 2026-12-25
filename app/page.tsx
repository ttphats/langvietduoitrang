import { Suspense } from "react";
import Entrance, { Landing } from "./lobby/page-firebase";
export default function Home() {
  return (
    <Suspense fallback={<Landing />}>
      <Entrance />
    </Suspense>
  );
}

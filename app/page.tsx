import { Suspense } from "react";
import Entrance from "./lobby/page-firebase";
export default function Home() {
  return (
    <Suspense>
      <Entrance />
    </Suspense>
  );
}

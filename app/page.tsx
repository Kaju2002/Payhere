"use client";

import { Card } from "../stories/Card";
import Link from "next/link";
import { Button } from "../stories/Button";
import { useDogs } from "./Context/DogContext";
import * as React from "react";
import dynamic from "next/dynamic";
export default function Home() {
  const dogs = useDogs();
  const [open, setOpen] = React.useState(false);
  const SideSheet = React.useMemo(() => dynamic(() => import("./Pages/SideSheet"), { ssr: false }), []);

  return (
    <>
      <div className="flex justify-center my-8 ">
        <Button className="cursor-pointer" onClick={() => setOpen(true)}>
          Click Me
        </Button>
      </div>
      <SideSheet open={open} onOpenChange={setOpen} />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 items-start justify-center min-h-screen bg-gray-50 p-8">
        {dogs.filter(dog => dog._id).map((dog) => (
          <Link href={`/dogs/${dog._id}`} key={dog._id} className="my-8 block">
            <Card
              variant="simple"
              image={dog.image}
              title={dog.title}
              description={dog.description}
              price={dog.price}
            />
          </Link>
        ))}
      </div>
    </>
  );
}
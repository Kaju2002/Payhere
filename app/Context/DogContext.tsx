"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface Dog {
  _id?: string;
  image: string;
  title: string;
  description: string;
  price: number;
}

const DogContext = createContext<Dog[]>([]);

interface DogProviderProps {
  children: ReactNode;
}

export const DogProvider = ({ children }: DogProviderProps) => {
  const [dogs, setDogs] = useState<Dog[]>([]);

  useEffect(() => {
    fetch("/service/routes")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setDogs(data.data);
        }
      });
  }, []);

  return (
    <DogContext.Provider value={dogs}>
      {children}
    </DogContext.Provider>
  );
};

export const useDogs = () => useContext(DogContext);
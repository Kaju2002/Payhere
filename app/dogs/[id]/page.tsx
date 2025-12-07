"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "../../../stories/Button";
import { useRouter } from "next/navigation";

type Dog = {
	_id: string;
	image: string;
	title: string;
	description: string;
	price: number;
};

export default function DogDetailsPage() {
	const { id } = useParams();
	const [dog, setDog] = useState<Dog | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const router = useRouter();

	useEffect(() => {
		if (!id) return;
		fetch(`/service/routes/${id}`)
			.then((res) => res.json())
			.then((data) => {
				if (data.success) {
					setDog(data.data);
					setError("");
				} else {
					setDog(null);
					setError(data.error || "Dog not found");
				}
				setLoading(false);
			})
			.catch(() => {
				setDog(null);
				setError("Failed to fetch dog details");
				setLoading(false);
			});
	}, [id]);

	if (loading) {
		return <div className="text-center mt-20 text-xl">Loading...</div>;
	}
	if (error) {
		return <div className="text-center mt-20 text-xl text-red-500">{error}</div>;
	}
	if (!dog) {
		return <div className="text-center mt-20 text-xl">Dog not found.</div>;
	}

	return (
		<div className="max-w-xl mx-auto p-8 pt-14">
			<img src={dog.image} alt={dog.title} className="rounded-lg w-full mb-6" />
			<h1 className="text-3xl font-bold mb-2">{dog.title}</h1>
			<p className="mb-4">{dog.description}</p>
			<div className="text-pink-600 text-xl font-bold mb-4">Lkr {dog.price}</div>
			<Button
				className="w-full text-lg mt-4"
				onClick={() => router.push(`/checkout?id=${dog._id}`)}
			>
				Pay Now
			</Button>
		</div>
	);
}

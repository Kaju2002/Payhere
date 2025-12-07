"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Input } from "../../stories/Input";
import { Button } from "../../stories/Button";

export default function SideSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
	const [form, setForm] = React.useState({
		image: "",
		title: "",
		description: "",
		price: ""
	});
	const [loading, setLoading] = React.useState(false);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		try {
			const res = await fetch("/service/routes", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					image: form.image,
					title: form.title,
					description: form.description,
					price: Number(form.price),
				}),
			});
			if (!res.ok) throw new Error("Failed to add dog");
			setForm({ image: "", title: "", description: "", price: "" });
			onOpenChange(false);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 z-40" />
				<Dialog.Content className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-lg z-50 p-8 flex flex-col">
					<Dialog.Title className="text-xl font-bold mb-4">Add Dog</Dialog.Title>
					<form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
						<Input name="image" type="text" placeholder="Image URL" value={form.image} onChange={handleChange} required />
						<Input name="title" type="text" placeholder="Name" value={form.title} onChange={handleChange} required />
						<textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className="border rounded p-2" required />
						<Input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} required />
						<div className="flex gap-2 mt-4">
							<Button type="submit" disabled={loading}>{loading ? "Adding..." : "Add"}</Button>
							<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
						</div>
					</form>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

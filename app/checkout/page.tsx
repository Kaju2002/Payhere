"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "../../stories/Button";

interface Dog {
  _id: string;
  image: string;
  title: string;
  price: number;
}

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dogId = searchParams.get("id");
  const [dog, setDog] = useState<Dog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!dogId) {
      setError("No dog selected for checkout.");
      setLoading(false);
      return;
    }
    fetch(`/service/routes/${dogId}`)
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
  }, [dogId]);

  const [payLoading, setPayLoading] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  const handlePay = async () => {
    try {
      setPayLoading(true);
      setPayError(null);

      const orderId = `ORDER-${Date.now()}`;
      const amount = dog ? dog.price.toFixed(2) : "1000.00";
      const currency = "LKR";

      // Get payment hash from backend
      const hashResponse = await fetch("/api/payment/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: orderId,
          amount,
          currency,
          items: dog ? dog.title : "Sample Product",
        }),
      });

      const hashData = await hashResponse.json();
      if (!hashResponse.ok) throw new Error(hashData.error || "Failed to generate payment hash");

      // Configure PayHere payment
      const paymentConfig: PayHerePayment = {
        sandbox: true,
        merchant_id: hashData.merchant_id,
        return_url: `${window.location.origin}/payment/success`,
        cancel_url: `${window.location.origin}/payment/cancel`,
        notify_url: `${window.location.origin}/api/payment/notify`,
        order_id: orderId,
        items: dog ? dog.title : "Sample Product",
        amount,
        currency,
        first_name: "John",
        last_name: "Doe",
        email: "john@example.com",
        phone: "0771234567",
        address: "123 Main Street",
        city: "Colombo",
        country: "Sri Lanka",
        hash: hashData.hash,
      };

      await import("@/lib/payhere").then(({ PayHereService }) => PayHereService.initiatePayment(paymentConfig));
    } catch (err: any) {
      setPayError(err.message || "Unable to start payment. Please try again.");
    } finally {
      setPayLoading(false);
    }
  };


  if (loading) return <div className="text-center mt-20 text-xl">Loading...</div>;
  if (error || !dog) {
    // Hide cart summary and dog data if error or no dog
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center py-8">
        <div className="w-full max-w-5xl bg-white rounded-xl shadow-lg flex flex-col md:flex-row md:gap-10 overflow-hidden">
          {/* Left: Shipping Info */}
          <div className="flex-1 p-10 border-b md:border-b-0 md:border-r">
            <h1 className="text-3xl font-bold mb-6">Checkout</h1>
            <h2 className="text-lg font-semibold mb-4">Shipping Information</h2>
            <div className="flex gap-4 mb-6">
              <button className="flex-1 py-2 rounded-lg border border-blue-600 bg-blue-50 text-blue-700 font-semibold">Delivery</button>
            </div>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full name <span className="text-red-500">*</span></label>
                <input className="w-full border rounded-lg px-3 py-2" placeholder="Full name" defaultValue="" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email address <span className="text-red-500">*</span></label>
                <input className="w-full border rounded-lg px-3 py-2" type="email" placeholder="Email address" defaultValue="" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone number <span className="text-red-500">*</span></label>
                <input className="w-full border rounded-lg px-3 py-2" type="tel" placeholder="Phone number" defaultValue="" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Country <span className="text-red-500">*</span></label>
                <select className="w-full border rounded-lg px-3 py-2" defaultValue="">
                  <option value="">Select country</option>
                  <option value="Sri Lanka">Sri Lanka</option>
                  <option value="United States">United States</option>
                  <option value="India">India</option>
                  {/* Add more countries as needed */}
                </select>
              </div>
              <div className="flex gap-2">
                <input className="flex-1 border rounded-lg px-3 py-2" placeholder="Enter city" />
                <input type="checkbox" id="terms" required />
                <label htmlFor="terms" className="text-xs">I have read and agree to the Terms and Conditions.</label>
              </div>
            </form>
            {/* Show price summary under the form */}
            {dog && (
              <div className="mt-8 flex items-center justify-between bg-gray-100 rounded-lg px-4 py-3 text-lg font-semibold">
                <span>Total</span>
                <span>Lkr {Number(dog.price) + 500}</span>
              </div>
            )}
            {error && <div className="mt-8 text-red-500 text-center">{error}</div>}
          </div>
          {/* Right: Cart Summary is hidden if no dog */}
        </div>
      </div>
    );
  }

    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center py-8">
        <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg flex flex-col md:flex-row overflow-hidden">
          {/* Left: Shipping Info */}
          <div className="flex-1 p-8 border-b md:border-b-0 md:border-r">
            <h1 className="text-3xl font-bold mb-6">Checkout</h1>
            <h2 className="text-lg font-semibold mb-4">Shipping Information</h2>
            <div className="flex gap-4 mb-6">
              <button className="flex-1 py-2 rounded-lg border border-blue-600 bg-blue-50 text-blue-700 font-semibold">Delivery</button>
              <button className="flex-1 py-2 rounded-lg border border-gray-300 bg-white text-gray-700">Pick up</button>
            </div>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full name <span className="text-red-500">*</span></label>
                <input className="w-full border rounded-lg px-3 py-2" placeholder="Full name" defaultValue="" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email address <span className="text-red-500">*</span></label>
                <input className="w-full border rounded-lg px-3 py-2" type="email" placeholder="Email address" defaultValue="" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone number <span className="text-red-500">*</span></label>
                <input className="w-full border rounded-lg px-3 py-2" type="tel" placeholder="Phone number" defaultValue="" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Country <span className="text-red-500">*</span></label>
                <select className="w-full border rounded-lg px-3 py-2" defaultValue="">
                  <option value="">Select country</option>
                  <option value="Sri Lanka">Sri Lanka</option>
                  <option value="United States">United States</option>
                  <option value="India">India</option>
                  {/* Add more countries as needed */}
                </select>
              </div>
              <div className="flex gap-2">
                <input className="flex-1 border rounded-lg px-3 py-2" placeholder="Enter city" />
                <input className="flex-1 border rounded-lg px-3 py-2" placeholder="Enter state" />
                <input className="flex-1 border rounded-lg px-3 py-2" placeholder="Enter ZIP code" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="terms" required />
                <label htmlFor="terms" className="text-xs">I have read and agree to the Terms and Conditions.</label>
              </div>
            </form>
          </div>
          {/* Right: Cart Summary */}
          <div className="w-full md:w-96 p-10 bg-gray-50 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold mb-4">Review your cart</h2>
              <div className="flex items-center gap-4 mb-4">
                <img src={dog.image} alt={dog.title} className="w-16 h-16 object-cover rounded-lg border" />
                <div>
                  <div className="font-medium">{dog.title}</div>
                  <div className="text-xs text-gray-500">1x</div>
                  <div className="font-semibold mt-1">Lkr {dog.price}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <input className="flex-1 border rounded-lg px-3 py-2" placeholder="Discount code" />
                <button className="px-4 py-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-600 font-semibold">Apply</button>
              </div>
              <div className="space-y-1 text-sm mb-4">
                <div className="flex justify-between"><span>Subtotal</span><span>Lkr {dog.price}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span>Lkr 500</span></div>
                <div className="flex justify-between"><span>Discount</span><span className="text-green-600">-Lkr 0</span></div>
                <div className="flex justify-between font-bold text-base mt-2"><span>Total</span><span>Lkr {Number(dog.price) + 500}</span></div>
              </div>
              <Button className="w-full text-lg mt-4" onClick={handlePay}>
                Pay Now
              </Button>
            </div>
            <div className="mt-8 text-xs text-gray-500 flex items-center gap-2">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path fill="#2563eb" d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm-1-7V7h2v6h-2zm0 4v-2h2v2h-2z"/></svg>
              <span>Secure Checkout - SSL Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    );
}

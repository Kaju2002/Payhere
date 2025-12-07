import CryptoJS from "crypto-js";

export class PayHereService {
  static getMerchantId(): string {
    return process.env.NEXT_PUBLIC_PAYHERE_MERCHANT_ID || "";
  }

  static getMerchantSecret(): string {
    return process.env.PAYHERE_MERCHANT_SECRET || "";
  }

  static getMode(): "sandbox" | "live" {
    return (
      (process.env.NEXT_PUBLIC_PAYHERE_MODE as "sandbox" | "live") || "sandbox"
    );
  }

  static generateHash(
    merchantId: string,
    orderId: string,
    amount: string,
    currency: string,
    merchantSecret: string
  ): string {
    const amountFormatted = parseFloat(amount).toFixed(2);
    const hashString =
      merchantId +
      orderId +
      amountFormatted +
      currency +
      CryptoJS.MD5(merchantSecret).toString().toUpperCase();
    return CryptoJS.MD5(hashString).toString().toUpperCase();
  }

  static loadPayHereScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof window !== "undefined" && (window as Window).payhere) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      const mode = this.getMode();
      script.src =
        mode === "sandbox"
          ? "https://sandbox.payhere.lk/lib/payhere.js"
          : "https://www.payhere.lk/lib/payhere.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load PayHere script"));
      document.body.appendChild(script);
    });
  }

  static async initiatePayment(config: PayHerePayment): Promise<void> {
    await this.loadPayHereScript();
    const payhere = (window as Window).payhere;

    payhere.onCompleted = function (orderId: string) {
      console.log("Payment completed. OrderID:", orderId);
      if (config.return_url) window.location.href = config.return_url;
    };

    payhere.onDismissed = function () {
      console.log("Payment dismissed");
      if (config.cancel_url) window.location.href = config.cancel_url;
    };

    payhere.onError = function (error: string) {
      console.log("Error:", error);
      alert("Payment error: " + error);
    };

    payhere.startPayment(config);
  }
}

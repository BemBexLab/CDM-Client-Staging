import { Suspense } from "react";
import CheckoutPage from "./Components/CheckOutPage";

export default function Page() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <CheckoutPage />
        </Suspense>
    );
}
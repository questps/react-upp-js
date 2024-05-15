"use client";

import { CreditCardToken, CreditCardTokenCallback } from "@questps/react-upp-js";
import "@questps/react-upp-js/css/creditCardToken.css";
import { useRef, useState } from "react";
import { payWithServer } from "./server";

export default function Home() {
  const [error, setError] = useState<string>();
  const [paymentResult, setPaymentResult] = useState<any>();
  const getToken = useRef<CreditCardTokenCallback>();

  // This function is called when the user clicks the submit button or presses enter on the credit card token form
  const submitToken = async () => {
    setError(undefined);
    const creditCardToken = await getToken.current!();
    setPaymentResult(await payWithServer(creditCardToken));
  };

  if (paymentResult) {
    const isApproved = paymentResult.approved === true;
    return (
      <div className={`paymentResult ${isApproved ? "approved" : "declined"}`}>
        Your transaction was {isApproved ? "APPROVED" : "DECLINED"}
      </div>
    );
  }

  return (
    <main>
      <div>
        <CreditCardToken
          uppPublicToken={process.env.NEXT_PUBLIC_UPP_TOKEN!}
          environment="sandbox"
          getToken={i => {
            getToken.current = i;
          }}
          handleInvalid={setError}
          handleSubmit={submitToken}
          singleUse={true}
          autoFocus
        />
      </div>
      {error && <div style={{ color: "red" }}>{error}</div>}
      <div className="actions">
        <button type="button" onClick={submitToken}>
          Pay
        </button>
      </div>
    </main>
  );
}

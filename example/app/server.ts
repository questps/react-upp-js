"use server";

import { headers } from "next/headers";

const UPP_API_URL = process.env.UPP_API_URL!;
const UPP_PRIVATE_TOKEN = process.env.UPP_PRIVATE_TOKEN!;

async function uppFetch(url: string, options: RequestInit & { json?: any }) {
  const newOptions = { ...options };
  if (options.json) newOptions.body = JSON.stringify(options.json);

  const result = await fetch(`${UPP_API_URL}${url}`, {
    headers: {
      Authorization: `Bearer ${UPP_PRIVATE_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(options.json),
    ...options,
  });

  const body = await result.json();
  return { ok: result.ok, body };
}

export async function payWithServer(customerToken: string): Promise<any> {
  const formattedAddress = {
    firstName: "John",
    lastName: "Smith",
    line1: "123 Swanston Street",
    city: "Melbourne",
    state: "VIC",
    postCode: "3000",
    countryCode: "au",
  };

  // This should be a UUID but to avoid a dependancy in example source we are using random
  const transactionReference = Math.floor(Math.random() * 1e10).toString();

  const authResult = await uppFetch("/v1/transactions", {
    json: {
      transactionType: "purchase",
      amount: 1,
      currency: "aud",
      // This assumes a reverse proxy is used to forward the client's IP address
      clientIpAddress: headers().get("x-forwarded-for"),
      customerToken,
      transactionReference,
      provider: "financialCard",
      saleType: "website",
      items: [
        {
          type: "sku",
          itemReference: "1",
          name: "Flowers",
          amount: 1,
          quantity: 1,
        },
      ],
      billing: formattedAddress,
      shipping: {
        isPickup: false,
        address: formattedAddress,
      },
      shopper: {
        firstName: "John",
        lastName: "Smith",
      },
    },
    method: "POST",
  });

  if (authResult.body.approved !== undefined) return authResult.body;

  const completeResult = await uppFetch(`/v1/transactions/${transactionReference}/complete`, {
    method: "POST",
  });
  return completeResult.body;
}

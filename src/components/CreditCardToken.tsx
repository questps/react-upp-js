import React from "react";
import { useCallback, useEffect, useState } from "react";
import { PaymentWidgetResult, createPaymentWidget, loadQuestUppScript } from "../utils/loadQuestUppScript";

export type CreditCardTokenCallback = () => Promise<string>;

export interface CreditCardTokenProps {
  getToken?: (callback: CreditCardTokenCallback) => void;
  handleInvalid?: (error: string) => void;
  handleSubmit?: () => void;
  uppPublicToken: string;
  environment: "sandbox" | "production";
}

export default function CreditCardToken({
  getToken,
  environment,
  uppPublicToken,
  handleInvalid,
  handleSubmit,
}: CreditCardTokenProps) {
  const [paymentWidgetResult, setPaymentWidgetResult] = useState<PaymentWidgetResult>();

  useEffect(() => {
    if (!getToken) return;
    getToken(async () => {
      const waitForReady = paymentWidgetResult?.widgetIsLoaded;
      if (!waitForReady) throw new Error("Widget not initialised");
      await waitForReady;
      return await paymentWidgetResult.getToken();
    });
  }, [getToken, paymentWidgetResult?.getToken]);

  const initialiseWidget = useCallback(async (ref: HTMLDivElement | null) => {
    if (!ref) return;
    await loadQuestUppScript(environment);
    setPaymentWidgetResult(
      await createPaymentWidget(ref, uppPublicToken, {
        invalidElement: undefined,
        skipFormHandling: true,
        handleInvalid,
        handleSubmit,
      })
    );
  }, []);

  return (
    <div style={{ position: "relative" }} className="financial-card-token">
      {!paymentWidgetResult && (
        <div className="quest-financial-widget-placeholder">
          <div style={{ background: "#e9eaec", width: 85, height: 16 }} />
          <div style={{ display: "flex", gap: 20, marginTop: 18 }}>
            <div style={{ background: "#e9eaec", width: 80, height: 16 }} />
            <div style={{ flexGrow: 1 }} />
            <div style={{ background: "#e9eaec", width: 40, height: 16 }} />
            <div style={{ background: "#e9eaec", width: 43, height: 16 }} />
          </div>
        </div>
      )}
      <div
        ref={initialiseWidget}
        style={paymentWidgetResult ? undefined : { visibility: "hidden", height: 0 }}
        className="widget"
      ></div>
    </div>
  );
}

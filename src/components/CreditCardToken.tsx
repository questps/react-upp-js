import React from "react";
import { useCallback, useEffect, useState } from "react";
import { PaymentWidgetResult, createPaymentWidget, loadQuestUppScript } from "../utils/loadQuestUppScript";

export type CreditCardTokenCallback = () => Promise<string>;

export type FocusCallback = () => void;

export interface CreditCardTokenProps {
  getToken?: (callback: CreditCardTokenCallback) => void;
  handleInvalid?: (error: string) => void;
  handleSubmit?: () => void;
  uppPublicToken?: string;
  environment?: "sandbox" | "production";
  autoFocus?: boolean;
  getFocus?: (callback: FocusCallback) => void;
  singleUse?: boolean;
  refresh?: string;
}

export default function CreditCardToken({
  getToken,
  environment,
  uppPublicToken,
  handleInvalid,
  handleSubmit,
  getFocus,
  autoFocus,
  singleUse,
  refresh,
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

  useEffect(() => {
    if (!getFocus) return;
    getFocus(async () => {
      const waitForReady = paymentWidgetResult?.widgetIsLoaded;
      if (!waitForReady) throw new Error("Widget not initialised");
      await waitForReady;
      return await paymentWidgetResult.focus();
    });
  }, [getFocus, paymentWidgetResult?.focus]);

  const initialiseWidget = useCallback(async (ref: HTMLDivElement | null) => {
    if (!ref) return;
    if (environment || uppPublicToken) {
      if (environment && uppPublicToken) await loadQuestUppScript(environment, uppPublicToken);
      else throw new Error("environment and uppPublicToken must be provided together");
    }
    const fetchedPaymentWidgetResult = await createPaymentWidget(ref, {
      invalidElement: undefined,
      skipFormHandling: true,
      handleInvalid,
      handleSubmit,
      singleUse,
    });
    setPaymentWidgetResult(fetchedPaymentWidgetResult);

    if (autoFocus) {
      fetchedPaymentWidgetResult.focus();
    }
  }, []);

  return (
    <div style={{ position: "relative" }} className="financial-card-token">
      {!paymentWidgetResult && (
        <div className="widget">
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
        key={refresh}
      ></div>
    </div>
  );
}

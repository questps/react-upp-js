const SCRIPT_ID = "upp-credit-card-script";
const PRODUCTION_URL = "https://cards.upp.qps.io/js/widget-v1.js";
const SANDBOX_URL = "https://cards.sandbox.upp.qps.io/js/widget-v1.js";

export function loadQuestUppScript(environment: "sandbox" | "production") {
  return new Promise<void>((resolve, reject) => {
    const url = environment === "sandbox" ? SANDBOX_URL : PRODUCTION_URL;
    const existingScript = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existingScript) {
      if (existingScript.src !== url) reject(new Error("Script is loaded but with a different environment or URL"));
      resolve();
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = url;
    script.onload = async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((window as any).__questPaymentWidget?.questPaymentWidget) resolve();
      else reject("JS failed to load");
    };
    document.head.appendChild(script);
  });
}

export interface PaymentWidgetOptions {
  // The name of the input field
  fieldName?: string;

  // Triggered when there is an invalid field, so you can customise the error.
  handleInvalid?: (error: string) => void;

  // Class to apply when the credit card token becomes in focus
  focusClass?: string;

  // Class to apply when the credit card token form is invalid
  invalidClass?: string;

  // If true then the credit card widget will not create a token on submit. You will need to call this yourself.
  skipFormHandling?: boolean;
}

export interface PaymentWidgetResult {
  focus: () => void;
  getToken: () => Promise<string>;
  widgetIsLoaded: Promise<void>;
}

export interface CreatePaymentWidget {
  fieldName?: string;
  handleInvalid?: (error: string) => void;
  handleSubmit?: () => void;
  invalidElement?: string;
  focusClass?: string;
  invalidClass?: string;
  skipFormHandling?: boolean;
}

export function createPaymentWidget(
  selector: string | HTMLDivElement,
  publicKey: string,
  options?: CreatePaymentWidget
): PaymentWidgetResult {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const questWidget = (window as any).__questPaymentWidget?.questPaymentWidget;
  if (!questWidget) throw new Error("Quest widget not loaded");
  return questWidget(selector, publicKey, options);
}

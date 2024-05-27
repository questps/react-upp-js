const SCRIPT_ID = "upp-credit-card-script";
const PRODUCTION_URL = "https://cards.upp.qps.io/js/widget-v1.js";
const SANDBOX_URL = "https://cards.sandbox.upp.qps.io/js/widget-v1.js";

let lastLoad: {
  environment: "sandbox" | "production" | undefined;
  publicToken: string | undefined;
};

// Having a rejected promise outside of the function causes NextJS to trigger a 500 error. No idea why, seems like a NextJS bug.
// Tested in NextJS 14.2.3 which is the latest at the time.
export let waitForUppScriptToLoad: () => Promise<void> = () =>
  Promise.reject(new Error("loadQuestUppScript must be called"));

export function loadQuestUppScript(environment: "sandbox" | "production", publicToken: string): Promise<void> {
  if (lastLoad && (lastLoad.environment !== environment || lastLoad.publicToken !== publicToken))
    throw new Error("loadQuestUppScript can only be called once with the same environment and public token");

  if (lastLoad) return waitForUppScriptToLoad();

  const run = new Promise<void>((resolve, reject) => {
    const url = environment === "sandbox" ? SANDBOX_URL : PRODUCTION_URL;
    const existingScript = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existingScript) {
      if (existingScript.src !== url) reject(new Error("Script is loaded but with a different environment or URL"));
      resolve();
    }

    lastLoad = { environment, publicToken };
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = url;
    script.onload = async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const uppObject: any = (window as any).__questUpp;

      if (uppObject) {
        uppObject.uppInitialise(publicToken);
        resolve();
      } else reject(new Error("JS failed to load"));
    };
    script.onerror = () => {
      reject(new Error("Failed to load script"));
    };
    document.head.appendChild(script);
  });
  waitForUppScriptToLoad = () => run;
  return waitForUppScriptToLoad();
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
  singleUse?: boolean;
  publicUppToken?: string;
}

export async function createPaymentWidget(
  selector: string | HTMLDivElement,
  options?: CreatePaymentWidget
): Promise<PaymentWidgetResult> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const questWidget = (window as any).__questUpp?.questPaymentWidget;
  if (!questWidget) throw new Error("Quest widget not loaded");
  return questWidget(selector, options);
}

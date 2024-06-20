import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import CreditCardToken from "../components/CreditCardToken";

// More on how to set up stories at: https://storybook.js.org/docs/writing-stories#default-export
const meta = {
  title: "Example/CreditCardToken",
  component: CreditCardToken,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/configure/story-layout
    layout: "centered",
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/writing-docs/autodocs
  tags: ["autodocs"],
  // More on argTypes: https://storybook.js.org/docs/api/argtypes
  argTypes: {
    environment: {
      type: "string",
      options: ["sandbox", "production"],
      control: { type: "select" },
      description:
        "Sandbox is for testing using a set of test cards and production is for processing live transactions",
    },
    getToken: {
      type: "function",
      description:
        "When specified the method will be called with a method which fetches the token. You would store this value in your parent component",
    },
    getFocus: {
      type: "function",
      description:
        "When specified the method will be called with a method which focuses the widget. You would store this value in your parent component",
    },
    uppPublicToken: { type: "string", description: "The public token to use for the UPP widget" },
    handleInvalid: {
      type: "function",
      description:
        "Called when the widget is validated and a field is invalid. The first parameter will be the error string",
    },
    handleSubmit: { type: "function", description: "Called when the widget is submitted" },
    autoFocus: { type: "boolean", description: "If true the widget will be focused on load" },
    singleUse: {
      type: "boolean",
      required: false,
      description: "If false the token will be reusable otherwise the token can only be used once",
    },
    refresh: {
      type: "string",
      required: false,
      description: "If specified the widget will refresh when the string changes",
    },
  },
  // Use `fn` to spy on the onClick arg, which will appear in the actions panel once invoked: https://storybook.js.org/docs/essentials/actions#action-args
  args: { getToken: fn(), handleInvalid: fn(), handleSubmit: fn(), getFocus: fn() },
} satisfies Meta<typeof CreditCardToken>;

export default meta;
type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/writing-stories/args
export const Sandbox: Story = {
  args: {
    environment: "sandbox",
    uppPublicToken: "test",
    autoFocus: true,
  },
};

/** The four CattleCo n8n workflows, node by node, plus the sample order that runs through them. */
export type NodeKind = "whatsapp" | "sheets" | "ai" | "code" | "branch" | "webhook" | "razorpay" | "filter" | "edit" | "pdf" | "handoff";

export interface FlowNode {
  name: string;
  kind: NodeKind;
  /** n8n node type, as shown to visitors */
  type: string;
  does: string;
  /** a tool the AI agent can call, rather than a fixed next step */
  tool?: boolean;
  /** not used by the sample order */
  skipped?: boolean;
}

export interface Flow {
  title: string;
  role: string;
  /** what starts the next workflow */
  next?: string;
  nodes: FlowNode[];
}

export const FLOWS: Flow[] = [
  {
    title: "WhatsApp Customer Bot",
    role: "Greets the customer, answers questions and works out what they want.",
    next: "Order details handed over",
    nodes: [
      { name: "WhatsApp Trigger", kind: "whatsapp", type: "Trigger", does: "Starts the moment a customer sends a message." },
      { name: "Identify Customer", kind: "sheets", type: "Google Sheets", does: "Finds the customer by their WhatsApp number." },
      { name: "AI Agent", kind: "ai", type: "OpenAI GPT-4o", does: "Understands the message, remembers the chat and picks the right tool." },
      { name: "Explore Products", kind: "sheets", type: "Agent tool", does: "Looks up products and prices to answer questions.", tool: true },
      { name: "Log Subscription", kind: "sheets", type: "Agent tool", does: "Saves a subscription request when a customer asks for one.", tool: true, skipped: true },
      { name: "Trigger Order Flow", kind: "handoff", type: "Agent tool", does: "Passes the order to the next workflow as clean data.", tool: true },
    ],
  },
  {
    title: "Order Processing",
    role: "Checks stock and works out the price with fixed rules, not AI.",
    next: "Customer replies YES",
    nodes: [
      { name: "Order Webhook", kind: "webhook", type: "Webhook", does: "Receives the order from the WhatsApp bot." },
      { name: "Get Product Details", kind: "sheets", type: "Google Sheets", does: "Reads the product’s price, GST rate and availability." },
      { name: "Calculate Pricing", kind: "code", type: "Code", does: "Works out the subtotal, GST and total." },
      { name: "Is Product Available?", kind: "branch", type: "IF", does: "Continues only when the product is in stock." },
      { name: "Send Order Summary", kind: "whatsapp", type: "WhatsApp", does: "Sends the total and asks the customer to reply YES." },
    ],
  },
  {
    title: "Payment & Order Creation",
    role: "Saves the confirmed order and sends a payment link.",
    next: "Customer pays",
    nodes: [
      { name: "Confirm Order Webhook", kind: "webhook", type: "Webhook", does: "Starts when the customer confirms the order." },
      { name: "Generate Order ID", kind: "code", type: "Code", does: "Creates a unique order number." },
      { name: "Create Payment Link", kind: "razorpay", type: "Razorpay API", does: "Creates a Razorpay link for the exact total." },
      { name: "Write Order", kind: "sheets", type: "Google Sheets", does: "Saves the order with its payment marked as pending." },
      { name: "Write Order Items", kind: "sheets", type: "Google Sheets", does: "Saves each product in the order." },
      { name: "Send Payment Link", kind: "whatsapp", type: "WhatsApp", does: "Sends the payment link in the same chat." },
    ],
  },
  {
    title: "Payment Confirmation",
    role: "Hears from Razorpay, marks the order paid and sends the receipt.",
    nodes: [
      { name: "Razorpay Webhook", kind: "webhook", type: "Webhook", does: "Razorpay reports that a payment has happened." },
      { name: "Verify Payment", kind: "filter", type: "Filter", does: "Lets only paid payment links through." },
      { name: "Extract Details", kind: "edit", type: "Set", does: "Picks out the order number, payment number and amount." },
      { name: "Update Order Paid", kind: "sheets", type: "Google Sheets", does: "Changes the order from pending to paid." },
      { name: "Generate Receipt", kind: "pdf", type: "HTTP Request", does: "Creates the PDF receipt." },
      { name: "Send Receipt", kind: "whatsapp", type: "WhatsApp", does: "Sends the receipt to the customer on WhatsApp." },
    ],
  },
];

export interface FlowStep {
  flow: number;
  node: number;
}

/** Order in which the sample run visits the nodes. */
export const RUN: FlowStep[] = FLOWS.flatMap((f, flow) =>
  f.nodes.flatMap((n, node) => (n.skipped ? [] : [{ flow, node }])),
);

export const NODE_COUNT = FLOWS.reduce((sum, f) => sum + f.nodes.length, 0);

const at = (flow: number, node: number) => RUN.findIndex((s) => s.flow === flow && s.node === node);

/** Sample chat. Each line appears when the run reaches its step. */
export const CHAT: { at: number; from: "customer" | "bot"; lines: string[]; file?: string; link?: string }[] = [
  { at: at(0, 0), from: "customer", lines: ["Hi, 2 packs of A2 paneer (500 g) please"] },
  { at: at(0, 2), from: "bot", lines: ["Namaste! Let me check that for you."] },
  { at: at(1, 4), from: "bot", lines: ["2 × A2 Paneer 500 g", "Subtotal ₹500 + GST ₹25", "Total ₹525. Reply YES to confirm."] },
  { at: at(2, 0), from: "customer", lines: ["YES"] },
  { at: at(2, 5), from: "bot", lines: ["Order CC-1024 is saved."], link: "Pay ₹525" },
  { at: at(3, 5), from: "bot", lines: ["Payment received. Thank you!"], file: "Receipt CC-1024.pdf" },
];

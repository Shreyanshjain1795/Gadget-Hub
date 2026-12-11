import mongoose, { InferSchemaType, Model } from "mongoose";

// A copy of what was bought, taken at the moment of purchase. Later price
// changes in the products collection do not rewrite old orders.
const itemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [itemSchema], required: true },
    amount: { type: Number, required: true }, // total in rupees
    address: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    status: { type: String, enum: ["created", "paid"], default: "created" },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String },
  },
  { timestamps: true }
);

export type OrderDoc = InferSchemaType<typeof orderSchema>;

export const OrderModel: Model<OrderDoc> =
  mongoose.models.Order || mongoose.model<OrderDoc>("Order", orderSchema);

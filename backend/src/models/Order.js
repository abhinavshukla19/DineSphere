// Order model — the entity driven through the real-time state machine.
// Status transitions are broadcast over WebSockets to customer, merchant and courier.

import mongoose from 'mongoose';

const { Schema } = mongoose;

export const ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'Preparing',
  'Courier Assigned',
  'Picked Up',
  'Delivered',
  'Cancelled',
];

const orderItemSchema = new Schema(
  {
    menuItemId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    // Human-friendly reference code shown in the UI (e.g. ORD-482013).
    // Unique so it can safely address an order — the controller retries on collision.
    orderCode: { type: String, unique: true },

    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerName: { type: String, required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    restaurantName: { type: String, required: true },

    items: { type: [orderItemSchema], required: true, validate: (v) => v.length > 0 },
    total: { type: Number, required: true },
    deliveryFee: { type: Number, default: 0 },
    tip: { type: Number, default: 0 },
    address: { type: String, required: true },

    status: { type: String, enum: ORDER_STATUSES, default: 'Pending', index: true },

    // Courier assignment + live location for GPS tracking.
    riderId: { type: Schema.Types.ObjectId, ref: 'User' },
    riderName: { type: String },
    riderLat: { type: Number },
    riderLng: { type: Number },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        // The frontend keys sockets/status on `id`; expose the friendly code there so
        // "#ORD-4821" renders nicely, while keeping the Mongo _id available as `_ref`.
        ret.id = ret.orderCode || ret._id.toString();
        ret._ref = ret._id.toString();
        ret.customerId = ret.customerId.toString();
        ret.restaurantId = ret.restaurantId.toString();
        if (ret.riderId) ret.riderId = ret.riderId.toString();
        ret.createdAt = ret.createdAt instanceof Date ? ret.createdAt.toISOString() : ret.createdAt;
        delete ret._id;
        return ret;
      },
    },
  }
);

export const Order = mongoose.model('Order', orderSchema);

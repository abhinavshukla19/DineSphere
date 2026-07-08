// Reservation model — a customer's table booking request that a merchant accepts or declines.

import mongoose from 'mongoose';

const { Schema } = mongoose;

export const RESERVATION_STATUSES = ['Pending', 'Accepted', 'Declined'];

const reservationSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerName: { type: String, required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    restaurantName: { type: String, required: true },
    guestCount: { type: Number, required: true, min: 1 },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    status: { type: String, enum: RESERVATION_STATUSES, default: 'Pending', index: true },
    specialRequest: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.customerId = ret.customerId.toString();
        ret.restaurantId = ret.restaurantId.toString();
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
        if (!ret.specialRequest) delete ret.specialRequest;
        return ret;
      },
    },
  }
);

export const Reservation = mongoose.model('Reservation', reservationSchema);

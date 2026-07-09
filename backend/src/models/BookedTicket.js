// BookedTicket model — a customer's purchased tickets for a FoodEvent.

import mongoose from 'mongoose';

const { Schema } = mongoose;

const bookedTicketSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: 'FoodEvent', required: true, index: true },
    eventTitle: { type: String, required: true },
    restaurantName: { type: String, required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    totalPaid: { type: Number, required: true, min: 0 },
    date: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.eventId = ret.eventId.toString();
        ret.customerId = ret.customerId.toString();
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
        return ret;
      },
    },
  }
);

export const BookedTicket = mongoose.model('BookedTicket', bookedTicketSchema);

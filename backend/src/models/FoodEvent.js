// FoodEvent model — a ticketed experience (masterclass, tasting night) hosted by a restaurant.

import mongoose from 'mongoose';

const { Schema } = mongoose;

const foodEventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    restaurantName: { type: String, required: true },
    date: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    image: { type: String },
    availableTickets: { type: Number, required: true, min: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.restaurantId = ret.restaurantId.toString();
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
        return ret;
      },
    },
  }
);

export const FoodEvent = mongoose.model('FoodEvent', foodEventSchema);

// MenuItem model — a NoSQL document with a variable, restaurant-specific shape.

import mongoose from 'mongoose';

const { Schema } = mongoose;

const menuItemSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    category: { type: String, default: 'General' },
    available: { type: Boolean, default: true },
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
        return ret;
      },
    },
  }
);

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);

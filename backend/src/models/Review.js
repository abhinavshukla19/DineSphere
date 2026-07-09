// Review model — a customer rating + text for a restaurant.
// The restaurant's aggregate `rating` is recomputed from these on every new review.

import mongoose from 'mongoose';

const { Schema } = mongoose;

const reviewSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, default: '' },
    image: { type: String },
    aiSuggested: { type: Boolean, default: false },
    // Display date the frontend renders (YYYY-MM-DD); set at creation.
    date: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.restaurantId = ret.restaurantId.toString();
        if (ret.userId) ret.userId = ret.userId.toString();
        if (!ret.date && ret.createdAt) {
          ret.date = new Date(ret.createdAt).toISOString().split('T')[0];
        }
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
        if (!ret.image) delete ret.image;
        return ret;
      },
    },
  }
);

export const Review = mongoose.model('Review', reviewSchema);

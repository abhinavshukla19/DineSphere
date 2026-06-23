// Restaurant model — carries GeoJSON point data and a 2dsphere index so the discovery
// engine can run high-performance $geoNear proximity queries (Week 1 deliverable).
//
// Storage:  location = { type: 'Point', coordinates: [lng, lat] }   (GeoJSON order is [lng, lat]!)
// API shape: the frontend consumes flat { lat, lng }, so toJSON flattens it back.

import mongoose from 'mongoose';

const { Schema } = mongoose;

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    // IMPORTANT: GeoJSON stores coordinates as [longitude, latitude].
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length === 2,
        message: 'coordinates must be [lng, lat]',
      },
    },
  },
  { _id: false }
);

const restaurantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: pointSchema, required: true },
    image: { type: String, default: '' },
    cuisines: { type: [String], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    address: { type: String, default: '' },
    verified: { type: Boolean, default: false },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        if (ret.location?.coordinates) {
          ret.lng = ret.location.coordinates[0];
          ret.lat = ret.location.coordinates[1];
        }
        if (ret.ownerId) ret.ownerId = ret.ownerId.toString();
        delete ret._id;
        delete ret.location;
        return ret;
      },
    },
  }
);

// The critical geospatial index enabling $geoNear / $near queries.
restaurantSchema.index({ location: '2dsphere' });
// Compound index that supports discovery sorted by rating within a cuisine.
restaurantSchema.index({ verified: 1, rating: -1 });

// Convenience virtuals so lat/lng can be read directly off a document.
restaurantSchema.virtual('lat').get(function getLat() {
  return this.location?.coordinates?.[1];
});
restaurantSchema.virtual('lng').get(function getLng() {
  return this.location?.coordinates?.[0];
});

// Helper to build a GeoJSON point from flat lat/lng (frontend input).
export function toGeoPoint(lat, lng) {
  return { type: 'Point', coordinates: [Number(lng), Number(lat)] };
}

export const Restaurant = mongoose.model('Restaurant', restaurantSchema);

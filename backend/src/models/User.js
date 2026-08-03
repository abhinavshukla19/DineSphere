// User model — shared across all four personas (customer, merchant, delivery, admin).
//
// Auth note: login is credential-based (email + password). Assigning the plaintext
// `password` virtual bcrypt-hashes it into `passwordHash` (which is never serialised).
// The account's role lives in the DB and is resolved from the verified credentials.

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema } = mongoose;

export const USER_ROLES = ['customer', 'merchant', 'delivery', 'admin'];

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    role: { type: String, enum: USER_ROLES, required: true },
    passwordHash: { type: String, select: false },

    avatar: { type: String },
    phone: { type: String },

    // Customer-only
    loyaltyPoints: { type: Number },
    // Delivery-only
    earnings: { type: Number },
    // Merchant-only — points to the restaurant this user owns
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant' },

    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        if (ret.restaurantId) ret.restaurantId = ret.restaurantId.toString();
        delete ret._id;
        delete ret.passwordHash;
        // Strip undefined optional role fields so the payload matches the frontend shape.
        if (ret.loyaltyPoints === undefined || ret.loyaltyPoints === null) delete ret.loyaltyPoints;
        if (ret.earnings === undefined || ret.earnings === null) delete ret.earnings;
        if (!ret.restaurantId) delete ret.restaurantId;
        return ret;
      },
    },
  }
);

// Stage a plaintext password for hashing. The actual hash happens asynchronously in the
// pre-save hook below so bcrypt never blocks the event loop on the request path.
userSchema.virtual('password').set(function setPassword(plain) {
  if (plain) this._plainPassword = plain;
});

userSchema.pre('save', async function hashPassword(next) {
  if (this._plainPassword) {
    this.passwordHash = await bcrypt.hash(this._plainPassword, 10);
    this._plainPassword = undefined;
  }
  next();
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  if (!this.passwordHash) return Promise.resolve(false);
  return bcrypt.compare(plain, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);

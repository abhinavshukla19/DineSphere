// User model — shared across all four personas (customer, merchant, delivery, admin).
//
// Auth note: the DineSphere frontend performs a passwordless demo login (email + role),
// so `passwordHash` is optional. When a password IS set, it is bcrypt-hashed and can be
// verified via `comparePassword`. Either way a real signed JWT is issued on login.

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

// Hash the password whenever a plaintext `password` virtual is assigned.
userSchema.virtual('password').set(function setPassword(plain) {
  if (plain) {
    this.passwordHash = bcrypt.hashSync(plain, 10);
  }
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  if (!this.passwordHash) return false;
  return bcrypt.compareSync(plain, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);

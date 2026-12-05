import { Schema, model, models, Document, Types } from "mongoose";

export interface ITrip extends Document {
  userId: Types.ObjectId;
  title: string;
  destination: string;
  state: string;
  days: number;
  travelers: number;
  estimatedBudgetInr: number;
  currency: "INR";
  createdAt: Date;
  updatedAt: Date;
}

const TripSchema = new Schema<ITrip>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    days: { type: Number, required: true, min: 1 },
    travelers: { type: Number, required: true, min: 1, default: 1 },
    estimatedBudgetInr: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
  },
  { timestamps: true }
);

export const TripModel = models.Trip || model<ITrip>("Trip", TripSchema);

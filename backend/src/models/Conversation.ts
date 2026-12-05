import { Schema, model, models, Document, Types, Model } from "mongoose";
import { StructuredTravelResponse } from "../types/travel";

export interface IMessage {
  _id?: Types.ObjectId;
  role: "user" | "assistant" | "system";
  content: string;
  structuredData?: StructuredTravelResponse;
  createdAt: Date;
}

export interface IConversation extends Document {
  userId: Types.ObjectId;
  title: string;
  destination?: string;
  budgetInr?: number;
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    role: {
      type: String,
      enum: ["user", "assistant", "system"],
      required: true,
    },
    content: { type: String, required: true, maxlength: 10000 },
    structuredData: { type: Schema.Types.Mixed, required: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ConversationSchema = new Schema<IConversation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      default: "New Trip Chat",
    },
    destination: { type: String, trim: true, maxlength: 100 },
    budgetInr: { type: Number, min: 0 },
    messages: { type: [MessageSchema], default: [] },
  },
  { timestamps: true, versionKey: false }
);

ConversationSchema.index({ userId: 1, updatedAt: -1 });

export const ConversationModel: Model<IConversation> =
  (models.Conversation as Model<IConversation>) ||
  model<IConversation>("Conversation", ConversationSchema);

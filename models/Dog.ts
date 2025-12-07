import mongoose, { Schema, Document, models } from "mongoose";

export interface DogDocument extends Document {
  image: string;
  title: string;
  description: string;
  price: number;
}

const DogSchema = new Schema<DogDocument>({
  image: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
});

export default models.Dog || mongoose.model<DogDocument>("Dog", DogSchema);

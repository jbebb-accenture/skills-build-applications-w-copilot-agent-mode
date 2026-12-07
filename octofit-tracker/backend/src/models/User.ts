import { Schema, model } from 'mongoose';

const userSchema = new Schema({
  name: { type: String, required: [true, 'User name is required'], trim: true },
  email: { type: String, required: [true, 'User email is required'], trim: true, lowercase: true, unique: true },
  team: { type: Schema.Types.ObjectId, ref: 'Team' },
  fitnessGoal: { type: String, required: [true, 'Fitness goal is required'], trim: true },
}, { timestamps: true });

export const User = model('User', userSchema);

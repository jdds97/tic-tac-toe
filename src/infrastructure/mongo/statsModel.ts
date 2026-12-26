import mongoose, { InferSchemaType, Model, Schema } from 'mongoose';

const counter = { type: Number, required: true, default: 0 };

const statsSchema = new Schema({
  playerWins: counter,
  aiWins: counter,
  draws: counter,
  totalGames: counter,
}, { timestamps: true });

type StatsRecord = InferSchemaType<typeof statsSchema>;

export const StatsModel =
  (mongoose.models.Stats as Model<StatsRecord>) ?? mongoose.model('Stats', statsSchema);

import mongoose from "mongoose"

const HighlightSchema = new mongoose.Schema(
  {
    uuid: {
      type: String,
      required: true,
      unique: true,
    },
    pdfUuid: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    pageNumber: {
      type: Number,
      required: true,
    },
    highlightedText: {
      type: String,
      required: true,
    },
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      width: { type: Number, required: true },
      height: { type: Number, required: true },
    },
    boundingBox: {
      left: { type: Number, required: true },
      top: { type: Number, required: true },
      right: { type: Number, required: true },
      bottom: { type: Number, required: true },
    },
    color: {
      type: String,
      default: "#ffff00", // Yellow highlight
    },
    note: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
)

// Create indexes for faster queries
HighlightSchema.index({ pdfUuid: 1, userId: 1 })
HighlightSchema.index({ userId: 1 })

export default mongoose.models.Highlight || mongoose.model("Highlight", HighlightSchema)

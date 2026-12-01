"use client"
import TrainerBoard from "../trainer-board"

/** TRAIN tab: the best-move trainer (you play both sides, hints show winning cells). */
export default function TrainScreen() {
  return (
    <div className="w-full flex justify-center">
      <TrainerBoard />
    </div>
  )
}

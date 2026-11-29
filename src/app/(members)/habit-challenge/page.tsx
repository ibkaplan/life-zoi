import type { Metadata } from "next";
import { HabitChallenge } from "@/components/habit-challenge/habit-challenge";

export const metadata: Metadata = {
  title: "21-day habit challenge",
  description: "Pick one small habit, check in on the days you do it, and earn a badge after 21 check-ins. No deadline, and a pause takes nothing away.",
};

export default function HabitChallengePage() {
  return <HabitChallenge variant="page" />;
}

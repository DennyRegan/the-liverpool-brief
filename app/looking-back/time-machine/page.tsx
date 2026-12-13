import { redirect } from "next/navigation";
import { machinePath } from "@/lib/machine-path";
export default function TimeMachine() {
  redirect(machinePath(1988));
}

import { DOORS } from "@/lib/data";
import { DoorView } from "../doors/DoorView";
import "../doors/doors.css";
import type { StageLayout } from "./stage-layout";

interface DoorStageProps {
  readonly layout: StageLayout;
  readonly openDoor: number | null;
}

/** The wall with all the doors, drawn full screen so the camera can move around it between pages. */
export function DoorStage({ layout, openDoor }: DoorStageProps) {
  const { floorY, doors, view } = layout;
  const skirting = Math.min(22, Math.max(12, view.width * 0.012));
  // the heading sits the same distance above the doors as on the home page
  const headingGap = Math.min(64, Math.max(40, view.width * 0.034));
  return (
    <div className="doors-wall pointer-events-none absolute inset-0">
      <p className="absolute inset-x-0 px-5 text-center font-bold" style={{ bottom: view.height - doors[0].top + headingGap, fontSize: "clamp(2.2rem, 4.4vw, 4.6rem)", lineHeight: 1.15, letterSpacing: "-0.025em" }}>
        Magic happens behind the doors
      </p>
      <div className="door-skirting absolute inset-x-0" style={{ top: floorY - skirting, height: skirting }} />
      <div className="absolute inset-x-0 bottom-0" style={{ top: floorY, background: "var(--bg)" }} />
      {DOORS.map((door, i) => (
        <div key={door.slug} className="absolute" style={{ left: doors[i].left, top: doors[i].top, width: doors[i].width, height: Math.min(doors[i].height, view.height) }}>
          <span className="door-light absolute" style={{ left: "-35%", top: "-24%", width: "170%", height: "75%" }} />
          <div className="relative">
            <DoorView door={door} open={openDoor === i} hovered={false} onEnter={() => {}} />
          </div>
        </div>
      ))}
    </div>
  );
}

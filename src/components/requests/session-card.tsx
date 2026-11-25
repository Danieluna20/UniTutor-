import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { InfoTile } from "@/components/ui/card";
import { formatShortDayTime } from "@/lib/format";

type SessionCardProps = {
  requestId: string;
  tutorName: string;
  tutorCompleted: number;
  subject: string;
  scheduledAt: string;
  location: string | null;
};

/** Tarjeta de "Próximas sesiones" (Inicio del estudiante). */
export function SessionCard({ requestId, tutorName, tutorCompleted, subject, scheduledAt, location }: SessionCardProps) {
  return (
    <Link
      href={`/solicitudes/${requestId}`}
      className="block rounded-card border border-line bg-surface p-4 shadow-card transition-colors hover:border-brand-muted"
    >
      <div className="flex items-center gap-3">
        <Avatar name={tutorName} />
        <div className="min-w-0">
          <p className="text-2xs text-muted">
            Tutor · {tutorCompleted === 1 ? "1 tutoría completada" : `${tutorCompleted} tutorías completadas`}
          </p>
          <h3 className="truncate text-sm font-bold text-ink">{tutorName}</h3>
          <p className="truncate text-2xs text-brand">{subject}</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <InfoTile label="Fecha y hora" value={formatShortDayTime(scheduledAt)} />
        <InfoTile label="Lugar" value={location ?? <span className="font-normal text-muted italic">Por acordar</span>} />
      </div>
    </Link>
  );
}

import type { ReactNode } from "react";
import type { SectorSlug } from "../../../config/house";
import { MOLECULES_COPY } from "../../../copy/molecules";
import { Button } from "../Button";
import { cn } from "../cn";
import { IconAlerta, IconCalendarPlus } from "../icons";
import { SectorLabel } from "../SectorLabel";

export interface PatientRowDetailsProps {
  maskedPhone: string;
  birthDate: string;
  sector: SectorSlug | null;
  theme: string | null;
  warning?: string | null;
  onSchedule?: () => void;
  /** Coluna "Ações do agendamento" (`Icon Button / Mais opções` + menu). */
  actions?: ReactNode;
}

function Field({
  label,
  children,
  gap = "gap-1",
}: {
  label: string;
  children: ReactNode;
  gap?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col", gap)}>
      <dt className="text-sm text-secondary">{label}</dt>
      <dd className="min-w-0 text-lg font-semibold text-primary">{children}</dd>
    </div>
  );
}

/**
 * Figma `Patient List Row` Expanded (4011:33303) › "Dados e ação": pl 64, gap 20; grade 2 colunas (gap 20/16, pt 16, borda superior border/selection);
 * campos rótulo sans/sm secondary + valor sans/lg/Semibold; aviso warning (pad 10/12, gap 8, radius md, warning-subtle + border/status/warning, sans/base/Medium).
 * Ícone do aviso: Figma usa frame local `Icon / warning-circle` (preenchido, fora da biblioteca) → `Icon / Alerta`.
 */
export function PatientRowDetails({
  maskedPhone,
  birthDate,
  sector,
  theme,
  warning,
  onSchedule,
  actions,
}: PatientRowDetailsProps) {
  const copy = MOLECULES_COPY.patientRow;
  return (
    <div className="flex gap-5 pl-16">
      {/* `dl` com `display: contents`: botão e aviso ficam na mesma grade sem violar a estrutura dt/dd (axe definition-list). */}
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-5 border-t border-selection pt-4">
        <dl className="contents">
          <Field label={copy.whatsappLabel}>{maskedPhone}</Field>
          {sector ? (
            <Field label={copy.sectorLabel}>
              <SectorLabel sector={sector} />
            </Field>
          ) : (
            <Field label={copy.bookingLabel} gap="gap-0.5">
              {copy.noActiveBooking}
            </Field>
          )}
          <Field label={copy.birthLabel}>{birthDate}</Field>
          {sector && theme && <Field label={copy.themeLabel}>{theme}</Field>}
        </dl>
        {!sector && onSchedule && (
          <div className="flex items-start">
            <Button icon={IconCalendarPlus} onClick={onSchedule}>
              {copy.schedule}
            </Button>
          </div>
        )}
        {warning && (
          <p className="col-span-2 flex items-center gap-2 rounded-md border border-warning bg-status-warning-subtle px-3 py-2.5 text-base font-medium text-warning">
            <IconAlerta className="size-5" />
            {warning}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-col justify-end">{actions}</div>}
    </div>
  );
}

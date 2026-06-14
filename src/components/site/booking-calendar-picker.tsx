"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  buildStartsAtIso,
  getCalendarDays,
  getTimeSlotsForDate,
  isDateSelectable,
  MONTH_NAMES,
  type PublicAvailabilitySlot,
  WEEKDAY_HEADERS,
} from "@/lib/booking/public-slots";

type BookingCalendarPickerProps = {
  siteSlug: string;
  name?: string;
  required?: boolean;
  variant?: "default" | "luxury";
  onChange?: (value: string) => void;
};

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function BookingCalendarPicker({
  siteSlug,
  name = "starts_at",
  required = true,
  variant = "default",
  onChange,
}: BookingCalendarPickerProps) {
  const luxury = variant === "luxury";
  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [availability, setAvailability] = useState<PublicAvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/site/book/availability?siteSlug=${encodeURIComponent(siteSlug)}`
        );
        const data = (await res.json()) as { slots?: PublicAvailabilitySlot[] };
        if (!cancelled && data.slots) setAvailability(data.slots);
      } catch {
        /* fallback: default slots */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [siteSlug]);

  const days = useMemo(
    () => getCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const timeSlots = selectedDate
    ? getTimeSlotsForDate(selectedDate, availability)
    : [];

  const startsAtValue =
    selectedDate && selectedTime
      ? buildStartsAtIso(selectedDate, selectedTime)
      : "";

  useEffect(() => {
    onChange?.(startsAtValue);
  }, [startsAtValue, onChange]);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const canGoPrev =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  return (
    <div className="space-y-4">
      <Label
        className={cn(
          luxury &&
            "!text-[10px] !font-medium !uppercase !tracking-[0.14em] !text-white/55"
        )}
      >
        Data e ora *
      </Label>

      <div
        className={cn(
          "overflow-hidden rounded-xl border",
          luxury
            ? "border-[#c9a86a]/20 bg-black/50"
            : "border-border/60 bg-secondary/20"
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between px-4 py-3",
            luxury ? "border-b border-[#c9a86a]/15" : "border-b border-border/50"
          )}
        >
          <button
            type="button"
            onClick={prevMonth}
            disabled={!canGoPrev}
            className={cn(
              "rounded-lg p-1.5 transition disabled:opacity-30",
              luxury
                ? "text-[#c9a86a] hover:bg-[#c9a86a]/10"
                : "text-muted-foreground hover:bg-secondary"
            )}
            aria-label="Mese precedente"
          >
            <ChevronLeft className="size-4" />
          </button>
          <p
            className={cn(
              "text-sm font-medium capitalize",
              luxury ? "font-['Playfair_Display',serif] text-white" : "text-foreground"
            )}
          >
            {MONTH_NAMES[viewMonth]} {viewYear}
          </p>
          <button
            type="button"
            onClick={nextMonth}
            className={cn(
              "rounded-lg p-1.5 transition",
              luxury
                ? "text-[#c9a86a] hover:bg-[#c9a86a]/10"
                : "text-muted-foreground hover:bg-secondary"
            )}
            aria-label="Mese successivo"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 px-3 pt-3">
          {WEEKDAY_HEADERS.map((d) => (
            <div
              key={d}
              className={cn(
                "pb-2 text-center text-[10px] font-medium uppercase tracking-wider",
                luxury ? "text-white/35" : "text-muted-foreground"
              )}
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 px-3 pb-4">
          {days.map((date, i) => {
            if (!date) return <div key={`empty-${i}`} className="aspect-square" />;

            const selectable = isDateSelectable(date, availability);
            const selected = selectedDate && sameDay(date, selectedDate);
            const isToday = sameDay(date, today);

            return (
              <button
                key={date.toISOString()}
                type="button"
                disabled={!selectable || loading}
                onClick={() => {
                  setSelectedDate(date);
                  setSelectedTime(null);
                }}
                className={cn(
                  "aspect-square rounded-lg text-xs font-medium transition",
                  !selectable && "cursor-not-allowed opacity-25",
                  selectable &&
                    !selected &&
                    (luxury
                      ? "text-white/75 hover:bg-[#c9a86a]/15"
                      : "text-foreground hover:bg-primary/10"),
                  selected &&
                    (luxury
                      ? "bg-[#c9a86a] text-[#030303] shadow-[0_0_20px_rgba(201,168,106,0.35)]"
                      : "bg-primary text-primary-foreground"),
                  isToday &&
                    !selected &&
                    (luxury
                      ? "ring-1 ring-[#c9a86a]/50"
                      : "ring-1 ring-primary/40")
                )}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="space-y-3">
          <div
            className={cn(
              "flex items-center gap-2 text-xs font-medium uppercase tracking-wider",
              luxury ? "text-[#c9a86a]" : "text-muted-foreground"
            )}
          >
            <Clock className="size-3.5" />
            Orario —{" "}
            {selectedDate.toLocaleDateString("it-IT", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </div>

          {timeSlots.length === 0 ? (
            <p className={cn("text-xs", luxury ? "text-white/45" : "text-muted-foreground")}>
              Nessuno slot disponibile per questo giorno.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {timeSlots.map((time) => {
                const active = selectedTime === time;
                return (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    className={cn(
                      "rounded-lg border px-2 py-2.5 text-xs font-medium transition",
                      active
                        ? luxury
                          ? "border-[#c9a86a] bg-[#c9a86a] text-[#030303]"
                          : "border-primary bg-primary text-primary-foreground"
                        : luxury
                          ? "border-[#c9a86a]/25 text-white/80 hover:border-[#c9a86a]/50 hover:bg-[#c9a86a]/10"
                          : "border-border/60 hover:border-primary/40 hover:bg-secondary"
                    )}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <input type="hidden" name={name} value={startsAtValue} required={required} />

      {!selectedDate && (
        <p className={cn("text-xs", luxury ? "text-white/40" : "text-muted-foreground")}>
          Seleziona una data dal calendario, poi scegli l&apos;orario.
        </p>
      )}

      {selectedDate && selectedTime && (
        <p className={cn("text-xs", luxury ? "text-[#c9a86a]/90" : "text-emerald-600")}>
          Selezionato:{" "}
          {selectedDate.toLocaleDateString("it-IT", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}{" "}
          alle {selectedTime}
        </p>
      )}
    </div>
  );
}


"use client";

import { useState } from "react";
import {
  MUSCLES,
  type MuscleId,
} from "../lib/exercise-database";
import {
  saveCustomExercise,
  type CustomExercise,
} from "../lib/exercise-lookup";

type Props = {
  initialName: string;
  onSaved?: (exercise: CustomExercise) => void;
  onCancel?: () => void;
};

export default function ExerciseMuscleEditor({
  initialName,
  onSaved,
  onCancel,
}: Props) {
  const [name, setName] = useState(initialName);
  const [primary, setPrimary] = useState<MuscleId[]>([]);
  const [secondary, setSecondary] = useState<MuscleId[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const groups = Array.from(
    new Set(MUSCLES.map((muscle) => muscle.group))
  );

  function togglePrimary(id: MuscleId) {
    setPrimary((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );

    setSecondary((current) =>
      current.filter((item) => item !== id)
    );
  }

  function toggleSecondary(id: MuscleId) {
    setSecondary((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );

    setPrimary((current) =>
      current.filter((item) => item !== id)
    );
  }

  function handleSave() {
    setError("");

    if (!name.trim()) {
      setError("Bitte gib einen Übungsnamen ein.");
      return;
    }

    if (primary.length === 0) {
      setError("Bitte wähle mindestens einen Hauptmuskel aus.");
      return;
    }

    setSaving(true);

    try {
      const exercise = saveCustomExercise({
        name: name.trim(),
        primaryMuscles: primary,
        secondaryMuscles: secondary,
      });

      onSaved?.(exercise);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Die Übung konnte nicht gespeichert werden."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full rounded-2xl border border-white/10 bg-[#111923] p-4 sm:p-5 space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#38D9D0]">
          Übungsdatenbank
        </p>

        <h2 className="mt-1 text-xl font-bold text-[#EDF5F7]">
          Neue Übung zuordnen
        </h2>

        <p className="mt-2 text-sm text-[#8B9AA7]">
          Wähle aus, welche Muskeln bei dieser Übung hauptsächlich
          arbeiten und welche unterstützend beteiligt sind.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-[#EDF5F7]">
          Übungsname
        </label>

        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="z. B. Einarmiges Kabelrudern"
          className="w-full rounded-xl border border-white/10 bg-[#090D12] px-4 py-3 text-sm text-white outline-none focus:border-[#38D9D0]"
        />
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-[#38D9D0]">
            Hauptmuskeln
          </h3>
          <p className="mt-1 text-xs text-[#8B9AA7]">
            Muskeln, die den wesentlichen Anteil der Bewegung leisten.
          </p>
        </div>

        {groups.map((group) => {
          const muscles = MUSCLES.filter(
            (muscle) => muscle.group === group
          );

          return (
            <div key={group}>
              <h4 className="mb-2 text-sm font-medium text-[#EDF5F7]">
                {group}
              </h4>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {muscles.map((muscle) => {
                  const selected = primary.includes(muscle.id);

                  return (
                    <label
                      key={muscle.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                        selected
                          ? "border-[#38D9D0] bg-[#38D9D0]/10 text-[#38D9D0]"
                          : "border-white/10 bg-[#090D12] text-[#EDF5F7]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => togglePrimary(muscle.id)}
                        className="accent-[#38D9D0]"
                      />

                      {muscle.name}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-white/10 pt-5 space-y-4">
        <div>
          <h3 className="font-semibold text-[#38D9D0]">
            Nebenmuskeln
          </h3>
          <p className="mt-1 text-xs text-[#8B9AA7]">
            Muskeln, die die Bewegung unterstützen oder stabilisieren.
          </p>
        </div>

        {groups.map((group) => {
          const muscles = MUSCLES.filter(
            (muscle) => muscle.group === group
          );

          return (
            <div key={group}>
              <h4 className="mb-2 text-sm font-medium text-[#EDF5F7]">
                {group}
              </h4>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {muscles.map((muscle) => {
                  const selected = secondary.includes(muscle.id);
                  const isPrimary = primary.includes(muscle.id);

                  return (
                    <label
                      key={muscle.id}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${
                        isPrimary
                          ? "cursor-not-allowed border-white/5 opacity-40 text-[#8B9AA7]"
                          : selected
                            ? "cursor-pointer border-[#38D9D0] bg-[#38D9D0]/10 text-[#38D9D0]"
                            : "cursor-pointer border-white/10 bg-[#090D12] text-[#EDF5F7]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        disabled={isPrimary}
                        onChange={() => toggleSecondary(muscle.id)}
                        className="accent-[#38D9D0]"
                      />

                      {muscle.name}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex-1 rounded-xl bg-[#38D9D0] px-4 py-3 font-semibold text-[#090D12] transition hover:brightness-110 disabled:opacity-50"
        >
          {saving ? "Speichert..." : "Übung speichern"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/10 px-4 py-3 text-sm text-[#EDF5F7] hover:bg-white/5"
          >
            Abbrechen
          </button>
        )}
      </div>
    </div>
  );
}

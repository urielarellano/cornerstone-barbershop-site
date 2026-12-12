"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { photoUrl } from "@/lib/env";
import { browserClient } from "@/lib/supabase/browser";

const MAX_SIDE = 1800;

/** Shrinks the photo in the browser. Re-encoding also strips the phone's GPS data. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise<Blob>((done, fail) =>
    canvas.toBlob((b) => (b ? done(b) : fail(new Error())), "image/jpeg", 0.85),
  );
}

export function PhotoInput(props: {
  name: string;
  label: string;
  help?: string;
  value: string;
  required?: boolean;
  onBusy?: (busy: boolean) => void;
}) {
  const id = useId();
  const [path, setPath] = useState(props.value);
  const [status, setStatus] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setStatus("Uploading…");
    props.onBusy?.(true);
    try {
      const blob = await shrink(file).catch(() => {
        throw new Error("That file couldn't be read. Try a JPG or PNG photo.");
      });
      const name = `${crypto.randomUUID()}.jpg`;
      const { error } = await browserClient()
        .storage.from("photos")
        .upload(name, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (error) throw error;
      setPath(name);
      setStatus("Uploaded. Press save to keep it.");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "The upload failed. Try again.");
    } finally {
      props.onBusy?.(false);
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{props.label}</label>
      <input type="hidden" name={props.name} value={path} />
      <div className="flex items-center gap-4">
        {path && (
          <Image src={photoUrl(path)} alt="" width={96} height={96} className="size-24 shrink-0 object-cover" />
        )}
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => upload(e.target.files?.[0])}
          className="min-w-0 flex-1 file:mr-3 file:min-h-12 file:cursor-pointer file:rounded-[3px] file:border-0 file:bg-stone-dark file:px-4 file:font-semibold"
        />
      </div>
      <p role="status" className="mt-1.5 text-sm empty:hidden">{status}</p>
      {props.help && <p className="mt-1.5 text-sm text-ink-soft">{props.help}</p>}
      {path && !props.required && (
        <button type="button" className="mt-1 cursor-pointer py-2 text-sm underline" onClick={() => setPath("")}>
          Remove photo
        </button>
      )}
    </div>
  );
}

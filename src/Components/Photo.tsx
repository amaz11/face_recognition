import { useState } from "react";
import { photoUrl } from "../utils/attendance";

const Photo = ({ label, path }: { label: string; path?: string | null }) => {
  const [broken, setBroken] = useState(false);
  return (
    <figure className="flex-1 min-w-[180px]">
      <figcaption className="mb-2 text-sm font-semibold text-slate-600">{label}</figcaption>
      {path && !broken ? (
        <a href={photoUrl(path)} target="_blank" rel="noreferrer" title="Open full size">
          <img
            src={photoUrl(path)}
            alt={label}
            onError={() => setBroken(true)}
            className="object-contain w-full rounded-2xl h-72 bg-slate-100"
          />
        </a>
      ) : (
        <div className="flex items-center justify-center text-sm rounded-2xl h-72 bg-slate-100 text-slate-500">
          {path ? "Photo could not be loaded" : "No photo"}
        </div>
      )}
    </figure>
  );
};

export default Photo;

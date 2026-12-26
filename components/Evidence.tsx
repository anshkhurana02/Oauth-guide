import type { Claim, LaunchPath } from "@/lib/types";
import { isForum } from "@/lib/evidence";
import { monthsOld } from "@/lib/freshness";
import { PATH_LABEL } from "@/lib/types";

// Quiet when a fact is backed by a source, loud when it isn't.
export function Evidence({ claim }: { claim: Claim }) {
  return (
    <span className="text-sm text-soft">
      {claim.status === "tested" && <b className="mr-2 rounded bg-gosoft px-1.5 py-0.5 text-go">Tested</b>}
      {claim.status === "unverified" && <b className="mr-2 rounded bg-waitsoft px-1.5 py-0.5 text-wait">Unverified</b>}
      {claim.status === "estimate" && "Our estimate"}
      {claim.source && (
        <a href={claim.source.url} title={claim.quote ? `“${claim.quote}”` : claim.source.title} target="_blank" rel="noopener noreferrer nofollow" className="text-link underline underline-offset-2">
          Source<span className="sr-only">: {claim.source.title}</span>
        </a>
      )}
      {claim.source && (isForum(claim.source.url) || !claim.source.official) && <span className="text-wait"> ({isForum(claim.source.url) ? "forum post" : "third-party site"})</span>}
      {claim.source?.updated && monthsOld(claim.source.updated) > 18 && <span className="text-wait"> (old page, from {claim.source.updated.slice(0, 4)})</span>}
      {claim.note && ` ${claim.note}`}
    </span>
  );
}

const PATH_LOOK: Record<LaunchPath, string> = {
  self_serve: "bg-gosoft text-go",
  launch_small: "bg-waitsoft text-wait",
  review_to_launch: "bg-waitsoft text-wait",
  approval_first: "bg-stopsoft text-stop",
  no_public_oauth: "bg-stopsoft text-stop",
  unclear: "bg-waitsoft text-wait",
};
export const PathBadge = ({ path }: { path: LaunchPath }) => (
  <span className={`inline-block rounded px-2 py-1 text-sm font-semibold ${PATH_LOOK[path]}`}>{PATH_LABEL[path]}</span>
);

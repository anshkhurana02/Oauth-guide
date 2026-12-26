import { COMPOSIO_LIST, type Composio } from "@/lib/composio";

export function ComposioPanel({ app, composio }: { app: string; composio: Composio }) {
  const view = {
    managed: {
      box: "border-go bg-gosoft",
      title: `Composio supports ${app}. You may be able to skip this setup.`,
      text: "Your users can connect through Composio's ready-made OAuth app. Register your own only if you want your name on the consent screen, different permissions or your own rate limit.",
      button: `Get started with ${app} on Composio`,
    },
    own_app: {
      box: "border-link bg-card",
      title: `Composio supports ${app}, but you need your own OAuth app.`,
      text: "Follow the steps below, then add your client ID and secret to Composio.",
      button: `See ${app} on Composio`,
    },
    not_listed: {
      box: "border-line bg-card",
      title: `${app} isn't on Composio's OAuth list.`,
      text: "Follow the steps below to register your own app. Composio's list covers OAuth only, so it may still support this app another way.",
      button: "Browse Composio's apps",
    },
    unknown: {
      box: "border-line bg-card",
      title: "Composio support couldn't be checked just now.",
      text: "Look the app up in Composio's directory before you start. You may not need your own OAuth app.",
      button: "Open Composio's directory",
    },
  }[composio.status];
  const link = "link" in composio ? composio.link : composio.status === "not_listed" ? "https://docs.composio.dev/toolkits" : COMPOSIO_LIST;

  return (
    <section className={`mt-7 rounded-xl border p-5 ${view.box}`}>
      <h2 className="text-lg font-bold">{view.title}</h2>
      <p className="mt-1.5">{view.text}</p>
      <a href={link} target="_blank" rel="noopener noreferrer" className={`mt-4 inline-block rounded-lg px-4 py-2 font-semibold ${composio.status === "managed" ? "bg-go text-paper hover:bg-ink" : "border border-soft hover:border-ink"}`}>
        {view.button}<span aria-hidden> ↗</span>
      </a>
    </section>
  );
}

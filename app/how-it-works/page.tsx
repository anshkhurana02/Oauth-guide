import type { Metadata } from "next";

export const metadata: Metadata = { title: "How guides are checked" };

const link = "text-link underline underline-offset-2";

export default function HowItWorks() {
  return (
    <article className="max-w-3xl space-y-12 text-lg">
      <header>
        <h1 className="text-4xl font-bold sm:text-5xl">How guides are checked</h1>
        <p className="mt-4">A wrong waiting time can wreck a launch plan. So facts link to their source, and anything we couldn&apos;t confirm is marked.</p>
      </header>

      <section>
        <h2 className="mb-4 text-2xl font-bold">What the labels mean</h2>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[9rem_1fr]">
          {[
            ["Tested", "We did this step for real, with a person and an AI working together."],
            ["Source link", "The page we link to says so."],
            ["Our estimate", "Our own judgement, usually about your hands-on time."],
            ["Unverified", "We couldn't match it to a source. Check before relying on it."],
          ].map(([term, meaning]) => (
            <div key={term} className="contents"><dt className="font-semibold">{term}</dt><dd>{meaning}</dd></div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">What the agent does</h2>
        <ol className="list-decimal space-y-3 pl-6">
          <li><strong>Identifies the app</strong> and the websites its provider runs. If it can&apos;t, it stops.</li>
          <li><strong>Reads the docs</strong>, putting the provider&apos;s own, most current pages first. If its pages disagree, the guide says so.</li>
          <li><strong>Writes a draft</strong> in which each fact comes with an exact quote, then reads the docs again for anything it left out.</li>
          <li><strong>Checks the quotes.</strong> Ordinary code, not AI, confirms that each quote is really on the page. A second AI pass then checks that the quote supports the fact, and that the page is about the right kind of app.</li>
          <li><strong>Labels the result.</strong> Facts without support are marked unverified, and wrong or off-topic ones are removed. We only say no approval is needed when a source says so in words.</li>
        </ol>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">What checking the guides taught us</h2>
        <ul className="space-y-5">
          <li><strong>We set up a real Notion app in 13 minutes.</strong> An AI opened the page and filled in the form. A person signed in, accepted the terms and handled the secret. The app then connected to a workspace and made a real API call. We also learned that the wrong sign-in method is selected by default, which Notion&apos;s guide doesn&apos;t warn about.</li>
          <li><strong>We checked 30 facts across six live guides, fixed the causes, and checked again.</strong> Correct facts went from 17 to 21, and wrong ones from 5 to 0. Nine are still only partly right, because details can drop out when a guide is rewritten. A person marked the first round and an AI marked the second, on the same six apps, so new apps may do worse.</li>
          <li><strong>We then tried two new apps.</strong> Dropbox was right, including its 50 and 500 user limits. Asana&apos;s guide missed that a review is needed before other workspaces can use the app. One of our own rules was too cautious, so we corrected it.</li>
          <li><strong>Slack&apos;s own pages disagree.</strong> The <a className={link} href="https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps">rate limit announcement</a> says older installs aren&apos;t affected. The <a className={link} href="https://api.slack.com/changelog/deprecations">deprecations page</a> gives a March 2026 date for them. We show both.</li>
          <li><strong>Gmail timing depends on who you ask.</strong> <a className={link} href="https://support.google.com/cloud/answer/13463817?hl=en">Google</a> says about 6 weeks. <a className={link} href="https://nango.dev/docs/api-integrations/google-shared/google-security-review.md">Nango</a> says 5 to 20 days with good preparation. We lead with Google&apos;s figure.</li>
          <li><strong>LinkedIn doesn&apos;t say how long its reviews take.</strong> The guide says so instead of guessing.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Limits to know about</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>The agent reads public pages. It can&apos;t see screens that need a login, and it doesn&apos;t register apps for you.</li>
          <li>A quote can be real but out of date. We prefer newer pages, but many don&apos;t show a date. Check the source before you commit to a launch date.</li>
          <li>The agent decides which sites belong to the provider, and it can get that wrong.</li>
        </ul>
      </section>
    </article>
  );
}

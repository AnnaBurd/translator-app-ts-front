import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function Terms() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Terms and Conditions | GeoTranslate";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <article className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-10">
        <header className="mb-6 space-y-3">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            Terms and Conditions
          </h1>
          <p className="text-base text-muted">
            These terms apply when you create a GeoTranslate account or use the
            service to edit, translate, or export documents.
          </p>
        </header>

        <div className="space-y-6 text-base text-muted [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink [&_p+p]:mt-2">
          <section>
            <h2>Your account and usage limits</h2>
            <p>
              Use an email address you can access and keep your sign-in
              credentials secure. Translation access may require account
              approval and is subject to token limits. The service may pause
              translation requests when a limit is reached or restrict accounts
              that misuse the service.
            </p>
          </section>

          <section>
            <h2>Documents you submit</h2>
            <p>
              Submit only material you have permission to upload and translate.
              You keep whatever rights you hold in that material and allow
              GeoTranslate to store and process it to provide the service.
              When you request a translation, GeoTranslate may send text from
              your document and relevant context to the AI provider handling
              the request. Only submit confidential or personal information if
              you have permission for that processing.
            </p>
          </section>

          <section>
            <h2>Review AI-generated translations</h2>
            <p>
              AI translations can omit details or change the meaning of the
              source. Check the translation against the original before
              sharing or relying on it. For legal, medical, safety-critical, or
              official use, have a qualified human translator review the text.
            </p>
          </section>

          <section>
            <h2>Acceptable use</h2>
            <p>
              Use GeoTranslate lawfully and respect other people’s rights.
              Do not access another person’s account or documents without
              permission, bypass usage limits, or disrupt the service.
            </p>
          </section>

          <section>
            <h2>Removing documents and closing your account</h2>
            <p>
              You can remove documents from your dashboard and request account
              deletion from your profile. Export any translations you want to
              keep before removing a document or closing your account.
            </p>
            <p>
              The AI provider’s own policies govern any copies it retains
              after you remove content from your account.
            </p>
          </section>
        </div>

        <footer className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-5 text-sm font-medium">
          <Link className="text-primary underline" to="/signup">
            Back to sign up
          </Link>
          <Link className="text-primary underline" to="/signin">
            Sign in
          </Link>
        </footer>
      </article>
    </main>
  );
}

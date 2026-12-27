import { ArrowUpRight, Download, FileCode2, ShieldCheck } from "lucide-react";
import { CopyButton } from "./CopyButton";
import {
  CHECKSUMS_URL,
  INSTALLER,
  LATEST_RELEASE_URL,
  RELEASE_NOTES_URL,
  STANDALONE,
  VERIFY_COMMAND,
} from "../_lib/release";
import type { Locale, RpdfCopy } from "../_lib/content";

const STEP_TOKEN = /(rPDF-Setup-0\.0\.2\.exe|%LOCALAPPDATA%\\Programs\\rPDF|rpdf\.exe)/g;

function StepText({ step }: { step: string }) {
  return (
    <>
      {step.split(STEP_TOKEN).map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} dir="ltr" className="rp-inline-code break-all">
            {part}
          </code>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export function DownloadSection({ copy, locale }: { copy: RpdfCopy; locale: Locale }) {
  const { download, meta } = copy;
  const textDir = locale === "fa" ? "rtl" : "ltr";

  return (
    <section
      id="download"
      aria-labelledby="download-title"
      className="rp-section bg-background"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="rp-download-panel">
          <div className="relative z-10">
            <div className="rp-section-head">
              <p className="rp-eyebrow">
                <span className="rp-eyebrow-dot" aria-hidden="true" />
                {download.eyebrow}
              </p>
              <h2 id="download-title" className="rp-section-title">
                {download.titleTop}{" "}
                <span className="rp-title-accent">{download.titleAccent}</span>
              </h2>
              <p className="rp-version-pill mt-5" dir={textDir}>
                {download.version}
              </p>
              <p className="rp-section-lead mt-4">{download.body}</p>
            </div>

            <div className="rp-download-actions">
              <a
                href={INSTALLER.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rp-download-primary"
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-[16px] leading-tight font-semibold">
                    <Download className="size-[18px]" aria-hidden="true" />
                    {download.installerLabel}
                  </span>
                  <span
                    className="mt-1.5 block font-mono text-[11.5px] leading-relaxed opacity-75"
                    dir={textDir}
                  >
                    {download.installerMeta}
                  </span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
                <span className="sr-only">{meta.newTab}</span>
              </a>

              <a
                href={STANDALONE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rp-download-secondary"
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-[15.5px] leading-tight font-medium">
                    <FileCode2 className="size-[18px] text-brand" aria-hidden="true" />
                    {download.standaloneLabel}
                  </span>
                  <span
                    className="mt-1.5 block font-mono text-[11.5px] leading-relaxed text-muted-foreground"
                    dir={textDir}
                  >
                    {download.standaloneMeta}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
                  aria-hidden="true"
                />
                <span className="sr-only">{meta.newTab}</span>
              </a>
            </div>

            <p className="rp-download-meta-row">
              <a href={CHECKSUMS_URL} target="_blank" rel="noopener noreferrer" className="rp-text-link">
                {download.checksums}
                <span className="sr-only">{meta.newTab}</span>
              </a>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <a
                href={RELEASE_NOTES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rp-text-link"
              >
                {download.releaseNotes}
                <span className="sr-only">{meta.newTab}</span>
              </a>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <a
                href={LATEST_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rp-download-meta-muted"
              >
                {download.latest}
                <span className="sr-only">{meta.newTab}</span>
              </a>
            </p>

            <p className="rp-download-notes">{download.notes}</p>

            <div className="rp-download-details">
              <article className="rp-info-card">
                <header className="rp-info-head">
                  <span className="rp-info-icon">
                    <Download className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="rp-info-title">{download.installTitle}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">{download.installIntro}</p>
                  </div>
                </header>
                <ol className="rp-install-steps">
                  {download.installSteps.map((step) => (
                    <li key={step}>
                      <StepText step={step} />
                    </li>
                  ))}
                </ol>
              </article>

              <article className="rp-info-card">
                <header className="rp-info-head">
                  <span className="rp-info-icon rp-info-icon-jade">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="rp-info-title">{download.verifyTitle}</h3>
                      <a
                        href={CHECKSUMS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rp-text-link font-mono text-xs"
                      >
                        {download.verifyFileLink}
                        <span className="sr-only">{meta.newTab}</span>
                      </a>
                    </div>
                    <p className="mt-1.5 text-sm text-muted-foreground">{download.verifyBody}</p>
                  </div>
                </header>

                <dl className="rp-checksum-list">
                  <div>
                    <dt className="rp-checksum-label" dir="ltr">
                      {download.installerChecksumLabel}
                    </dt>
                    <dd className="rp-checksum-row">
                      <code className="rp-checksum-code" dir="ltr">
                        {INSTALLER.sha256}
                      </code>
                      <CopyButton
                        value={INSTALLER.sha256}
                        label={download.installerCopyLabel}
                        copyLabel={download.copy}
                        copiedLabel={download.copied}
                        failedLabel={download.copyFailed}
                        copyTooltip={download.copyToClipboard}
                        copiedTooltip={download.copiedToClipboard}
                      />
                    </dd>
                  </div>
                  <div>
                    <dt className="rp-checksum-label" dir="ltr">
                      {download.standaloneChecksumLabel}
                    </dt>
                    <dd className="rp-checksum-row">
                      <code className="rp-checksum-code" dir="ltr">
                        {STANDALONE.sha256}
                      </code>
                      <CopyButton
                        value={STANDALONE.sha256}
                        label={download.standaloneCopyLabel}
                        copyLabel={download.copy}
                        copiedLabel={download.copied}
                        failedLabel={download.copyFailed}
                        copyTooltip={download.copyToClipboard}
                        copiedTooltip={download.copiedToClipboard}
                      />
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <div className="rp-command-head">
                    <p className="rp-command-label" dir={textDir}>
                      {download.commandLabel}
                    </p>
                    <CopyButton
                      value={VERIFY_COMMAND}
                      label={download.commandCopyLabel}
                      copyLabel={download.copy}
                      copiedLabel={download.copied}
                      failedLabel={download.copyFailed}
                      copyTooltip={download.copyToClipboard}
                      copiedTooltip={download.copiedToClipboard}
                    />
                  </div>
                  <pre className="rp-code-block">
                    <code>{VERIFY_COMMAND}</code>
                  </pre>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

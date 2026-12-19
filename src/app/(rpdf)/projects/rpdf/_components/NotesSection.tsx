import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { SectionHeader } from "./SectionHeader";
import type { RpdfCopy } from "../_lib/content";

export function NotesSection({ copy }: { copy: RpdfCopy }) {
  const { notes } = copy;

  return (
    <section id="notes" aria-labelledby="notes-title" className="rp-section bg-background-deep">
      <div className="mx-auto max-w-[860px] px-5 sm:px-8">
        <SectionHeader
          id="notes-title"
          eyebrow={notes.eyebrow}
          titleTop={notes.titleTop}
          titleAccent={notes.titleAccent}
          body={notes.body}
        />

        <Accordion multiple className="rp-notes-card mt-12">
          {notes.items.map((item, index) => (
            <AccordionItem key={item.title} value={`note-${index}`}>
              <AccordionTrigger className="rp-note-trigger">{item.title}</AccordionTrigger>
              <AccordionContent className="rp-note-content">
                {item.body}
                {item.code ? (
                  <>
                    {" "}
                    <code dir="ltr" className="rp-inline-code align-baseline">
                      {item.code}
                    </code>
                    .
                  </>
                ) : null}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

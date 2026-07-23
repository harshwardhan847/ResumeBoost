import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    question: "Do I need to make an account to try it?",
    answer:
      "No. You can upload a resume and get a full analysis without signing in. An account is only required when you decide to purchase an optimized resume, cover letter, or LinkedIn content.",
  },
  {
    question: "How many free analyses do I get?",
    answer:
      "One free resume analysis per day. Each one scores your resume — interview score, ATS compatibility, keyword match, formatting, grammar, readability — and shows the top issues holding it back, with the full fix list included when you optimize.",
  },
  {
    question: "Will the optimized resume make things up?",
    answer:
      "No. Optimization only rewords, reorders, and emphasizes information already in your resume. It never invents experience, employers, skills, dates, or achievements.",
  },
  {
    question: "Is ResumeBoost only for tech/software resumes?",
    answer:
      "No — the scoring and optimization pipeline is built to work for any profession: students, freshers, experienced professionals, career switchers, and freelancers moving to full-time roles.",
  },
  {
    question: "What's the difference between a resume and a CV here?",
    answer:
      "A generated resume is strictly capped at one page — content is automatically resized and trimmed by priority to fit. A CV uses the same pipeline but is allowed to run longer, for academic or multi-page use cases.",
  },
  {
    question: "What file formats are supported?",
    answer:
      "You can upload PDF or DOCX resumes, and download your optimized resume and cover letter as both PDF and DOCX.",
  },
  {
    question: "Is this a subscription?",
    answer:
      "No. Every paid plan is a one-time payment for one set of generated files. There's nothing to cancel.",
  },
  {
    question: "What happens to my uploaded resume?",
    answer:
      "Your uploads and generated files are stored securely and tied to your account (or your anonymous session, before you sign in) so you can always re-download what you've purchased.",
  },
];

function FaqAccordion() {
  return (
    <Accordion className="w-full">
      {FAQS.map((faq, index) => (
        <AccordionItem key={faq.question} value={`item-${index}`}>
          <AccordionTrigger className="text-left text-base font-semibold">
            {faq.question}
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            {faq.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export { FaqAccordion };

import { T } from "@/components/T";
import { SectionHead } from "@/components/sections/SectionHead";

const questions = [
  {
    question: {
      tl: "Sino ang kasapi ng Katipunan ng Kabataan?",
      en: "Who belongs to the Katipunan ng Kabataan?",
    },
    answer: {
      tl: "Mga mamamayang Pilipino na 15 hanggang 30 taong gulang, naninirahan sa barangay nang hindi bababa sa anim na buwan, at rehistrado.",
      en: "Filipino citizens aged 15 to 30 who have lived in the barangay for at least six months and are registered.",
    },
  },
  {
    question: {
      tl: "Sino ang maaaring maging opisyal ng SK?",
      en: "Who can be an SK official?",
    },
    answer: {
      tl: "Ang mga opisyal ay 18 hanggang 24 taong gulang. May iba pang kuwalipikasyon, kaya kumpirmahin sa COMELEC bago tumakbo.",
      en: "Officials are aged 18 to 24. There are other qualifications, so confirm with COMELEC before running.",
    },
  },
  {
    question: {
      tl: "Paano ako makasasali sa mga programa?",
      en: "How do I join the programs?",
    },
    answer: {
      tl: "Abangan ang mga anunsyo at magtanong sa opisina ng SK Barangay Bacungan.",
      en: "Watch the announcements and ask at the SK Barangay Bacungan office.",
    },
  },
  {
    question: {
      tl: "Saan makikita ang badyet at mga ulat?",
      en: "Where can I see the budget and reports?",
    },
    answer: {
      tl: "Sa pahinang Transparency, kapag nailathala na ng SK ang mga tala.",
      en: "On the Transparency page, once the SK publishes the records.",
    },
  },
  {
    question: {
      tl: "Bakit gagawa ng account?",
      en: "Why create an account?",
    },
    answer: {
      tl: "Upang masundan ang iyong mga mensahe sa SK at mapamahalaan ang iyong profile. Hindi kailangan ng account para magbasa.",
      en: "To follow your messages to the SK and manage your profile. You do not need one to read the site.",
    },
  },
];

export function HomeFaq() {
  return (
    <section className="home-section" aria-labelledby="faq-title">
      <SectionHead id="faq-title" kicker="FAQ" title="Questions">
        <T
          tl="Mga madalas itanong tungkol sa SK."
          en="Frequently asked questions about the SK."
        />
      </SectionHead>

      <div className="faq" data-reveal-group>
        {questions.map((item) => (
          <details key={item.question.en} name="faq">
            <summary>
              <T {...item.question} />
            </summary>
            <p>
              <T {...item.answer} />
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

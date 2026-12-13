import type { Text } from "@/data/types";

type LegalDocument = {
  title: string;
  intro: Text;
  sections: { label: string; body: Text }[];
};

export const legal = {
  terms: {
    title: "Terms and Conditions",
    intro: {
      tl: "Sumasaklaw ang mga tuntuning ito sa paggamit ng website ng Sangguniang Kabataan ng Barangay Bacungan. Sa paggawa ng account o paggamit ng site, sumasang-ayon ka sa mga ito.",
      en: "These terms cover your use of the website of the Sangguniang Kabataan of Barangay Bacungan. By creating an account or using the site, you agree to them.",
    },
    sections: [
      {
        label: "Accounts",
        body: {
          tl: "Magbigay ng totoong pangalan at email na iyo. Ingatan ang iyong password at ipaalam agad sa SK kung sa tingin mo ay may ibang gumagamit ng account mo. Isang account lamang bawat tao. Kung wala ka pang 18 taong gulang, humingi muna ng pahintulot sa magulang o tagapag-alaga.",
          en: "Give your real name and an email address that is yours. Keep your password private and tell the SK at once if you think someone else is using your account. One account per person. If you are under 18, ask a parent or guardian first.",
        },
      },
      {
        label: "Announcements and records",
        body: {
          tl: "Ang mga anunsyo, artikulo, at talaan ng pananalapi ay inilalathala para sa impormasyon ng komunidad. Maaaring may pagkakamali o pagbabago. Para sa opisyal na sertipikadong kopya, lumapit sa opisina ng SK o ng barangay.",
          en: "Announcements, articles, and financial records are published to inform the community. They may contain errors or change. For certified official copies, ask the SK or barangay office.",
        },
      },
      {
        label: "Community participation",
        body: {
          tl: "Maging magalang sa iyong mga mensahe. Bawal ang pananakot, panliligalig, mapanirang-puri, ilegal na nilalaman, spam, at pagbabahagi ng personal na impormasyon ng iba nang walang pahintulot.",
          en: "Be respectful in your messages. Threats, harassment, defamation, unlawful content, spam, and sharing other people's personal information without consent are not allowed.",
        },
      },
      {
        label: "Your responsibilities",
        body: {
          tl: "Huwag subukang pasukin ang mga bahaging hindi para sa iyo, sirain ang serbisyo, o mag-upload ng mapanganib na file.",
          en: "Do not try to access areas you are not authorised to use, disrupt the service, or submit harmful files.",
        },
      },
      {
        label: "Suspension",
        body: {
          tl: "Maaaring i-deactivate ng SK ang account na lumalabag sa mga tuntuning ito, at i-archive o burahin ang mga hindi angkop na mensahe.",
          en: "The SK may deactivate an account that breaks these terms, and may archive or remove inappropriate messages.",
        },
      },
      {
        label: "Changes",
        body: {
          tl: "Maaaring baguhin ang mga tuntunin. Ang patuloy na paggamit ay nangangahulugan ng pagtanggap sa bagong bersyon. Ipinatutupad ang mga batas ng Pilipinas.",
          en: "These terms may be updated. Continuing to use the site means you accept the new version. Philippine law applies.",
        },
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: {
      tl: "Ipinaliliwanag nito kung anong personal na impormasyon ang kinokolekta ng website ng SK Barangay Bacungan at paano ito ginagamit, alinsunod sa Data Privacy Act of 2012 (Republic Act 10173).",
      en: "This explains what personal information the SK Barangay Bacungan website collects and how it is used, in line with the Data Privacy Act of 2012 (Republic Act 10173).",
    },
    sections: [
      {
        label: "What we collect",
        body: {
          tl: "Sa pagrehistro: pangalan, email, at password (naka-encrypt; hindi ito nakikita ng SK). Opsyonal sa iyong profile: numero ng telepono at tirahan. Sa mga mensahe: ang iyong pangalan, email, at isinulat mo. Gumagamit ang site ng cookie upang manatili kang naka-login, at itinatabi sa browser ang napili mong wika.",
          en: "At registration: your name, email, and password (stored encrypted; the SK cannot see it). Optionally on your profile: phone number and address. From messages: your name, email, and what you write. The site uses a cookie to keep you logged in and saves your language choice in your browser.",
        },
      },
      {
        label: "How we use it",
        body: {
          tl: "Upang patakbuhin ang iyong account, sumagot sa mga mensahe, pamahalaan ang mga programa para sa kabataan, at gumawa ng bilang ng mga rehistrado. Hindi namin ibinebenta ang iyong impormasyon.",
          en: "To run your account, answer your messages, manage youth programs, and count registrations. We do not sell your information.",
        },
      },
      {
        label: "Who can see it",
        body: {
          tl: "Ikaw at ang mga awtorisadong administrador ng SK. Iniimbak ang datos sa Supabase, ang aming tagapagbigay ng database at login. Ang mga talaan ng transparency na inilalathala ay tungkol sa pondo at proyekto, hindi sa iyong account.",
          en: "You and authorised SK administrators. Data is stored with Supabase, our database and login provider. Published transparency records concern funds and projects, not your account.",
        },
      },
      {
        label: "How long we keep it",
        body: {
          tl: "Habang bukas ang iyong account o hangga't kailangan para sa mga tungkulin ng SK at ayon sa batas. Maaari mong hilingin ang pagbura ng account.",
          en: "While your account is open, or as long as SK duties and the law require. You may ask for your account to be deleted.",
        },
      },
      {
        label: "Your rights",
        body: {
          tl: "May karapatan kang malaman, makita, itama, tutulan, at ipabura ang iyong datos, at magreklamo sa National Privacy Commission.",
          en: "You may be informed about, access, correct, object to, and ask for erasure of your data, and you may complain to the National Privacy Commission.",
        },
      },
      {
        label: "Contact",
        body: {
          tl: "Gamitin ang Contact sa menu o lumapit sa opisina ng SK Barangay Bacungan.",
          en: "Use Contact in the menu or visit the SK Barangay Bacungan office.",
        },
      },
    ],
  },
} satisfies Record<string, LegalDocument>;

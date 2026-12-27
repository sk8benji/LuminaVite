// Blog de Click & Love — artículos como datos (sin dependencias nuevas).
// Patrón igual que las landings: contenido en datos, estructura en el componente.
// Los párrafos aceptan enlaces inline [texto](url).
// Fechas: fecha del borrador; actualizar a la fecha real de publicación al lanzar.
// Cada artículo enlaza 2 veces a su landing (intro + CTA final), según la
// estrategia de contenido, más enlaces a plantillas donde encajan.

export type BlogSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
  quotes?: string[];
  figure?: { src: string; alt: string; caption: string };
};

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  image: string;
  category: string;
  datePublished: string;
  dateModified?: string;
  readMinutes: number;
  lang?: "es" | "en";
  landing: { href: string; label: string };
  intro?: string[];
  sections: BlogSection[];
  faqs?: { question: string; answer: string }[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-collect-wedding-photos-from-guests",
    image: "/blog/wedding-photos-guests.jpg",
    category: "Guest Photos",
    title: "How to Collect Wedding Photos from Guests",
    description:
      "Ask guests to scan a QR code or open a link and upload their wedding photos, no app needed. See the live wall, then download the photos in a ZIP.",
    datePublished: "2026-11-02",
    readMinutes: 4,
    landing: {
      href: "/wedding-invitations-los-angeles",
      label: "Wedding Invitations in Los Angeles",
    },
    sections: [
      {
        heading: "Your guests take the best photos",
        paragraphs: [
          "Your photographer captures the ceremony and the portraits, but your guests capture everything else: the dance floor, the toasts, the moments you never saw. The problem is that those photos end up scattered across chats, stories and phones you never get back. The fix is simple: give every guest one place to upload before the party ends. That place starts with your [wedding invitation](https://clickandlove.app/wedding-invitations-los-angeles), because the invitation is already the link every guest opens.",
        ],
      },
      {
        heading: "Give guests one place to upload",
        paragraphs: [
          "Print a QR code or share a link and let guests upload straight from their phones, with no app to install and no account to create. Every photo lands in one gallery for the event, instead of ten different chats. With Click & Love, the guest gallery is part of the VIP plan: guests scan the code or open the link, upload photos and videos, and the host sees them in the event panel. See how a wedding design looks live in the [Fairytale Castle demo](https://clickandlove.app/demo/emma-and-lucas).",
        ],
        bullets: [
          "QR code or link: guests open it with the phone camera, nothing to install.",
          "No accounts: guests do not need to sign up to upload.",
          "One gallery: every upload lands in the same place, not in ten chats.",
        ],
      },
      {
        heading: "Put the QR where guests actually see it",
        paragraphs: [
          "A QR code only works if guests notice it. Put it on the entrance sign, on the tables and on the thank-you cards you hand out at the end. Mention it once during the party, out loud: guests who hear it upload ten times more than guests who only see a sign. Test the code yourself on both iPhone and Android before the event, and make sure the venue has enough signal where guests will scan.",
        ],
      },
      {
        heading: "QR code, group chat or shared album: quick comparison",
        paragraphs: [
          "Not every way of collecting photos works the same on the night. A group chat buries photos under messages, a shared album needs accounts, and a QR link opens one gallery for everyone. And because the gallery lives in the same event where guests already confirmed, you can keep [RSVP tracking](https://clickandlove.app/rsvp-tracking) and photos under one roof instead of two tools.",
        ],
        table: {
          headers: ["Method", "App needed?", "Live wall", "Download all"],
          rows: [
            ["QR code or link gallery", "No", "Yes", "ZIP in one tap"],
            ["Group chat", "No", "No", "Save one by one"],
            ["Shared album (Google Photos)", "Account needed", "No", "Album export"],
          ],
        },
      },
      {
        heading: "Show the photos live during the party",
        paragraphs: [
          "The moment guests see their own photos appear on a screen, they keep uploading. A live wall on a TV or projector turns photo sharing into part of the party: new uploads pop up in real time while people dance. It also solves the oldest wedding problem, which is that half the photos only appear weeks later, when nobody is excited anymore.",
        ],
      },
      {
        heading: "After the event: collect and keep everything",
        paragraphs: [
          "Share the link once more with your thank-you message, because guests keep taking photos after they leave and they forget to send them. Then download everything in one ZIP file instead of saving photos one by one from chats. One gallery, one download, and you keep the candid side of your wedding that no photographer could cover alone.",
        ],
      },
      {
        heading: "Do guests need an app?",
        paragraphs: [
          "No. Guests open the link or scan the code in their phone browser and upload from there. That is the whole point: the easier it is to upload, the more photos you get. If your guests need an account, an app or a tutorial, most of them will simply not bother.",
        ],
      },
    ],
  },
  {
    slug: "quinceanera-invitation-wording-examples",
    image: "/blog/xv-estrella-008.jpg",
    category: "Wording",
    title: "Quinceañera Invitation Wording Examples",
    description:
      "Wording examples for quinceañera invitations in English and Spanish: formal, family and casual texts you can copy, plus what every invitation must include.",
    datePublished: "2026-11-02",
    dateModified: "2026-11-30",
    readMinutes: 9,
    landing: {
      href: "/quince-invitations",
      label: "Quince Invitations in Los Angeles",
    },
    intro: [
      "Quinceañera invitation wording is the text that tells guests who is celebrating, who is hosting, when and where the Mass and reception happen, and how to reply. Good wording clearly answers those five questions in one short paragraph, in the language your guests read best.",
      "Every example below is ready to copy, in English and Spanish, and works as written in our [bilingual digital quinceañera invitations](https://clickandlove.app/quince-invitations), where the RSVP link travels with the text so guests confirm from the same message they just read. Swap the names, the date and the venues, and the wording is yours.",
    ],
    sections: [
      {
        heading: "What should a quinceañera invitation say?",
        paragraphs: [
          "Every quinceañera invitation must name the quinceañera, the hosts, the date and time, the Mass and reception venues, and how to reply by a clear deadline. Those five facts let any guest plan the whole day. Tone, gifts, dress code and reserved colors are optional lines that answer the questions guests ask most.",
          "No matter the tone, do not leave these out:",
        ],
        table: {
          headers: ["Tone", "Best for", "Opening line", "RSVP line"],
          rows: [
            [
              "Formal",
              "Mass + reception, grandparents and padrinos attending",
              "\"Mr. and Mrs. García request the honor of your presence…\"",
              "\"Kindly confirm your attendance through the invitation link.\"",
            ],
            [
              "Warm & family",
              "Party-focused celebration, close family and friends",
              "\"With hearts full of joy, our family invites you…\"",
              "\"Please confirm through the invitation link so we can save your seats.\"",
            ],
            [
              "SMS / WhatsApp",
              "Reminders and guests who read everything on their phone",
              "\"You're invited to Sofía's Quinceañera…\"",
              "\"Confirm here: [your invitation link].\"",
            ],
          ],
        },
        bullets: [
          "Name, date, time, venues: the four facts nobody can guess.",
          "RSVP instruction: one link beats a phone number nobody calls — and you can [track RSVPs by text](https://clickandlove.app/blog/how-to-track-event-rsvps-via-sms) as replies come in, instead of counting calls.",
          "Dress code and reserved colors: prevents the most common guest question.",
          "Hosts: usually the parents, named as they wish to be known — plus the padrinos de honor when they are hosting with them.",
        ],
      },
      {
        heading: "How do you word a formal invitation with padrinos de honor?",
        paragraphs: [
          "Name the parents first, then the padrinos de honor on the same opening line, so no one has to guess who is hosting. Keep their full names and one shared verb — \"request the honor of your presence\" — and put the Mass, reception and RSVP link in the same text.",
          "If the padrinos are sponsoring one element — the cake, the music, the dress — name that element in a short line after the main text instead of crowding the opening: \"With gratitude to our padrinos de honor for the music.\" Use full names and the full date for formal invitations, and put the RSVP instruction in the same text, not on a separate card.",
        ],
        quotes: [
          "Mr. and Mrs. García, together with the padrinos de honor, Mr. and Mrs. Ruiz, request the honor of your presence at the Quinceañera of their daughter, Sofía García, on Saturday, June 12th, 2027, at six in the evening, at St. Mary Church. Reception to follow at the Rosewood Ballroom. Kindly confirm your attendance through the invitation link. Formal attire requested.",
          "Los señores García, junto con los padrinos de honor, los señores Ruiz, tienen el honor de invitarle a la celebración de los quince años de su hija, Sofía García, el sábado 12 de junio de 2027, a las seis de la tarde, en la iglesia Santa María. Recepción a continuación en el salón Rosewood. Favor de confirmar su asistencia por el enlace de la invitación. Vestimenta formal.",
        ],
        figure: {
          src: "/blog/xv-aliyah-035.jpg",
          alt: "Quinceañera in a blush pink gown holding a bouquet",
          caption: "A formal portrait in blush pink — the invitation names the hosts, the padrinos de honor and the venues in one text.",
        },
      },
      {
        heading: "Warm and family wording",
        paragraphs: [
          "This tone works when the party matters more than the protocol: one warm sentence, the facts, and the RSVP link. Keep the venue names short — guests tap the invitation for the address and the map, they do not memorize it from the text.",
        ],
        quotes: [
          "With hearts full of joy, our family invites you to celebrate fifteen years of Sofía. Join us for mass, the waltz and a night of dancing on Saturday, June 12th, 2027, at six in the evening. Your presence is the best gift. Please confirm through the invitation link so we can save your seats. See a design that fits this tone in the [Vintage Quinceanera demo](https://clickandlove.app/demo/isabella-xv).",
        ],
        figure: {
          src: "/blog/xv-rose-084.jpg",
          alt: "Quinceañera in a light pink gown smiling over her shoulder",
          caption: "Warm wording fits a joyful celebration — one warm sentence, the facts, and the RSVP link.",
        },
      },
      {
        heading: "What do you write about gifts and lluvia de sobres?",
        paragraphs: [
          "Say it in one gentle line near the end: your presence is the best gift, and a monetary gift in an envelope is welcome. Never name an amount, and never make the gift sound required. In Spanish, \"lluvia de sobres\" is the phrase families recognize; in English, \"monetary gift\" says the same thing without awkwardness.",
          "Put the gift line after the RSVP instruction, never before it. Guests decide about the gift after they know they are coming.",
        ],
        quotes: [
          "Your presence is the best gift. If you wish to honor Sofía with a gift, a monetary gift in an envelope is deeply appreciated and will help her begin this new chapter.",
          "Su presencia es el mejor regalo. Si desea honrar a Sofía con un detalle, un sobre con su aportación será profundamente agradecido y le ayudará a comenzar esta nueva etapa.",
        ],
        bullets: [
          "English: \"In lieu of gifts, please consider a monetary gift (lluvia de sobres) to help Sofía celebrate her next chapter.\"",
          "Español: \"En lugar de regalos, les agradecemos un sobre (lluvia de sobres) para ayudar a Sofía en su nueva etapa.\"",
        ],
      },
      {
        heading: "How do you word reserved seats and adults-only policies?",
        paragraphs: [
          "Print the number of seats on the invitation and name the guests it covers, so no one has to guess or ask. For an adults-only celebration, say so kindly and once — \"we kindly ask that this be an adults-only celebration\" — and thank guests for understanding. A clear line prevents awkward conversations.",
          "If you are not adults-only but seats are tight, use the softer version instead. With a digital invitation the passes are set per guest, so the count on the text and the count in your panel always match — nobody confirms four seats from an invitation made for two.",
        ],
        quotes: [
          "To keep every guest comfortable, seats are reserved for the guests named on this invitation. We kindly ask that this celebration be adults only, and we thank you for understanding.",
          "Para la comodidad de todos, los lugares están reservados para los invitados nombrados en esta invitación. Les pedimos amablemente que esta celebración sea solo para adultos, y les agradecemos su comprensión.",
        ],
        bullets: [
          "English: \"We have reserved seats for 2 guests. Please confirm only the names listed on your invitation.\"",
          "Español: \"Hemos reservado lugares para 2 invitados. Favor de confirmar únicamente los nombres indicados en su invitación.\"",
        ],
      },
      {
        heading: "Which colors are reserved for the quinceañera?",
        paragraphs: [
          "Name the reserved colors in one line, near the dress code, so guests never show up in the quinceañera's color. List only the colors she and her court are wearing — most families reserve one or two — and add that any other color is welcome. Guests ask this more than any other question.",
          "If the court wears more than one color, name them all in the same line — \"blush pink, gold and ivory are reserved\" — and never add a color your family is not actually wearing, or guests will ask which one is really off-limits.",
        ],
        quotes: [
          "Kindly note that blush pink and gold are reserved for the quinceañera and her court of honor. Guests are welcome in any other color.",
          "Les pedimos amablemente tener en cuenta que el rosa y el dorado están reservados para la quinceañera y su corte de honor. Los invitados pueden vestir cualquier otro color.",
        ],
        figure: {
          src: "/blog/xv-kimberly-202.jpg",
          alt: "Quinceañera in a dark green velvet gown",
          caption: "Name the reserved colors on the invitation — here, deep green is the quinceañera’s color.",
        },
      },
      {
        heading: "What should you write in a text message invitation?",
        paragraphs: [
          "Keep it short: her name, the date and time, the venue, and the RSVP link. A text without a link is a text nobody answers, so put the link in the same message, not in a follow-up. Formal attire and the reserved colors fit in one short line at the end.",
          "Copy the text, swap the names, date and venue, and paste it into your invitation or your message. Keep the RSVP link in the same message: a text without a link is a text nobody answers.",
        ],
        quotes: [
          "Short version for SMS: \"You're invited to Sofía's Quinceañera on Saturday, June 12th, 2027, at 6 PM at the Rosewood Ballroom. Confirm here: [your invitation link]. Formal attire.\"",
          "Family version for WhatsApp: \"With joy, our family invites you to celebrate Sofía's fifteen years: mass, waltz and dancing on Saturday, June 12th, 2027, at 6 PM. Your presence is the best gift. Please confirm through the invitation link so we can save your seats.\"",
        ],
      },
      {
        heading: "English, Spanish, or both?",
        paragraphs: [
          "Most quinceañera families have guests in both languages, so show both versions side by side and let no one guess the details. If you can only pick one, pick the language your grandparents read, and put the RSVP link where nobody can miss it. A bilingual invitation costs nothing extra on a digital invitation.",
          "An invitation that shows both versions avoids the awkward case where half the family guesses the details. See the Spanish version on the [Spanish quinceañera invitations page](https://clickandlove.app/es/invitaciones-de-quinceanera).",
        ],
      },
    ],
    faqs: [
      {
        question: "What should you write on a quinceañera invitation?",
        answer:
          "Her full name, the hosts, the date and time, the Mass and reception venues, and how to reply by a clear deadline. Add one line each for dress code, reserved colors and gifts only if your family needs them — the five facts above are what every guest must have.",
      },
      {
        question: "When should you send quinceañera invitations?",
        answer:
          "About two months before the celebration — six to eight weeks — with an RSVP deadline about three weeks before the party. That leaves time for the headcount, the seating and the final numbers for the venue, and guests still remember the date.",
      },
      {
        question: "Should you list the padrinos on the invitation?",
        answer:
          "Yes, when they are padrinos de honor or hosting with the parents: one line with their full names, right after the parents. The full court of honor and what each padrino sponsored belongs on the program or the invitation website, not on the invitation itself.",
      },
      {
        question: "What do you write on a quinceañera card?",
        answer:
          "A card is not the invitation: two warm lines are enough. Congratulate her, add a short blessing or wish for her next chapter, and sign with your family name. Save the date, venue and RSVP details for the invitation — the card carries the feeling, not the logistics.",
      },
    ],
  },
  {
    slug: "best-google-photos-alternatives-for-events",
    image: "/blog/google-photos-alternatives.jpg",
    category: "Guest Photos",
    title: "Best Google Photos Alternatives for Events",
    description:
      "Google Photos shared albums work, but event guests need accounts and there is no live wall. Compare Kululu, Fotify and Click & Love for weddings and parties.",
    datePublished: "2026-11-02",
    readMinutes: 4,
    landing: {
      href: "/wedding-invitations-los-angeles",
      label: "Wedding Invitations in Los Angeles",
    },
    sections: [
      {
        heading: "Why people look for an alternative",
        paragraphs: [
          "Google Photos is the default answer for sharing event photos, and for a small family album it works. But a wedding or a quinceañera is not a family album: you have a hundred guests, one night, and no patience for accounts, permissions and missing photos. That is where dedicated event photo tools earn their place, and where your [wedding invitation](https://clickandlove.app/wedding-invitations-los-angeles) can carry the photo link from the start.",
        ],
      },
      {
        heading: "What Google Photos does well",
        paragraphs: [
          "Shared albums are free, links are easy to send, and storage is generous. If every guest already has a Google account and nobody needs a live slideshow, a shared album is enough. The problems start with the guests who do not have one, and with everything that happens after the upload.",
        ],
      },
      {
        heading: "Where it falls short for events",
        paragraphs: [
          "Guests who want to contribute to a shared album need a Google account, and many will not create one for a single party. There is no QR code flow designed for guests, no live wall that shows uploads on a screen during the event, and no RSVP attached to the same link. You end up with photos in one place, confirmations in another, and questions in a third.",
        ],
        bullets: [
          "Contributors need a Google account to add photos.",
          "No live slideshow wall for the venue screen.",
          "No guest flow built around a QR code at the event.",
          "No RSVP or guest list attached to the album.",
        ],
      },
      {
        heading: "The alternatives at a glance",
        paragraphs: [
          "Prices below are the ones listed on each service's own site at the time of writing; verify them before you buy, because they change. The point is not the price, it is the flow: how a guest goes from seeing a code to uploading a photo.",
        ],
        bullets: [
          "Kululu: free entry, Plus and Pro paid plans; QR album, live photo wall and ZIP download. Built for guest photo sharing only.",
          "Fotify: free tier plus paid plans per event; photo gallery plus invitations, RSVP and seating on the higher plans.",
          "Click & Love gallery: QR or link upload with no app, live wall, ZIP download, inside the same event where guests already confirmed. Included in the VIP plan.",
          "Google Photos: free shared albums, but contributors need accounts and there is no live wall or RSVP.",
        ],
      },
      {
        heading: "Which one fits your event",
        paragraphs: [
          "If you only need a shared folder and every guest has a Google account, stay with Google Photos. If you want guests uploading from a QR code during the party and photos on a screen the same night, pick a dedicated tool. And if your guests already confirm through a digital invitation, keeping the photos in that same event saves everyone a second link, a second account and a second explanation. See how it looks live in the [Fairytale Castle demo](https://clickandlove.app/demo/emma-and-lucas), and share it through [WhatsApp invitations](https://clickandlove.app/whatsapp-invitations) when your family lives in group chats.",
        ],
      },
    ],
  },
  {
    slug: "how-to-track-event-rsvps-via-sms",
    image: "/blog/rsvp-sms.jpg",
    category: "RSVP",
    title: "How to Track Event RSVPs via SMS",
    description:
      "Stop calling every guest. Send the invitation by text, let guests confirm from their phones, and watch every reply live in one panel with passes per family.",
    datePublished: "2026-11-02",
    readMinutes: 4,
    landing: {
      href: "/rsvp-tracking",
      label: "Digital Invitations with RSVP",
    },
    sections: [
      {
        heading: "Why calling every guest does not scale",
        paragraphs: [
          "A hundred guests means a hundred calls, half of them unanswered, and a notebook full of crossed-out names. Every change of plans means calling again. That is how hosts end up paying for plates nobody eats, or running out of seats for people who did confirm. Text confirmation exists to kill that notebook, and it starts with [digital invitations with RSVP](https://clickandlove.app/rsvp-tracking).",
        ],
      },
      {
        heading: "The SMS flow, step by step",
        paragraphs: [
          "You send the invitation link by text message. The guest opens it, sees the 3D envelope and the event details, and taps to confirm. The confirmation lands in your host panel instantly, with the guest's name and the number of passes they confirmed. No app, no account, no phone tag. You watch the confirmed list grow live from your phone, the same way you watch messages arrive. The sending itself runs on [text message invitations](https://clickandlove.app/text-message-invitations), so the invitation and the tracking live in the same flow.",
        ],
        bullets: [
          "Send: one text with the invitation link per guest or family.",
          "Confirm: the guest taps attend or decline and picks their passes.",
          "Track: every reply shows up live in the host panel.",
        ],
      },
      {
        heading: "Passes per family, not per invitation",
        paragraphs: [
          "The number that breaks a budget is not the guest count, it is the passes count. One invitation for a family of four is four plates, and one invitation for a single guest is one. Set the passes per guest when you send, and the panel adds them up for you. When a family confirms two passes instead of four, you know it the same day, not the week of the event. See it in a real design with the [Celestial Butterfly demo](https://clickandlove.app/demo/mariposas-xv).",
        ],
      },
      {
        heading: "What to do with guests who never reply",
        paragraphs: [
          "Every event has them. The panel shows you exactly who is still pending, so your reminder goes only to them instead of a group message that annoys everyone who already confirmed. Send one reminder a few days before your venue needs the final count, and one last reminder the week of the event. Then call only the handful that never replied to any text, instead of calling the whole list.",
        ],
        bullets: [
          "Remind only the pending list, never the whole guest list.",
          "One reminder before the venue deadline, one the week of the event.",
          "Call only the guests who ignored every text.",
        ],
      },
    ],
  },
  {
    slug: "how-to-make-guests-rsvp-on-time",
    image: "/blog/rsvp-on-time.jpg",
    category: "RSVP",
    title: "How to Make Guests RSVP on Time",
    description:
      "Guests ignore deadlines until you remind them where they already look: their phones. Set one deadline, send SMS reminders only to the pending list, and close the count on time.",
    datePublished: "2026-11-02",
    readMinutes: 4,
    landing: {
      href: "/rsvp-tracking",
      label: "Online RSVP Tracking",
    },
    sections: [
      {
        heading: "One deadline, said once, everywhere",
        paragraphs: [
          "Guests do not miss RSVP deadlines because they do not care. They miss them because the deadline lived in one place they never reopened: a paper card, an email thread, a group chat buried under memes. Put the same deadline in the invitation itself, in the first message you send, and in every reminder after that. A deadline guests can see is a deadline guests can meet, and it starts with [text message invitations](https://clickandlove.app/text-message-invitations) that put the date right where guests already look.",
        ],
      },
      {
        heading: "Send the invitation early enough to be ignored once",
        paragraphs: [
          "Send invitations six to eight weeks before the event, with the RSVP deadline three to four weeks out. That gap is deliberate: it gives every guest one free pass to forget, and you one clean window to remind them. Send earlier than that and the deadline feels unreal; send later and even a perfect reminder cannot save the count.",
        ],
      },
      {
        heading: "Remind only the guests who have not replied",
        paragraphs: [
          "The reminder that works is the one that goes only to the pending list. A group message to everyone annoys the guests who already confirmed and teaches the rest to ignore you. With [online RSVP tracking](https://clickandlove.app/rsvp-tracking) you see exactly who is still pending, so one text reaches only them: their name, the deadline, and the link to confirm in one tap.",
        ],
        bullets: [
          "First reminder: a few days after the invitations go out, for the guests who never opened the link.",
          "Second reminder: three to five days before the deadline, with the venue count attached.",
          "Last call: the morning of the deadline, short and direct, link first.",
        ],
      },
      {
        heading: "Make replying take ten seconds",
        paragraphs: [
          "Every extra step costs replies. No accounts, no passwords, no app to install: the guest taps the link, taps attend or decline, and picks their passes. If confirming takes longer than reading the reminder, guests put it off, and put off means forgotten. Keep the reply inside the invitation link, not in a reply to your text, so every answer lands in the same panel.",
        ],
      },
      {
        heading: "Close the count and stop chasing",
        paragraphs: [
          "When the deadline passes, close it: confirm the final headcount to your venue, and call only the handful who never answered any text. That last call list should be short, because the reminders did the chasing for you. The goal was never a hundred calls. It was a hundred replies before the deadline, with the panel to prove it.",
        ],
      },
    ],
  },
  {
    slug: "how-to-send-text-message-invitations",
    image: "/blog/text-message-invitations.jpg",
    category: "SMS",
    title:
      "How to Send Text Message Invitations with Live RSVP for Your Next Event",
    description:
      "Send text message invitations guests actually answer: what to write, when to send, group text vs link, and live RSVP tracking with one tap.",
    datePublished: "2026-11-27",
    readMinutes: 5,
    landing: {
      href: "/text-message-invitations",
      label: "Text Message Invitations",
    },
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "For most events, one short text with a link beats a plain text and beats mail: guests read it within minutes, tap the link, and confirm on the spot. A text alone leaves you counting replies by hand; a link with live RSVP keeps the headcount in one panel. This guide covers what to write, when to send it, group text vs link, and how to track replies without chasing anyone. Start with the [text message invitations](https://clickandlove.app/text-message-invitations) page if you want to see what the guest opens.",
          "The rule for the whole guide: the text gets the guest to open; the link does the work.",
        ],
      },
      {
        heading: "What every text invitation needs",
        paragraphs: [
          "A text has no room for a design, so every word has to do a job. Five things, in one message: who it is from, what the event is, when, where, and one way to RSVP. Put the host name first, so the text is never mistaken for spam, and keep the message short enough to read at a glance. If the guest has to ask what, when or where, the text failed.",
        ],
        bullets: [
          "Who: your name in the first few words.",
          "What: the occasion, with the honoree name — “Maya's 30th,” not “a party.”",
          "When: day, date and start time.",
          "Where: the venue name, or the link for an online event.",
          "One RSVP way: a reply word or a link — never both, never “let me know.”",
        ],
      },
      {
        heading: "Group text, individual texts, or a link?",
        paragraphs: [
          "The real question is not whether texting is fine. It is whether you send a group thread, separate texts, or a link. Past about eight guests, or when the guests do not all know each other, the link wins: one message per guest, one place for the headcount, and no reply-all chaos. See how a real invitation opens from a text in the [Fairytale Castle demo](https://clickandlove.app/demo/emma-and-lucas).",
        ],
        table: {
          headers: ["", "Group thread", "Individual texts", "Link with live RSVP"],
          rows: [
            ["Replies", "Everyone sees everyone", "One by one", "One panel, live"],
            ["Headcount", "A guess", "Counted by hand", "Counted for you"],
            ["Reminders", "Blast to everyone", "One by one", "Only the ones missing"],
          ],
        },
      },
      {
        heading: "When to send (and when to remind)",
        paragraphs: [
          "Timing decides whether guests answer or forget. Weddings go out 4 to 6 weeks ahead, with one reminder 3 days before; birthdays 7 to 10 days ahead; casual gatherings 2 to 5 days ahead. Send between 10 AM and 8 PM local time, never late at night. And send the reminder only to the ones who have not replied — the ones who already confirmed do not need another text.",
        ],
      },
      {
        heading: "Wording that gets a yes",
        paragraphs: [
          "Copy, paste, swap the brackets, and keep each one to a single text. The link carries the details; the message only has to earn the tap.",
        ],
        bullets: [
          "Birthday: “Hi [name]! You're invited to [name]'s birthday on [day, date] at [time] at [place]. Details and RSVP here: [link]”",
          "Wedding: “Hi [name]! [Name] and [Name] are getting married on [date] at [time] at [venue]. We'd love you there — details and RSVP: [link]”",
          "Quinceañera: “Hi [name]! You're invited to [name]'s quinceañera on [date] at [time] at [place]. Details and RSVP here: [link]”",
        ],
      },
      {
        heading: "How much it costs with Click & Love",
        paragraphs: [
          "Real prices, no cost per guest: Express $99, Assisted $199 and VIP $279. All include the digital invitation with envelope, music, map and SMS confirmation per plan. See the full table at [pricing](https://clickandlove.app/pricing) or call [(818) 918-2519](tel:+18189182519) and we will tell you which plan covers your event.",
        ],
      },
    ],
  },
  {
    slug: "invitaciones-de-quinceanera-digitales-vs-impresas",
    image: "/blog/quinceanera-digital-vs-impresa.jpg",
    category: "Quinceañera",
    title:
      "Invitaciones de Quinceañera Digitales vs. Impresas: ¿Cuál Conviene?",
    description:
      "Compara invitaciones de quinceañera digitales e impresas: costo real, velocidad de entrega, confirmación por SMS y cambios de última hora.",
    datePublished: "2026-11-20",
    readMinutes: 5,
    lang: "es",
    landing: {
      href: "/es/invitaciones-de-quinceanera",
      label: "Invitaciones de Quinceañera en Los Ángeles",
    },
    sections: [
      {
        heading: "La respuesta corta",
        paragraphs: [
          "Para la mayoría de las familias, la digital conviene más: cuesta menos, llega el mismo día y te dice quién viene sin que llames a nadie. La impresa solo gana en una cosa: es un recuerdo físico para guardar. Si tu familia vive en WhatsApp y SMS, la respuesta es la [invitación de quinceañera digital](https://clickandlove.app/es/invitaciones-de-quinceanera). Si tus abuelos o padrinos quieren algo en papel para el recuerdo, la jugada es híbrida: digital para todos y unas pocas impresas de recuerdo.",
          "Esta guía compara las dos con números reales: lo que cuesta cada una, cuánto tarda en llegar, cómo se confirma y qué pasa cuando algo cambia a última hora.",
        ],
      },
      {
        heading: "Cuánto cuesta cada una",
        paragraphs: [
          "Una invitación impresa cobra por pieza: diseño, impresión, sobre, sello y envío, y cada invitado suma. Si cambia la fecha, el salón o la hora, lo impreso ya no sirve y hay que reimprimir. Una invitación digital cobra por paquete, no por invitado: el mismo precio para 50 o para 200 invitados, y si algo cambia se edita el enlace sin reimprimir nada.",
        ],
        table: {
          headers: ["", "Impresa", "Digital"],
          rows: [
            ["Costo", "Por invitado: impresión + sobre + envío", "Precio fijo por paquete"],
            ["Entrega", "Días por correo", "El mismo día por SMS o WhatsApp"],
            ["Confirmación", "Llamadas y libreta", "SMS con panel en vivo"],
            ["Cambios", "Reimprimir todo", "Editar el enlace"],
            ["Fotos de la fiesta", "No", "Galería con QR (plan VIP)"],
          ],
        },
      },
      {
        heading: "Velocidad: semanas contra minutos",
        paragraphs: [
          "La impresa necesita diseño, imprenta y correo: entre una y tres semanas desde que la pides hasta que llega a la última casa, y eso si nadie se muda. La digital se envía el mismo día: un enlace por SMS o WhatsApp y cada invitado la abre en su teléfono. Para una quinceañera, donde la familia suele estar repartida entre varias ciudades y hasta en México, esa diferencia decide si todos se enteran a tiempo. Mira cómo se ve una invitación real abierta en el teléfono en la [demo Vintage Quinceanera](https://clickandlove.app/demo/isabella-xv).",
        ],
      },
      {
        heading: "La confirmación es donde se gana o se pierde la fiesta",
        paragraphs: [
          "El costo real de la impresa no es el papel, es el seguimiento: llamar invitado por invitado, anotar en una libreta y volver a llamar a los que no contestaron. Con la digital, el invitado confirma desde el mismo enlace y tú ves la lista en vivo, con los pases por familia. Sabes el mismo día cuántos platos pedir, y el recordatorio va solo a los que faltan, no a todo el grupo.",
        ],
      },
      {
        heading: "Cuánto cuesta con Click & Love",
        paragraphs: [
          "Precios reales, sin costo por invitado: Express $99, Asistido $199 y VIP $279. El Save the Date cuesta $49 solo o viene incluido en el VIP. Todos incluyen la invitación digital con sobre, música, mapa y confirmación por SMS según el plan. Ve la tabla completa en [precios](https://clickandlove.app/es/precios) o llama al [(818) 918-2519](tel:+18189182519) y te decimos cuál plan cubre tu fiesta.",
        ],
      },
      {
        heading: "Cuándo sí conviene la impresa",
        paragraphs: [
          "Hay un caso donde la impresa gana: cuando la familia quiere un recuerdo físico. Los abuelos y los padrinos guardan la invitación impresa como guardan las fotos. Para ellos, imprime unas pocas de recuerdo y manda la digital a todos los demás. No necesitas elegir una sola: la digital hace el trabajo y la impresa queda de recuerdo.",
        ],
      },
    ],
  },
  {
    slug: "como-mandar-invitaciones-por-whatsapp",
    image: "/blog/xv-laila-082.jpg",
    category: "WhatsApp",
    title:
      "Cómo Mandar Invitaciones por WhatsApp sin Crear Grupos Molestos",
    description:
      "Manda invitaciones digitales para WhatsApp sin crear grupos molestos: lista de difusión o mensaje individual, qué escribir y cómo confirmar con RSVP en vivo.",
    datePublished: "2026-12-07",
    readMinutes: 5,
    lang: "es",
    landing: {
      href: "/whatsapp-invitations",
      label: "Invitaciones por WhatsApp",
    },
    sections: [
      {
        heading: "La respuesta corta",
        paragraphs: [
          "No necesitas un grupo para invitar por WhatsApp. La forma correcta es mandar el enlace de la invitación digital por mensaje individual o por lista de difusión: cada invitado recibe su mensaje, confirma por su cuenta y nadie ve las respuestas de los demás. El grupo solo sirve para una cosa: que todos hablen entre ellos, y eso es justo lo que arruina una invitación. Si quieres ver cómo se ve lo que recibe el invitado, esta es la página de [invitaciones por WhatsApp](https://clickandlove.app/whatsapp-invitations).",
          "Esta guía te muestra las tres formas de mandar invitaciones digitales para WhatsApp, cómo crear una lista de difusión paso a paso, qué escribir en el mensaje y cómo saber quién confirmó sin llamar a nadie.",
        ],
      },
      {
        heading: "Grupo, lista de difusión o mensaje individual",
        paragraphs: [
          "La pregunta no es si WhatsApp sirve para invitar. Sirve, y es donde está tu familia. La pregunta es cómo mandarlo: un grupo, una lista de difusión o un mensaje por invitado. Pasando los diez invitados, o cuando los invitados no se conocen entre ellos, la lista de difusión gana: un solo envío, un solo lugar para el conteo y cero caos de respuestas.",
        ],
        table: {
          headers: ["", "Grupo", "Lista de difusión", "Mensaje individual"],
          rows: [
            ["Respuestas", "Todos ven todo", "Solo tú las ves", "Solo tú las ves"],
            ["Confirmación", "Se pierde en el chat", "Enlace con RSVP en vivo", "Enlace con RSVP en vivo"],
            ["Recordatorios", "A todo el grupo", "Solo a los que faltan", "Uno por uno"],
            ["Privacidad", "Todos ven los números", "Nadie ve a los demás", "Nadie ve a los demás"],
          ],
        },
      },
      {
        heading: "Cómo crear una lista de difusión paso a paso",
        paragraphs: [
          "La lista de difusión es la herramienta de WhatsApp hecha para esto: mandas un mensaje a muchos contactos a la vez y cada uno lo recibe como un mensaje individual. Nadie ve a los demás, nadie responde en grupo y nadie puede contestar a todos. Solo hay una condición: el contacto tiene que tener tu número guardado, si no, no le llega.",
        ],
        bullets: [
          "Abre WhatsApp y toca Listas de difusión (en iPhone, arriba a la izquierda; en Android, en el menú de los tres puntos).",
          "Toca Nueva lista y elige a los invitados.",
          "Escribe el mensaje corto con el enlace de la invitación digital y mándalo.",
          "Cuando alguien confirme desde el enlace, su respuesta llega solo a ti, no al grupo.",
        ],
      },
      {
        heading: "Qué escribir en el mensaje",
        paragraphs: [
          "Copia, pega, cambia lo que está entre corchetes y manda un solo mensaje. El enlace lleva los detalles; el mensaje solo tiene que lograr que lo abran. Mira cómo se abre la invitación desde un mensaje de WhatsApp en la [demo Vintage Quinceanera](https://clickandlove.app/demo/isabella-xv): el invitado toca el enlace, ve el sobre animado y confirma sin instalar nada.",
          "Manda el mensaje entre las 10 de la mañana y las 8 de la noche, y no lo mandes dos veces: si alguien no abre el enlace, el recordatorio va solo para esa persona, no para todos.",
        ],
        bullets: [
          "Quinceañera: “¡Hola [nombre]! Te invitamos a la quinceañera de [nombre] el [día, fecha] a las [hora] en [lugar]. Detalles y confirmación aquí: [enlace]”",
          "Boda: “¡Hola [nombre]! [Nombre] y [Nombre] se casan el [fecha] a las [hora] en [lugar]. Nos encantaría que nos acompañes — detalles y confirmación: [enlace]”",
          "Cumpleaños: “¡Hola [nombre]! Te invitamos al cumpleaños de [nombre] el [día, fecha] a las [hora] en [lugar]. Detalles y confirmación aquí: [enlace]”",
        ],
      },
      {
        heading: "Cuánto cuesta con Click & Love",
        paragraphs: [
          "Precios reales, sin costo por invitado: Express $99, Asistido $199 y VIP $279. El Save the Date cuesta $49 solo o viene incluido en el VIP. Todos incluyen la invitación digital con sobre, música, mapa y confirmación por SMS según el plan. Ve la tabla completa en [precios](https://clickandlove.app/es/precios) o escríbenos por WhatsApp al [(818) 299-4882](tel:+18182994882) y te decimos cuál plan cubre tu fiesta.",
        ],
      },
      {
        heading: "Antes de enviar, revisa esto",
        paragraphs: [
          "Tres errores arruinan la invitación por WhatsApp: mandar el enlace en un grupo, mandar el mensaje sin el nombre del invitado y mandar el enlace solo, sin decir qué es. El mensaje tiene que decir quién invita, qué se celebra y cuándo, o el invitado no lo abre.",
        ],
        bullets: [
          "Cada invitado recibe su propio mensaje, nunca un grupo.",
          "El mensaje lleva nombre, fecha, hora y lugar, además del enlace.",
          "El recordatorio va solo a los que no confirmaron.",
        ],
      },
      {
        heading: "Lo único que falta es la invitación",
        paragraphs: [
          "Si ya tienes la lista de invitados, lo único que falta es la invitación: mira las [invitaciones por WhatsApp](https://clickandlove.app/whatsapp-invitations) y manda el enlace hoy mismo.",
        ],
      },
    ],
  },
  {
    slug: "precios-de-invitaciones-digitales",
    image: "/blog/xv-melisa-103.jpg",
    category: "Precios",
    title: "Precio de Invitaciones Digitales en 2026: Qué Incluye Cada Plan",
    description: "Precio de invitaciones digitales en 2026: Express $99, Assisted $199 y VIP $279. Qué incluye cada plan, sin costo por invitado.",
    datePublished: "2026-12-23",
    readMinutes: 5,
    lang: "es",
    landing: {
      href: "/es/precios",
      label: "Precios de invitaciones digitales",
    },
    intro: [
      "El precio de una invitación digital depende de qué compras: una plantilla que armas tú, o un servicio completo con confirmación de invitados. En Click & Love es un pago único y fijo: Express $99, Assisted $199 y VIP $279, sin costo por invitado y sin impresión ni envío por correo. El Save the Date viene incluido en el VIP. Esta guía explica qué incluye cada precio para que compares bien. El detalle completo está en la página de [precios de invitaciones digitales](https://clickandlove.app/es/precios).",
    ],
    sections: [
      {
        heading: "¿Cuánto se cobra por una tarjeta digital?",
        paragraphs: [
          "Se cobra de dos formas: por plantilla, cuando solo recibes el diseño, o por paquete completo, cuando el precio incluye confirmación, panel y ayuda. Por eso dos invitaciones que se ven parecidas pueden costar muy distinto. La pregunta correcta no es solo cuánto cuesta, sino qué incluye ese precio.",
          "Una plantilla editable es solo la tarjeta: tú cambias los datos, la envías y llevas la lista de confirmados a mano. Un servicio completo incluye el sistema entero: enlace, confirmación, recordatorios y ayuda si algo sale mal.",
          "Para comparar: las invitaciones impresas promedian $400 a $600 para la mayoría de las parejas, según Yeah Weddings, sin contar sobres ni correo. La digital se paga una vez.",
        ],
      },
      {
        heading: "¿Qué incluye cada plan de Click & Love?",
        paragraphs: [
          "Los tres planes incluyen la invitación digital con sobre 3D con música, botón de ubicación GPS y panel de confirmación. La diferencia está en cómo confirman los invitados y en el acompañamiento: Express confirma por panel web, Assisted y VIP suman confirmaciones por SMS y ayuda para armar todo.",
          "El pago es único y sin costo por invitado: si tu lista crece de 80 a 150 invitados, el precio es el mismo. Pagas el sistema, no cada tarjeta.",
        ],
        table: {
          headers: [
            "",
            "Express $99",
            "Assisted $199",
            "VIP $279",
          ],
          rows: [
            [
              "Invitación con sobre 3D y música",
              "Sí",
              "Sí",
              "Sí",
            ],
            [
              "Ubicación GPS",
              "Sí",
              "Sí",
              "Sí",
            ],
            [
              "Confirmación",
              "Panel web, sin SMS",
              "Hasta 300 por SMS",
              "Hasta 400 por SMS",
            ],
            [
              "Quién la arma",
              "Tú envías tus datos",
              "Nosotros, por WhatsApp",
              "Nosotros, por WhatsApp",
            ],
            [
              "Cambios",
              "Según tu envío",
              "4 rondas incluidas",
              "Ilimitados hasta el evento",
            ],
            [
              "Save the Date",
              "No incluido",
              "No incluido",
              "Incluido",
            ],
            [
              "Álbum de fotos en vivo",
              "No",
              "No",
              "Sí, con QR para las mesas",
            ],
          ],
        },
      },
      {
        heading: "¿Cuánto cuesta una invitación digital de 15 años?",
        paragraphs: [
          "Lo mismo que una de boda: $99, $199 o $279 según el plan, sin costo por invitado. Las invitaciones de quinceañera usan los mismos tres planes y las mismas funciones. El Save the Date viene incluido en el VIP, igual que en bodas.",
          "La comparación honesta contra lo impreso está en la guía de [invitaciones de quinceañera digitales vs. impresas](https://clickandlove.app/blog/invitaciones-de-quinceanera-digitales-vs-impresas). En resumen: la impresa se paga por pieza y la digital por paquete.",
        ],
      },
      {
        heading: "¿Por qué una plantilla cuesta menos que un servicio completo?",
        paragraphs: [
          "Porque la plantilla es solo el diseño. No incluye confirmación automática, ni recordatorios, ni panel con la lista de invitados, ni ayuda si un invitado no puede abrir el enlace. Todo ese trabajo lo haces tú, llamada por llamada, y ese tiempo también cuesta.",
          "El servicio completo cobra por quitarte ese trabajo: el invitado confirma desde el enlace, sin app, tú ves la lista en vivo con los pases de cada familia y el recordatorio va solo a los que faltan.",
          "También cambia el riesgo: con el servicio revisas una vista previa antes de publicar, y si cambia la hora o el salón, se edita el enlace una vez y todos ven el dato nuevo.",
        ],
      },
      {
        heading: "¿Cómo hacer una invitación desde mi celular?",
        paragraphs: [
          "Desde el celular puedes hacerla de dos maneras: editar una plantilla en una app de diseño, o mandar tus datos y fotos por WhatsApp para que el equipo arme la invitación por ti. La segunda es la vía del plan Assisted: sin computadora y sin aprender ningún programa.",
          "Si la haces tú, eliges la plantilla, cambias los datos, descargas la imagen y la envías por WhatsApp. El problema viene después: cada confirmación llega suelta y la lista final la armas a mano.",
          "El paso a paso del envío está en la guía de [cómo mandar invitaciones por WhatsApp](https://clickandlove.app/blog/como-mandar-invitaciones-por-whatsapp), con el mensaje listo para copiar.",
        ],
      },
      {
        heading: "¿Cuál es el tamaño ideal para una invitación digital de WhatsApp?",
        paragraphs: [
          "Si tu invitación es un enlace web, no hay tamaño de imagen que cuidar: el invitado toca el enlace y la invitación se abre completa en su teléfono, con música, mapa y botón para confirmar. El tamaño ideal importa solo cuando envías una imagen suelta, que se puede ver borrosa o cortada.",
          "La imagen suelta tampoco confirma ni se puede corregir: si cambia la hora, envías otra y esperas que todos lean la nueva. Con el enlace, el cambio se hace una vez.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Cuánto cuesta una invitación digital en 2026?",
        answer: "En Click & Love, de $99 a $279 según el plan: Express $99, Assisted $199 y VIP $279, con un solo pago y sin costo por invitado.",
      },
      {
        question: "¿El precio cambia según la cantidad de invitados?",
        answer: "No. El precio es fijo por paquete: el mismo para 50 o para 200 invitados.",
      },
      {
        question: "¿Cuánto cuesta una invitación digital de 15 años?",
        answer: "Lo mismo que una de boda: $99, $199 o $279 según el plan. Las invitaciones de quinceañera usan los mismos tres planes, con las mismas funciones y sin costo por invitado.",
      },
      {
        question: "¿Qué incluye el plan Express de $99?",
        answer: "La invitación digital con sobre 3D con música, botón de ubicación GPS y panel web de confirmación. Las confirmaciones por SMS vienen en los planes Assisted y VIP.",
      },
      {
        question: "¿Cuánto cuesta el Save the Date digital?",
        answer: "Viene incluido en el plan VIP de $279.",
      },
      {
        question: "¿Los invitados necesitan una app para confirmar?",
        answer: "No. Se abre en el navegador del teléfono desde el enlace, sin descargar nada y sin contraseña.",
      },
    ],
  },
  {
    slug: "wedding-invitation-examples",
    image: "/blog/wedding-invitation-examples.jpg",
    category: "Wording",
    title: "Wedding Invitation Examples: Classic to Modern Wording",
    description: "Wedding invitation examples you can copy: classic, modern, casual and text-message wording, plus what every invitation must include and when to send it.",
    datePublished: "2026-12-23",
    readMinutes: 16,
    landing: {
      href: "/wedding-invitations-los-angeles",
      label: "Wedding Invitations in Los Angeles",
    },
    intro: [
      "Wedding invitation examples all follow the same order: who is hosting, a line asking guests to come, the couple's names, the date and time, the venue, and how to reply. Classic wording spells everything out and lets the hosts do the inviting. Modern wording keeps that order but sounds like the couple talking. Below are copy-ready examples for both, plus casual, bilingual and text-message versions, wording for adults-only and dress code, and the timeline for sending them. Swap the names, date and venue, and the wording is yours to send.",
      "Every example works as written in our [wedding invitations in Los Angeles](https://clickandlove.app/wedding-invitations-los-angeles), where the RSVP link travels inside the invitation itself, so guests confirm from the same message they just read — no separate card to mail back, no phone number nobody calls.",
    ],
    sections: [
      {
        heading: "What do you write in a wedding invitation?",
        paragraphs: [
          "Write six things, in this order: the hosts, the request line, the couple's names, the date and time, the venue, and the reception and reply details. That order is the whole secret. Every example in this guide — classic, modern or casual — is those six lines with a different tone wrapped around them.",
          "Line by line, here is what each one does:",
          "What does not go on the invitation: gift registry details. Registry information belongs on the wedding website or a details card, never on the invitation itself — putting it there reads as asking for a gift. Dress code is the one optional line most couples do include, at the bottom.",
        ],
        table: {
          headers: [
            "Tone",
            "Who is hosting",
            "Opening line",
            "Date style",
            "Best for",
          ],
          rows: [
            [
              "Classic formal",
              "Parents",
              "\"Mr. and Mrs. Carter request the honor of your presence…\"",
              "Spelled out in words",
              "Church ceremony, black tie, grandparents hosting",
            ],
            [
              "Modern",
              "Couple, with their families",
              "\"Together with their families, Emma and James invite you…\"",
              "Numerals",
              "Garden, ballroom and restaurant weddings",
            ],
            [
              "Casual",
              "The couple",
              "\"We're getting married! Join us…\"",
              "Numerals, short",
              "Backyard, beach and relaxed celebrations",
            ],
            [
              "SMS / WhatsApp",
              "The couple",
              "\"You're invited to Emma and James's wedding…\"",
              "Numerals + link",
              "Reminders and guests who live on their phone",
            ],
          ],
        },
        bullets: [
          "Host line: who is inviting, traditionally whoever is hosting or paying. It can be one set of parents, both sets, the couple with their families, or nobody at all when the couple hosts alone.",
          "Request line: the actual ask. \"Request the honor of your presence\" is the traditional phrase for a house of worship; \"request the pleasure of your company\" fits every other venue. Modern versions say \"invite you to celebrate\" instead.",
          "Couple's names: full names on formal invitations, first names on casual ones. Traditionally the bride's name goes first; many couples now use alphabetical order or simply the order that sounds best to them.",
          "Date and time: spelled out in words for formal (\"Saturday, the twelfth of June, two thousand twenty-seven, at half after four o'clock\"), numerals for modern and casual (\"Saturday, June 12, 2027, at 4:30 p.m.\"). Always include the day of the week — it is the detail guests check first.",
          "Venue: the name of the place, and enough address for guests to find it. On a digital invitation the map is one tap away, so the venue name alone is enough in the text.",
          "Reception and reply: one line for what happens after the ceremony (\"Reception to follow\" or \"Dinner and dancing to follow\") and one clear way to reply, with a deadline.",
        ],
      },
      {
        heading: "What are classic wedding invitation examples?",
        paragraphs: [
          "Classic examples name the hosts first, use \"request the honor of your presence\" for a church ceremony or \"request the pleasure of your company\" elsewhere, and spell out the date, year and time in words. Full names and titles throughout, no abbreviations, no numerals. These four cover the hosting setups couples ask about most.",
          "Divorced parents hosting together: list each parent on their own line, mother first, with no \"and\" joining names that are no longer a couple:",
          "Two classic rules worth keeping even in modern wording: spell out \"and\" instead of using an ampersand between names, and read the finished text out loud once. If a line makes you stumble reading it, your guests will stumble too.",
        ],
        quotes: [
          "One set of parents hosting, church ceremony:: Mr. and Mrs. David Carter request the honor of your presence at the marriage of their daughter Emma Rose to James Lee Park Saturday, the twelfth of June two thousand twenty-seven at half after four o'clock in the afternoon St. Mary Church Reception to follow at the Rosewood Ballroom",
          "Both sets of parents hosting:: Mr. and Mrs. David Carter and Mr. and Mrs. Daniel Park request the pleasure of your company at the marriage of their children Emma Rose Carter and James Lee Park Saturday, the eighteenth of September two thousand twenty-seven at five o'clock in the evening The Garden Pavilion Dinner and dancing to follow",
          "The couple hosting, still formal:: Emma Rose Carter and James Lee Park request the pleasure of your company at the celebration of their marriage Saturday, the sixteenth of October two thousand twenty-seven at four o'clock in the afternoon The Rosewood Ballroom Reception to follow",
          "Divorced parents hosting together:: Ms. Sarah Carter Mr. David Carter request the pleasure of your company at the marriage of their daughter Emma Rose to James Lee Park Saturday, June 12, 2027, at 4:30 p.m. The Garden Pavilion Reception to follow",
        ],
      },
      {
        heading: "What are modern and casual wedding invitation examples?",
        paragraphs: [
          "Modern examples keep the classic order but drop the formal machinery: first names, numerals for the date, and the couple speaking in their own voice. \"Together with their families\" is the modern host line — it credits both families without naming every parent. Casual goes one step further and sounds like a friend.",
          "Casual does not mean incomplete. Even the shortest example above still answers who, when, where and how to reply. What casual drops is only the costume: spelled-out dates, third-person hosting lines and full titles. Keep jokes away from the date, time and venue lines, where a guest skimming on their phone needs facts, not punchlines.",
          "Showing both versions side by side means nobody has to guess the details, and on a digital invitation the second language costs nothing extra.",
          "Three more situations couples ask about, worded the modern way:",
          "Destination wedding: name the place early and point guests to the details, because travel planning starts the moment they read it.",
          "Small, intimate wedding: say the size out loud, kindly, so nobody wonders why the guest list is short.",
          "Private ceremony, party for everyone: when the ceremony is just the two of you (or a handful of people) and the celebration is for all, invite guests to the party by name so nobody arrives expecting vows.",
        ],
        quotes: [
          "Together with their families (the modern standard):: Together with their families Emma Carter and James Park invite you to celebrate their marriage Saturday, June 12, 2027, at 4:30 p.m. The Garden Pavilion Dinner and dancing to follow Kindly reply by May 15 through the invitation link",
          "Warm and personal:: With joyful hearts, Emma and James invite you to share in their wedding day Saturday, September 18, 2027, at 5 p.m. The Rosewood Ballroom Ceremony, dinner and dancing Please confirm through the invitation link so we can save your seats",
          "Casual:: We're getting married! Emma and James would love for you to join us Saturday, October 16, 2027, at 4 p.m. The Garden Pavilion Food, drinks and dancing to follow RSVP through the link — we can't wait to celebrate with you",
          "Playful, for couples who want a smile:: We said yes, now we're saying I do! Emma and James are getting married Saturday, June 12, 2027, at 4:30 p.m. The Garden Pavilion Eat, drink and dance with us Confirm through the invitation link by May 15",
          "Bilingual version, for families with guests in both languages:: Together with their families, Emma and James invite you to celebrate their marriage on Saturday, June 12, 2027, at 4:30 p.m. at The Garden Pavilion. Dinner and dancing to follow. Kindly reply through the invitation link.",
          "Junto con sus familias, Emma y James les invitan a celebrar su matrimonio el sábado 12 de junio de 2027, a las 4:30 p.m., en The Garden Pavilion. Cena y baile a continuación. Favor de confirmar por el enlace de la invitación.",
          "Destination wedding:: Emma and James are getting married by the sea! Join us on Saturday, September 18, 2027, at 5 p.m. The Garden Pavilion Travel, hotel and weekend details are inside the invitation link Please reply by July 1 so we can plan with you",
          "Small, intimate wedding:: With our closest family and friends, Emma and James invite you to an intimate celebration of their marriage Saturday, October 16, 2027, at 4 p.m. The Rosewood Ballroom Dinner to follow Kindly reply through the invitation link",
          "Private ceremony, party for everyone:: Emma and James will exchange vows in a private ceremony and invite you to celebrate with them afterward Saturday, June 12, 2027, at 6 p.m. The Garden Pavilion Dinner, drinks and dancing Please confirm through the invitation link by May 15",
        ],
      },
      {
        heading: "What are some catchy phrases to use in an invitation?",
        paragraphs: [
          "Catchy phrases work as the opening line, before the facts: they set the tone in five to ten words, then the invitation gets down to names, date and venue. Pick one that matches your celebration, and never let the phrase replace a fact a guest needs. These are the ones couples copy most.",
          "One phrase is enough. An invitation with a catchy opener, a playful reception line and jokes in the RSVP text stops sounding like you and starts sounding like a greeting card. Choose the one line your guests will actually remember a week later, and keep every other line clean, short and easy to skim on a phone screen.",
        ],
        bullets: [
          "Warm and romantic::",
          "\"Two hearts, one celebration — join us as we say I do.\"",
          "\"With joyful hearts, we invite you to share our day.\"",
          "\"Love brought us together; family and friends make it a celebration.\"",
          "\"Forever starts here, and we want you there.\"",
          "Short and modern::",
          "\"We're getting married — come celebrate with us.\"",
          "\"Emma and James, June 12, 2027. Be there.\"",
          "\"The party of the year starts with 'I do.'\"",
          "\"Dinner, dancing and one very happy couple.\"",
          "Playful::",
          "\"We swiped, we matched, we're getting married.\"",
          "\"Finally! Emma and James are tying the knot.\"",
          "\"Free food, free drinks, and a wedding somewhere in between.\"",
          "\"Come for the vows, stay for the dance floor.\"",
          "For the reception line, instead of \"reception to follow\"::",
          "\"Dinner and dancing to follow.\"",
          "\"The celebration continues with dinner and dancing.\"",
          "\"Join us after the ceremony for food, drinks and music.\"",
          "\"Party to follow — bring your dancing shoes.\"",
        ],
      },
      {
        heading: "What are 10 examples of invitation sentences?",
        paragraphs: [
          "An invitation sentence is the single line that does the asking, and it changes with the tone: formal sentences let the hosts speak, modern ones let the couple speak, and casual ones sound like a text from a friend. Here are ten, from most formal to most relaxed, ready to drop into any example above.",
          "Notice what none of them do: none mention gifts, none apologize for the guest list, and none bury the ask in a paragraph. One clear sentence, then the facts. If your sentence needs a comma splice and two \"ands\" to survive, split it — guests read invitations standing up, often on a phone, and clarity is the whole point.",
        ],
        bullets: [
          "\"Mr. and Mrs. Carter request the honor of your presence at the marriage of their daughter.\" — The classic church-ceremony sentence, hosts speaking.",
          "\"Mr. and Mrs. Carter and Mr. and Mrs. Park request the pleasure of your company at the marriage of their children.\" — Both families hosting, non-religious venue.",
          "\"Emma Rose Carter and James Lee Park request the pleasure of your company at the celebration of their marriage.\" — The couple hosting, still formal.",
          "\"Together with their families, Emma and James invite you to celebrate their marriage.\" — The modern standard; credits everyone, names no parents.",
          "\"With joyful hearts, Emma and James invite you to share in their wedding day.\" — Warm and romantic, works for any venue.",
          "\"Emma and James would love for you to join them as they say I do.\" — Friendly modern, first person plural energy without slang.",
          "\"We're getting married! Join us for dinner, drinks and dancing.\" — Casual and direct; the couple speaking.",
          "\"We said yes, now we're saying I do — come celebrate with us.\" — Playful opener for relaxed celebrations.",
          "\"You're invited to Emma and James's wedding.\" — The text-message sentence: shortest possible, link does the rest.",
          "\"Emma and James invite you to celebrate with them after their private ceremony.\" — For elopements and small ceremonies with a big party after.",
        ],
      },
      {
        heading: "How do you word adults-only, dress code, and gift details?",
        paragraphs: [
          "Say each one once, kindly, near the bottom of the invitation — never in the opening lines. Adults-only and dress code are facts guests need to plan; gift wording is the delicate one, and the rule is simple: your presence is the gift, and anything else is optional and unnamed. Here is wording for each.",
          "Shorter, for the bottom of the invitation: \"Adult reception to follow.\" Naming only the invited guests on each invitation does the same job quietly — with a digital invitation, the passes are set per guest, so the number on the text and the number in your panel always match.",
          "Gifts and registry: registry details never go on the invitation itself; they live on the wedding website or a details card. If your families prefer an envelope gift, one gentle line is the accepted way to say it:",
          "Never name an amount, and never make the gift sound required. Put the line after the RSVP instruction, not before it — guests decide about a gift after they know they are coming.",
          "That one line prevents the most awkward conversation in wedding planning, because nobody has to guess whether their invitation includes a guest.",
        ],
        quotes: [
          "Adults-only celebration:: We love your little ones, but our celebration will be adults only. Thank you for understanding, and we hope you enjoy a night out with us.",
          "Gifts and registry:: Your presence is the best gift. If you wish to honor us with a gift, a monetary gift in an envelope is deeply appreciated as we begin our life together.",
          "Plus-ones and reserved seats:: We have reserved seats for 2 guests. Please confirm only the names listed on your invitation.",
        ],
        bullets: [
          "Dress code::",
          "Black tie: \"Black tie requested.\"",
          "Formal: \"Formal attire requested.\"",
          "Cocktail: \"Cocktail attire.\"",
          "Semi-formal / dressy casual: \"Dressy casual — sundresses, slacks and button-downs welcome.\"",
          "Outdoor warning, said kindly: \"The ceremony is on grass — block heels or flats recommended.\"",
        ],
      },
      {
        heading: "What should I write in a wedding invitation message?",
        paragraphs: [
          "Keep it short: your names, the date and time, the venue, and the RSVP link in the same message. A text without a link is a text nobody answers, so the link goes in the first message, not a follow-up. Formal details like dress code fit in one short line at the end.",
          "The message is the envelope; the invitation behind the link carries the full wording, the map, the dress code and the RSVP. That is why the text itself can stay short. If you want the full mechanics of sending this way, see how to [send the invitation by text message](https://clickandlove.app/blog/how-to-send-text-message-invitations) to your whole guest list without printing a single card.",
        ],
        quotes: [
          "Short version for SMS:: \"You're invited to Emma and James's wedding on Saturday, June 12, 2027, at 4:30 p.m. at The Garden Pavilion. Dinner and dancing to follow. Confirm here: [your invitation link]. Formal attire.\"",
          "Warm version for WhatsApp:: \"We're getting married! Emma and James invite you to celebrate with us on Saturday, June 12, 2027, at 4:30 p.m. at The Garden Pavilion. Your presence is the best gift. Please confirm through the invitation link so we can save your seats: [your invitation link].\"",
          "Reminder version, two weeks before the reply deadline:: \"Hi! Emma and James here — a friendly reminder to confirm for our wedding on Saturday, June 12, 2027. It takes ten seconds here: [your invitation link]. We hope you can make it!\"",
        ],
      },
      {
        heading: "How far in advance should wedding invitations be sent out?",
        paragraphs: [
          "Send invitations six to eight weeks before the wedding, with an RSVP deadline three to four weeks before the day. That gives guests time to plan and gives you final numbers for the venue and caterer. Destination weddings need more room: send those three to four months ahead, after a save the date.",
          "A simple timeline that works for most couples:",
          "The reminder is where digital quietly wins. When you can [track RSVPs by text](https://clickandlove.app/blog/how-to-track-event-rsvps-via-sms), you see exactly who has confirmed and who has not, so the reminder goes only to the people who need it — instead of a group message that annoys the guests who already replied. And if a detail changes after sending — a new start time, a different venue — you edit the invitation and the link every guest already has shows the new information. Nothing to reprint, nothing to re-mail.",
        ],
        bullets: [
          "Save the date: six to twelve months before, as soon as the date and venue are set — earlier for destination weddings. Ours is $49 on its own, or included in the VIP plan.",
          "Invitations: six to eight weeks before the wedding. Digital invitations arrive the same day you send them, so there is no printing or mailing time to add.",
          "RSVP deadline: three to four weeks before, which leaves a buffer to chase late replies before final counts are due.",
          "Reminder: one friendly message about two weeks before the deadline, only to guests who have not replied.",
        ],
      },
    ],
    faqs: [
      {
        question: "What usually goes on a wedding invitation?",
        answer: "The hosts, the request line, the couple's names, the date and time, the venue, the reception line and how to reply. Dress code is the one optional line most couples add. Gift registry details never go on the invitation itself — they belong on the wedding website or a details card, where guests who want them will look.",
      },
      {
        question: "How do I create my wedding invitation?",
        answer: "Pick a tone first — classic, modern or casual — then copy the matching example above and swap in your names, date and venue. With Click & Love you pick a design, we build the invitation with your wording, music and RSVP, and you share one link by SMS or WhatsApp. Plans are Express $99, Assisted $199 and VIP $279.",
      },
      {
        question: "How do I invite guests to a wedding?",
        answer: "Send each guest the invitation with a clear way to reply and a deadline, six to eight weeks before the day. The format matters less than the reply path: a link guests can tap and confirm in seconds gets more answers than a card they have to mail back or a number they have to call.",
      },
      {
        question: "What is the difference between \"honor of your presence\" and \"pleasure of your company\"?",
        answer: "\"Request the honor of your presence\" is the traditional phrase when the ceremony is in a house of worship. \"Request the pleasure of your company\" is used for every other venue — ballrooms, gardens, restaurants. Modern invitations often skip both and say \"invite you to celebrate\" instead. All three are correct; the venue decides.",
      },
      {
        question: "Can you send wedding invitations by text message?",
        answer: "Yes. A text with your names, date, venue and an RSVP link reaches guests the same day, and replies come back to one panel instead of scattered calls. Many couples send the digital invitation to everyone and print a few paper copies as keepsakes for parents and grandparents.",
      },
      {
        question: "When should guests reply by?",
        answer: "Set the RSVP deadline three to four weeks before the wedding. That leaves time to follow up with guests who have not replied and to give the venue and caterer final numbers. Send one friendly reminder about two weeks before the deadline, only to guests still outstanding.",
      },
    ],
  },
  {
    slug: "textos-para-invitaciones-de-boda",
    image: "/blog/textos-invitaciones-boda.jpg",
    category: "Bodas",
    title: "Textos para Invitaciones de Boda: De lo Clásico a lo Moderno",
    description:
      "Textos para invitaciones de boda listos para copiar: clásicos, modernos, religiosos y cortos, con frases de vestimenta, regalos y confirmación.",
    datePublished: "2026-12-27",
    readMinutes: 10,
    lang: "es",
    landing: {
      href: "/wedding-invitations-los-angeles",
      label: "Invitaciones para boda",
    },
    intro: [
      "Un buen texto para invitaciones de boda lleva cinco datos claros: quién invita, los nombres de los novios, la fecha con la hora, el lugar y cómo confirmar. Encima va una frase corta que marque el tono, clásica, moderna o religiosa. Aquí tienes textos completos listos para copiar, más las frases difíciles: vestimenta, lluvia de sobres, pases por familia y boda sin niños. Si quieres ver cómo se ven dentro de [invitaciones para boda](https://clickandlove.app/wedding-invitations-los-angeles) digitales con sobre 3D y música, ahí están los demos en vivo.",
    ],
    sections: [
      {
        heading: "¿Cómo redactar una invitación para una boda?",
        paragraphs: [
          "Se redacta en orden: frase de apertura, quién invita, nombres de los novios, la invitación en sí, fecha y hora, lugar de la ceremonia, recepción y forma de confirmar. Cada dato en su línea y sin rodeos. Si el invitado entiende todo en diez segundos, el texto está bien escrito.",
          "El error más común es mezclar los datos con la frase bonita. La frase va arriba, corta, y los datos van abajo, claros. Cuando la fecha queda escondida dentro de un poema, la gente pregunta por mensaje lo que la invitación ya decía.",
          "El orden que funciona en casi todos los casos es este:",
        ],
        bullets: [
          "Frase de apertura: una línea, o una cita corta si la boda es religiosa.",
          "Quién invita: los padres, los novios, o los dos juntos.",
          "Nombres de los novios: como quieren que los recuerden, con apellidos o sin ellos.",
          "Fecha y hora: día de la semana, día, mes, año y hora exacta.",
          "Lugares: ceremonia y recepción por separado, aunque sean el mismo salón.",
          "Confirmación: cómo confirmar y hasta qué fecha.",
        ],
      },
      {
        heading: "¿Qué tono le va a tu boda?",
        paragraphs: [
          "El tono se elige por el tipo de ceremonia y por cómo habla la pareja, no por moda. Boda religiosa con misa pide texto clásico con los padres invitando. Boda civil en jardín aguanta texto moderno y directo. La tabla resume qué tono usar y con qué frase abrir cada uno.",
          "La prueba simple: lee el texto en voz alta. Si suena a ustedes, es el correcto. Si suena a otra pareja, cámbialo aunque se vea elegante.",
        ],
        table: {
          headers: ["Tono", "Cuándo usarlo", "Frase de apertura"],
          rows: [
            [
              "Clásico religioso",
              "Misa o ceremonia en iglesia, padres invitando",
              "Con la bendición de Dios y de nuestros padres",
            ],
            [
              "Clásico civil",
              "Ceremonia formal sin religión",
              "Tenemos el honor de invitarles",
            ],
            [
              "Moderno",
              "Jardín, salón o boda civil relajada",
              "Nos casamos, y queremos celebrarlo contigo",
            ],
            [
              "Corto y directo",
              "Invitación digital que se lee en el teléfono",
              "Aparta la fecha: nos casamos",
            ],
            [
              "Con humor suave",
              "Parejas que hablan así en la vida real",
              "Después de pensarlo mucho, dijimos que sí",
            ],
          ],
        },
      },
      {
        heading: "¿Qué frase bonita puedo poner en una invitación?",
        paragraphs: [
          "La frase bonita va en una sola línea y dice algo verdadero de la pareja, sin copiar poemas largos. Funciona mejor una frase corta y propia que una cita famosa que nadie lee completa. Aquí van opciones por tono, listas para copiar tal cual o ajustar con una palabra.",
          "Van por tono: primero las clásicas y emotivas, luego las modernas y cortas, y al final las de humor suave, solo si así hablan ustedes.",
          "Si ninguna suena a ustedes, escribe la tuya con un dato real: los años juntos, cómo se conocieron o una frase que se dicen siempre. Eso vale más que cualquier cita de internet.",
        ],
        quotes: [
          "Dos caminos se cruzan y desde hoy caminan juntos.",
          "El amor nos unió, y queremos compartirlo con quienes más queremos.",
          "Con gratitud en el corazón, comenzamos esta nueva etapa.",
          "Nos casamos. Solo faltas tú.",
          "Ya elegimos la fecha y el lugar. Ahora elige tu mejor sonrisa.",
          "Un sí, dos familias y una gran fiesta.",
          "Después de años de práctica, por fin lo hacemos oficial.",
          "Dijimos que sí. Ahora toca celebrar como se debe.",
        ],
      },
      {
        heading: "¿Cómo se escribe el texto clásico con los padres invitando?",
        paragraphs: [
          "En el texto clásico invitan los padres y los novios se nombran con apellidos. Se abre con la bendición o con el honor de invitar, y los datos van completos y formales. Es el formato de la boda religiosa y también sirve para una ceremonia civil elegante. Este es el ejemplo completo, listo para copiar:",
          "Si solo invitan los padres de un lado, o si un padre ya no vive, se ajusta la línea de quién invita sin cambiar el resto. Y si los novios pagan su boda, invitan ellos mismos con el texto moderno de la siguiente sección.",
        ],
        quotes: [
          "Con la bendición de Dios y de nuestros padres · Roberto Salinas y Carmen Vega, junto con Jorge Medina y Lucía Prado, tienen el honor de invitarles a la boda de sus hijos · Valeria Salinas Vega y Diego Medina Prado · que se celebrará el sábado 12 de junio de 2027 a las 5:00 de la tarde, en la Parroquia de San Miguel. Después de la ceremonia les esperamos en la recepción en el Salón Jardín Las Palmas. · Vestimenta formal. Por favor confirmen su asistencia antes del 12 de mayo.",
        ],
      },
      {
        heading: "¿Qué texto bíblico puedo usar para una invitación de boda?",
        paragraphs: [
          "Los textos bíblicos más usados en invitaciones son cortos y hablan del amor y de la unión. Se ponen como frase de apertura, arriba de los nombres, con la cita al final. Con una línea basta: el versículo completo casi nadie lo lee en una invitación. Estas son las opciones seguras y breves:",
          "Elige uno solo y déjalo respirar con espacio alrededor. Si la invitación es digital, el versículo puede ir en la primera pantalla, justo cuando se abre el sobre, y los datos completos aparecen al bajar.",
        ],
        quotes: [
          "Lo que Dios ha unido, que no lo separe el hombre. (Marcos 10:9)",
          "El amor es paciente, es bondadoso. (1 Corintios 13:4)",
          "Donde tú vayas, iré yo; donde tú vivas, viviré yo. (Rut 1:16)",
          "Y sobre todo, vístanse de amor, que es el vínculo perfecto. (Colosenses 3:14)",
          "El cordón de tres dobleces no se rompe pronto. (Eclesiastés 4:12)",
        ],
      },
      {
        heading: "¿Qué poner en una invitación de boda original?",
        paragraphs: [
          "Una invitación original pone un dato verdadero de la pareja donde otros ponen una frase genérica. Los años juntos, la ciudad donde se conocieron o una línea que solo ustedes dirían. Lo original no es el diseño raro: es que el texto no podría ser de otra pareja. Este es un ejemplo moderno y completo, y después uno corto, pensado para leerse en el teléfono:",
          "Si tu familia es mixta y parte de los invitados lee en inglés, la versión en inglés de estos textos está en la guía de [wedding invitation examples](https://clickandlove.app/blog/wedding-invitation-examples), con los mismos tonos. En una invitación digital bilingüe cada invitado lee en su idioma sin imprimir dos versiones.",
        ],
        quotes: [
          "Después de seis años, dos mudanzas y un perro, firmamos lo que ya sabíamos. · Valeria y Diego · Nos casamos el sábado 18 de septiembre de 2027 a las 4:30 de la tarde, en el Jardín Los Olivos. Ceremonia y fiesta en el mismo lugar. · Trae zapatos cómodos, que se baila hasta tarde. Confirma tu asistencia antes del 18 de agosto, por favor.",
          "Valeria + Diego · Sábado 18 de septiembre de 2027, 4:30 p. m. · Jardín Los Olivos · Guarden la fecha y las ganas de bailar.",
        ],
      },
      {
        heading: "¿Cómo se escriben vestimenta, regalos y pases sin sonar mal?",
        paragraphs: [
          "Se escriben cortos, positivos y al final de la invitación, nunca en la frase de apertura. La vestimenta se dice en dos palabras. El regalo se sugiere sin pedir monto. Los pases se dicen por familia, con el número exacto, para que nadie adivine. Estas son las frases listas para copiar:",
          "El truco está en el tono: cada frase explica el porqué o da las gracias. Así se lee como cuidado al invitado y no como orden.",
        ],
        bullets: [
          "Vestimenta formal: \"Vestimenta formal. Ellas de vestido largo, ellos de traje.\"",
          "Vestimenta de jardín: \"Vestimenta elegante de jardín. El pasto agradece tacón ancho.\"",
          "Colores reservados: \"El blanco es para la novia y el vino para la corte. Gracias por evitarlos.\"",
          "Lluvia de sobres: \"Tu presencia es nuestro mejor regalo. Si deseas tener un detalle con nosotros, tendremos lluvia de sobres.\"",
          "Mesa de regalos: \"Mesa de regalos en línea. El enlace está en la invitación digital.\"",
          "Pases por familia: \"Hemos reservado 2 lugares para tu familia. Por favor confirma quiénes asisten.\"",
          "Boda solo adultos: \"Celebración solo para adultos. Queremos que bailes sin preocuparte por nada.\"",
          "Fecha límite: \"Por favor confirma antes del 18 de agosto para guardar tu lugar.\"",
        ],
      },
      {
        heading: "¿Dónde puedo encontrar invitaciones de boda digitales?",
        paragraphs: [
          "Las invitaciones de boda digitales se encuentran en tres tipos de servicio: plantillas que armas tú, creadores gratuitos con diseño básico y servicios completos que arman la invitación contigo. La diferencia real no es el diseño: es si incluye confirmación de invitados, panel en vivo y ayuda cuando algo sale mal.",
          "Con una plantilla, el texto lo pegas tú y las confirmaciones te llegan sueltas por mensaje. Con un servicio completo, el invitado confirma desde el enlace, sin app y sin contraseña, y tú ves la lista en vivo con los pases de cada familia.",
          "En Click & Love el precio es fijo y único: Express $99, Assisted $199 y VIP $279, sin costo por invitado. El Save the Date viene incluido en el plan VIP. Los textos de esta guía se pueden pegar tal cual en cualquiera de los tres planes.",
        ],
      },
      {
        heading: "¿Qué mensaje poner para enviar una invitación?",
        paragraphs: [
          "El mensaje para enviar la invitación va corto, con los nombres, la fecha y el enlace, y pide la confirmación en la misma línea. Nada de párrafos largos: el detalle completo ya vive dentro de la invitación. Un mensaje claro se lee, se toca y se confirma en menos de un minuto. Este es el mensaje listo para copiar:",
          "Si el mensaje va por WhatsApp, el paso a paso completo está en la guía de [cómo mandar invitaciones por WhatsApp](https://clickandlove.app/blog/como-mandar-invitaciones-por-whatsapp), sin crear grupos molestos y con recordatorio solo para los que faltan.",
        ],
        quotes: [
          "Hola, soy Valeria. Diego y yo nos casamos el sábado 18 de septiembre de 2027 y queremos que nos acompañes. Aquí está tu invitación con todos los detalles y el botón para confirmar: [enlace]. Por favor confirma antes del 18 de agosto. ¡Te esperamos!",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Qué debe llevar el texto de una invitación de boda?",
        answer:
          "Cinco datos: quién invita, nombres de los novios, fecha y hora, lugar de la ceremonia y recepción, y cómo y hasta cuándo confirmar. Encima va una frase corta de apertura que marque el tono.",
      },
      {
        question: "¿Quién invita en el texto, los padres o los novios?",
        answer:
          "En la boda clásica o religiosa invitan los padres y los novios van con apellidos. En la boda moderna invitan los novios con su nombre de pila. Las dos formas están bien si coinciden con el tono de la ceremonia.",
      },
      {
        question: "¿Puedo poner la invitación en español y en inglés?",
        answer:
          "Sí. En una invitación digital bilingüe cada invitado lee en su idioma desde el mismo enlace, sin imprimir dos versiones. Los textos de esta guía se adaptan línea por línea al inglés.",
      },
      {
        question: "¿Cómo digo que es boda sin niños sin ofender?",
        answer:
          "Con una frase corta y positiva al final: \"Celebración solo para adultos. Queremos que bailes sin preocuparte por nada.\" Y suma los pases exactos por familia para que no haya dudas.",
      },
      {
        question: "¿Cuánto cuesta una invitación de boda digital con estos textos?",
        answer:
          "En Click & Love es un pago único: Express $99, Assisted $199 y VIP $279, sin costo por invitado. El Save the Date viene incluido en el plan VIP.",
      },
      {
        question: "¿Con cuánta anticipación se manda el texto de la invitación?",
        answer:
          "La invitación se manda de 2 a 3 meses antes de la boda, y la confirmación se pide 3 o 4 semanas antes del evento. Si hay invitados que viajan, el Save the Date sale antes, de 6 a 8 meses.",
      },
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getBlogSlugs(): string[] {
  return BLOG_POSTS.map((p) => p.slug);
}

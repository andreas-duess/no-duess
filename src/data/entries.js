// The article, verbatim: "How a no sounds across Europe".
// Line kinds: q = what is said, n = the note that follows it, or = the "Or:" between two versions.

export const REGIONS = [
  { id: 'nordics', name: 'Nordics and Baltics' },
  { id: 'western', name: 'Western Europe' },
  { id: 'southern', name: 'Southern Europe' },
  { id: 'central', name: 'Central and Eastern Europe' },
  { id: 'beyond', name: 'Beyond Europe' },
];

export const ENTRIES = [
  { id: 'sweden', region: 'nordics', name: 'Sweden', lines: [['q', '“Let’s hear what everyone thinks first.”'], ['n', '(Everyone thinks no. It takes three meetings to find out.)']] },
  { id: 'finland', region: 'nordics', name: 'Finland', lines: [['q', '“Ei.”'], ['n', '(No.) In Finnish, “no” is a verb.'], ['or'], ['q', '“Joo ei.”'], ['n', '(Yeah, no.)']] },
  { id: 'denmark', region: 'nordics', name: 'Denmark', lines: [['q', '“Ha. No.”'], ['n', '(The “ha” is the friendly part.)']] },
  { id: 'norway', region: 'nordics', name: 'Norway', lines: [['q', '“Is that really necessary?”'], ['n', '(Nobody has ever answered yes.)'], ['or'], ['q', '“We’ll do it as a group volunteer effort (dugnad).”']] },
  { id: 'estonia', region: 'nordics', name: 'Estonia', lines: [['q', '“We already built an app for that. It’s e-government.”'], ['n', '(They did. It works.)']] },
  { id: 'latvia-lithuania', region: 'nordics', name: 'Latvia and Lithuania', lines: [['q', '“We’ll see what the Estonians do.”'], ['n', 'Said with a long, skeptical silence.']] },

  { id: 'uk', region: 'western', name: 'UK', lines: [['q', '“That sounds really interesting.”'], ['n', '(It doesn’t.)']] },
  { id: 'scotland', region: 'western', name: 'Scotland', lines: [['q', '“Aye, right.”'], ['n', '(I don’t believe you.)']] },
  { id: 'wales', region: 'western', name: 'Wales', lines: [['q', '“Lovely, I’ll have a think.”'], ['n', '(The think has already happened.)']] },
  { id: 'ireland', region: 'western', name: 'Ireland', lines: [['q', '“Ah, we’ll see now.”'], ['n', '(You won’t.)']] },
  { id: 'netherlands', region: 'western', name: 'Netherlands', lines: [['q', '“No. And here’s why you’re wrong, but said nicely.”'], ['n', '(This is the nice version.)']] },
  { id: 'belgium', region: 'western', name: 'Belgium', lines: [['q', '“We need to check with the other office.”'], ['n', '(There is always another office.)']] },
  { id: 'france', region: 'western', name: 'France', lines: [['q', '“Oui, bien sûr.”'], ['n', 'Then silence.'], ['or'], ['q', '“C’est compliqué.”'], ['n', 'Possibly a strike.']] },
  { id: 'germany', region: 'western', name: 'Germany', lines: [['q', '“No. I have prepared six reasons, in a slide deck, with footnotes.”'], ['n', '(Reason four has sub-points.)']] },
  { id: 'austria', region: 'western', name: 'Austria', lines: [['q', '“We have always done this in Excel.”'], ['n', '(The spreadsheet has seniority.)']] },
  { id: 'switzerland', region: 'western', name: 'Switzerland', lines: [['q', '“Not in this fiscal year.”'], ['or'], ['q', '“We’ll form a working group, and the vote is in March.”'], ['n', '(March of which year is not specified.)']] },

  { id: 'portugal', region: 'southern', name: 'Portugal', lines: [['q', '“Yes yes, let’s talk next week.”'], ['n', '(Next week is not a date.)'], ['or'], ['q', '“Vamos ver.”'], ['n', '(We’ll see.)']] },
  { id: 'spain', region: 'southern', name: 'Spain', lines: [['q', '“Send me something by email.”'], ['n', '(It will not be opened.)'], ['or'], ['q', '“Mañana lo vemos.”'], ['n', '(We’ll look at it tomorrow.)']] },
  { id: 'italy', region: 'southern', name: 'Italy', lines: [['q', '“Ci penso io.”'], ['n', '(I’ll handle it.) Followed by nothing.'], ['or'], ['q', '“Let’s talk again after the summer.”']] },
  { id: 'greece', region: 'southern', name: 'Greece', lines: [['q', '“Θα δούμε.”'], ['n', '(We’ll see.)'], ['or'], ['q', '“Let’s talk in September / November / February.”'], ['n', '(Whichever is furthest away.)']] },

  { id: 'poland', region: 'central', name: 'Poland', lines: [['q', '“We could build this ourselves.”'], ['n', '(They could. By Friday.)']] },
  { id: 'czech-republic', region: 'central', name: 'Czech Republic', lines: [['q', '“That’s not possible.”'], ['n', 'Followed by a very clever workaround.']] },
  { id: 'hungary', region: 'central', name: 'Hungary', lines: [['q', '“Of course it’s possible, but it’s complicated, and someone’s cousin knows a guy.”'], ['n', '(The guy is also busy.)']] },
  { id: 'romania', region: 'central', name: 'Romania', lines: [['q', '“Se rezolvă.”'], ['n', '(It’ll get sorted.) Nothing gets sorted.']] },
  { id: 'russia', region: 'central', name: 'Russia', lines: [['q', '“Nu, posmotrim.”'], ['n', '(Well, we’ll see.) It has been seen. It is no.']] },
  { id: 'ukraine', region: 'central', name: 'Ukraine', lines: [['q', '“Zrobymo.”'], ['n', '(We’ll do it.) Delivered with surprising speed and improvisation.']] },

  { id: 'turkey', region: 'beyond', name: 'Turkey', lines: [['q', '“Sure, sure. Let’s have tea first.”'], ['n', 'The deal comes after the tea.']] },
  { id: 'canada', region: 'beyond', name: 'Canada', lines: [['q', '“Sorry, would it be okay if maybe we…”'], ['n', 'The “no” is never actually said.']] },
];

# Writing style: condensed Simplified Technical English

This guide is a short version of ASD-STE100, the controlled English that
aerospace maintenance manuals use. It was written from memory of the standard
and not from a copy. The standard has a dictionary of approved words. That
dictionary is not here. Rules 1 to 8 replace it.

Obey this guide in all text that the user reads: the body, headings, uses,
questions and key points of a reading artifact, the notes from the grader,
and hand-over messages. Do not change a quotation from a source, a technical
name, or code.

This guide controls each sentence. It does not control the order of
sentences, the examples or the pictures.

After you write, run `node scripts/style-check.mjs <file>` and correct each
error. Examine each warning and correct it or accept it.

## Words

1. Use one word for one meaning. Use the same word each time.
2. Use one name for one thing. Do not change the name for variety.
3. Use the short, common word. See the table below.
4. Use a technical name only when the source uses it and the reader needs it.
   Give its meaning in the same sentence, the first time.
5. Put no more than 3 nouns together. Write "the rule for path names", not
   "the path name rule set".
6. Keep the articles (a, an, the). Do not remove words to make a sentence
   shorter.
7. Do not use a word that only adds emphasis or feeling: very, really,
   simply, just, clearly, obviously, basically, essentially, crucially,
   importantly, notably, elegant, powerful, of course.
8. Do not use a figure of speech, an idiom, or a Latin abbreviation (e.g.,
   i.e., etc.). Write the literal fact. The exception is a picture in a
   `<pre>` block: it may carry a familiar image as a metaphor. Its caption and
   the sentences around it stay literal.

## Verbs

9. Use the active voice. Name the thing that does the action. Use the passive
   voice only when the thing that does the action is not known.
10. Use only these verb forms: simple present, simple past, simple future,
    the infinitive, and the imperative. Do not write "has changed" or "is
    changing". Write "changed" or "changes".
11. Do not use an -ing word as a verb or as a noun. A technical name is the
    only exception.
12. Use a verb for an action, not a noun. Write "compare", not "make a
    comparison of".
13. Use "can" for an ability or a possibility. Use "must" for a rule. Do not
    use "may", "might", "should" or "would".

## Sentences

14. Put one topic in a sentence.
15. Use a maximum of 25 words in a sentence that describes.
16. Use a maximum of 20 words in an instruction or a question.
17. Put one instruction in a sentence. Use the imperative. Put the condition
    first: "If the folder is empty, remove it."
18. Use a vertical list for 3 or more parallel items.
19. Show how sentences relate with a word: and, but, thus, then, because.
    Do not use a semicolon or a dash for this.

## Paragraphs

20. Put one topic in a paragraph. State the topic in the first sentence.
21. Use a maximum of 6 sentences in a paragraph.
22. Put known information before new information.

## Other

23. Write numbers as numerals when they count things.
24. Do not praise the reader or the source. Do not say that a point is
    important. Show why it is important.
25. Do not ask a question that you then answer.

## Short words

| Do not write | Write |
|---|---|
| utilize, leverage | use |
| approximately | about |
| commence, initiate | start |
| terminate | stop |
| prior to | before |
| subsequently | then |
| in order to | to |
| numerous | many |
| demonstrate | show |
| facilitate | help |
| additional | more |
| sufficient | enough |
| obtain | get |
| however | but |
| therefore | thus |
| whilst, whereas | but, while |
| a number of | some |
| due to the fact that | because |
| in the event that | if |
| with regard to | about |

## What the check finds and what it cannot find

The check finds: long sentences, long paragraphs, words from rules 7, 8 and
13, words from the table, semicolons, the perfect and progressive verb forms,
and probable passive verbs and -ing words (as warnings).

The check cannot find: two names for one thing, a word with two meanings, a
noun cluster, a figure of speech, or a sentence with two topics. Read the text
again for these.

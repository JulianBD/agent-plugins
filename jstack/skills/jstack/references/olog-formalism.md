# Olog formalism (Spivak & Kent, arXiv:1102.1889 — "Ologs: a categorical framework for knowledge representation")

An **ontology log (olog)** represents a body of knowledge as a category-like
diagram. A basic olog **is a category in which each object and arrow has been
labeled by English text** (L276). Three ingredients:

## Types (boxes)

A type is an **abstract concept, a distinction the author has made** (L280),
represented as a box containing a *singular indefinite noun phrase*.

**Types are intentional, not extensional** (L283 fn): the label describes the
intention; "a man" does not denote one man nor the set of men as such — the
*extension* appears only in instance data (§3). Never treat a box as a set of
things when composing cards; treat it as a classification under which
documented instances appear.

The paper's **Rules 1.1** (types, L323-327):
1. The text begins with "a" or "an";
2. It refers to a distinction made and recognizable by the author;
3. It refers to a distinction for which instances can be documented;
4. It does not end in a punctuation mark;
5. It declares all variables in a compound structure
   (e.g. "a pair (m,w) where m is a man and w is a woman").

Conversions required by the rules (§1.1):
- Mass nouns → choose a unit of measure: "water" → "a liter of water" (L292-294).
- Proper nouns → "a thing classified as X": "John" → "a thing classified as
  John" (L296-297). This keeps types subdividable ("John in 2008" as a
  subclass, L303-306).
- Apparent singletons → expressions or ranges: "104" → "a number between
  103.95 and 104.05", or "an expression of 104" (L309-311).

## Aspects (arrows)

An aspect of a thing is **a way of viewing it, a particular way in which it can
be regarded or measured** (L330). Represented as an arrow A → B where B is the
set of possible "answers"/results.

An aspect **is a functional relationship**: each instance of the source type
gives rise to exactly one instance of the target type (L333). Two dot rules:
each arrow emanates from a dot in X to a dot in Y; each dot in X has precisely
one outgoing arrow (L337-339).

The paper's **Rules 1.2** (aspects, L397-402):
1. The arrow text begins with a verb;
2. Source-box text + arrow text + target-box text reads as an English sentence;
3. It refers to a functional dependence: each instance of the source type gives
   rise to a specific instance of the target type.

**Invalid aspects** (L341-348): "a person →(has) a child" fails functionality.
Fixes: reword until functional ("has as inner child"), or retype the target
("a father has a set of children"), or represent the relation as a new type R
with projection arrows, R ⊆ A₁×⋯×Aₙ (L379-396).

**Reading**: an arrow X →f Y reads "X f Y". A path is read by inserting "which"
after each intermediate box (L360-366). Composite/short arrows may use variable
nicknames (x, y as projections, L352-356).

## Facts (commutative diagrams)

A **fact** declares two paths through an olog to be equivalent (L406-408): a
*commutative diagram* is a graph with declared path equivalences (L413-414).
Path equivalences exist in categories but not graphs — "it is such path
equivalences … that make category theory so powerful" (L406-407).

Canonical example: "has as parents, then w" ≡ "has as mother" — a woman parent
is a mother (L410-416). The declaration is a commitment enforced at the
instance level: for every instance of the source, both paths must give the same
answer (L514-521).

## Instances

Instance data on an olog C is **a functor I: C → Set** (Definition 3.1,
L555-566): a set I(x) per type, a function I(f) per aspect, and an equality
I(f₁);…;I(fₙ) = I(f'₁);…;I(f'ₘ) per declared fact. Every olog is thereby a
database schema (types = tables, outgoing aspects = columns, facts = data
constraints, L509-512).

## Why ologs here

- Each skill of jstack is an aspect: an arrow with typed wires, and a sentence that reads with its boxes. `signature.json` is the olog.
- 2 skills compose when the type that the first gives is the type that the second takes. `scripts/compose.mjs` checks each workflow.
- A fact is a pair of paths that must agree: `show` after `show` is `show`. The facts of jstack are in `signature.json`, and the test of the tool runs the ones that a program can run.
- A relation that is not a function is a box of its own. An ask joins a run and the person. A row joins a statement and its place.
- A type is a label for a distinction, not a set of things. A `ProvedCandidate` is a candidate that the tool proved. The instance is the folder of the run.

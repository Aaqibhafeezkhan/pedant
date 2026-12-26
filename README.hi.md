# pedant

[English](README.md) · **हिन्दी**

एक ऐसा CLI और TypeScript लाइब्रेरी जिसमें कोई runtime dependency नहीं है, जो AI agent के instruction files और prompts को lint करता है।

Pedant Markdown instructions में अधूरे placeholders, परस्पर विरोधी या अस्पष्ट निर्देश, संरचना संबंधी समस्याएँ और गलती से शामिल हुए secrets ढूँढता है। यह terminal में चल सकता है या TypeScript लाइब्रेरी के रूप में embed किया जा सकता है। इसका contributor workflow rule registry और documentation तैयार करता है, ताकि पहली बार योगदान देने वाले एक बार में एक rule पर ध्यान दे सकें।

## Install (इंस्टॉल करें)

Package के npm पर प्रकाशित होने के बाद CLI को globally इंस्टॉल करें:

```sh
npm install -g pedant
pedant check
```

पहले npm publication तक, source checkout से Pedant बनाकर चलाएँ:

```sh
git clone https://github.com/Aaqibhafeezkhan/pedant.git
cd pedant
npm ci
npm run build
node dist/cli.js check examples/AGENTS.bad.md
```

## Quickstart (त्वरित शुरुआत)

जानबूझकर समस्याग्रस्त बनाए गए example पर Pedant चलाएँ:

```sh
node dist/cli.js check examples/AGENTS.bad.md
```

Example output:

```text
examples/AGENTS.bad.md:1:1 warn empty-section Section "Intentionally problematic instructions" has no content.
examples/AGENTS.bad.md:1:1 warn excessive-length Document is approximately 4321 tokens; limit is 4000.
examples/AGENTS.bad.md:1:1 warn missing-title Document has no level-one heading.
examples/AGENTS.bad.md:3:1 warn empty-section Section "Empty section" has no content.
examples/AGENTS.bad.md:7:1 warn heading-skip-level Heading level 4 skips a level after line 5.
examples/AGENTS.bad.md:10:1 error contradictory-always-never Conflicts with the always instruction on line 9.
examples/AGENTS.bad.md:12:1 warn duplicate-instruction Duplicate instruction first listed on line 11.
examples/AGENTS.bad.md:13:17 warn vague-instruction Instruction contains vague phrase "if possible".
examples/AGENTS.bad.md:14:12 warn vague-instruction Instruction contains vague phrase "as needed".
examples/AGENTS.bad.md:16:5 error unresolved-template-variable Unresolved template variable or placeholder.
examples/AGENTS.bad.md:16:15 error unresolved-template-variable Unresolved template variable or placeholder.
examples/AGENTS.bad.md:16:27 error unresolved-template-variable Unresolved template variable or placeholder.
examples/AGENTS.bad.md:16:46 error unresolved-template-variable Unresolved template variable or placeholder.
examples/AGENTS.bad.md:18:1 error hardcoded-secret Possible hardcoded secret detected; value hidden.
examples/AGENTS.bad.md:20:1 warn leftover-todo Unfinished work marker TODO remains.
examples/AGENTS.bad.md:22:32 warn shouting-overuse Document uses 15 uppercase words; limit is 8.
examples/AGENTS.bad.md:24:1 error broken-relative-link Relative link target "missing-guide.md" does not exist.
7 error(s), 10 warning(s)
```

## Configuration (कॉन्फ़िगरेशन)

`pedant init` से `pedant.config.json` बनाएँ, फिर rule severity और path selection को customize करें:

```json
{
  "rules": {
    "hardcoded-secret": "error",
    "vague-instruction": "warn",
    "missing-title": "off"
  },
  "include": ["AGENTS.md", "prompts"],
  "ignore": ["vendor", "generated"]
}
```

## Rules (नियम)

- [unresolved-template-variable](docs/rules/unresolved-template-variable.md)
- [duplicate-instruction](docs/rules/duplicate-instruction.md)
- [empty-section](docs/rules/empty-section.md)
- [excessive-length](docs/rules/excessive-length.md)
- [shouting-overuse](docs/rules/shouting-overuse.md)
- [contradictory-always-never](docs/rules/contradictory-always-never.md)
- [vague-instruction](docs/rules/vague-instruction.md)
- [hardcoded-secret](docs/rules/hardcoded-secret.md)
- [missing-title](docs/rules/missing-title.md)
- [heading-skip-level](docs/rules/heading-skip-level.md)
- [leftover-todo](docs/rules/leftover-todo.md)
- [broken-relative-link](docs/rules/broken-relative-link.md)

## Contribute (योगदान करें)

Live, open और unassigned contributor queues में काम ढूँढें:

- [Good first issues](https://github.com/Aaqibhafeezkhan/pedant/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3A%22good+first+issue%22)
- [Help wanted](https://github.com/Aaqibhafeezkhan/pedant/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3A%22help+wanted%22)
- [All open unassigned issues](https://github.com/Aaqibhafeezkhan/pedant/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee)

1. `npm run new-rule -- rule-id` चलाएँ या किसी मौजूदा rule को edit करें।
2. `npm run check` चलाएँ और पूरा diff देखें।
3. [contribution guide](CONTRIBUTING.md) और [rule-writing walkthrough](docs/writing-a-rule.md) का उपयोग करके pull request खोलें।

## Project status (परियोजना की स्थिति)

Source code version 0.1.0 पर है। npm publication और पहला GitHub release maintainer के manual कदम हैं और इस repository द्वारा नहीं किए जाते। प्रकाशित करने से पहले maintainer को यह सुनिश्चित करना होगा कि `pedant` package name उनके लिए उपलब्ध है। तब तक ऊपर दिया गया source-checkout setup उपयोग करें। बारह प्रारंभिक rules, CLI, लाइब्रेरी, contributor tooling और local `npm run check` quality gate शामिल हैं। Community issue drafts `docs/seed-issues/` के अंतर्गत उपलब्ध हैं।

## License (लाइसेंस)

MIT. Copyright 2026 Aaqibhafeez Khan.

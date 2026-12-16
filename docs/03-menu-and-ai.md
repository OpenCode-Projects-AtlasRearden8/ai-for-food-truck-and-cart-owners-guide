# Menu Descriptions With AI as a Drafting Buddy

## The menu is a short, honest sign

A menu board has one job: help a hungry person decide in a few seconds. That means readable prices, dish names people recognize, and descriptions that are true. It also means saying enough about ingredients that someone with a food allergy or a dietary preference can ask you a useful question.

AI is good at the part where many of us freeze: turning a list of facts into one warm sentence. It is bad at knowing what is in your food, what it costs, or what your local health department requires you to say. So the method in this chapter keeps the facts on your side of the table.

> **Plain note:** This chapter is writing and layout help, not food-safety, labeling, or legal advice. Rules about allergen statements, consumer advisories, and menu claims vary. Ask your local health department or a qualified professional what your menu must say, and never let an AI tool supply that information for you.

## Start with a fact card for each dish

Before you open a chat window, write down the facts for one dish. This takes two minutes and saves twenty. A fact card has six parts:

1. **Dish name** as you want it on the board.
2. **What is in it**, including the ingredients people often ask about: dairy, egg, wheat, soy, nuts, sesame, fish, shellfish. Read this from your actual recipe, not from memory.
3. **How it is made**, in a few words: grilled, griddled, smoked, fried, mixed to order, served cold.
4. **What comes with it**, such as a side, a sauce, or a drink, and the portion size if it matters.
5. **Price.**
6. **One true thing that makes it yours.** A family recipe, a local supplier, a method you are proud of. If you do not have one, leave this part out. "Made with care" is not a fact.

Here is an example for a made-up cart called Mira's Corner Cart:

> **Fact card — Birria tacos**
> Name: Birria Tacos
> What is in it: shredded beef braised with dried chiles, corn tortillas, white onion, cilantro, lime. The consommé served on the side is the same braising broth. No cheese, no dairy in this version.
> How it is made: tortillas dipped in the braising fat and griddled; beef and onion added after.
> Comes with: 3 tacos per order, consommé on the side.
> Price: $12.
> True thing: the chile blend is my grandmother's, and I make it every Sunday.

Notice the line about cheese and dairy. If your recipe did include cheese, this is where you would write it down, and it is also the kind of detail that changes what you tell customers who ask about dairy. That pause is the whole method. If you are not sure whether an item contains an allergen, check your recipe and ask your health department how to handle it. Do not hand the question to a chatbot and hope.

## The prompt formula

A good menu-writing prompt has five parts:

- **Role:** what kind of writing help you want.
- **Facts:** the fact card, pasted in full.
- **Format:** how many options, how long, what tone.
- **Limits:** what the AI must not add or change.
- **Fallback:** what to do when a fact is missing.

Here is a copy-ready prompt for a menu board:

```text
You are helping me write menu-board descriptions for a small food cart.
Use only the facts in the fact card below. Do not add ingredients, health
claims, origin stories, prices, allergen statements, or anything else that
is not in the card.

Fact card:
[paste your fact card here]

Write 3 options. Each must be under 18 words, plain and warm, with no
exclamation marks. Put the dish name first. If a fact I asked for is
missing, leave it out instead of guessing. Do not use the words
"artisanal", "elevated", "mouthwatering", or "taste sensation".
```

That last line is a small trick. Banning a few tired words pushes the output toward plain language. Change the banned words to whatever annoys you.

The AI might return:

- **Birria Tacos** — Shredded beef braised with dried chiles, griddled corn tortillas, onion, cilantro, lime, and consommé for dipping. 3 per order.
- **Birria Tacos** — Slow-braised beef and dried chiles on griddled corn tortillas, with onion, cilantro, lime, and consommé on the side. 3 per order.
- **Birria Tacos** — Three griddled corn tortillas filled with chile-braised beef, topped with onion and cilantro, served with lime and consommé.

The second one is probably too long for a board at a glance, and "slow-braised" might be true or might not. The first is accurate to the card, though it is still long. A good edit shortens it:

**Birria Tacos** — Chile-braised beef, griddled corn tortillas, onion, cilantro, lime, consommé for dipping. 3 per order. **$12**

The edited version is not something the AI produced on its own. It is the AI's draft checked against the card and tightened by you. That is the right division of labor.

## Three prompts you will reuse

### Prompt 1: A short board line

Use the formula above with a limit of 12 to 18 words. This is your everyday version.

### Prompt 2: A counter card or special sheet

When you have a little more room, ask for a short paragraph of 30 to 45 words. Keep the same limits.

```text
Using only the facts in this fact card, draft a 35-word description for a
counter card. Warm, plain, one short paragraph. Do not add ingredients,
claims, prices, or allergen statements that are not in the card. Do not
mention health, freshness, or where the beef comes from. If something is
missing, leave it out.
[paste fact card]
```

### Prompt 3: Make it shorter

When a description is accurate but too long, ask for cuts rather than a rewrite:

```text
Here is a menu description. Cut it to 12 words or fewer without adding
any new facts. Keep the dish name. Remove adjectives before removing
ingredients. Return 2 versions.
[paste description]
```

A fourth prompt is handy when you are stuck: "Ask me up to four questions about this dish that would help you write a better description, and do not write the description until I answer." The AI will often ask about portion, preparation, or what makes the dish different, which improves your fact card.

## What AI must never decide for you

Keep this list where you write menus. If an output contains any of these and you did not supply the fact, delete it and check your source.

- **Allergen information.** "Gluten-free," "dairy-free," "nut-free," "contains no soy." Your recipe and your local health department decide this, not a language model.
- **Health and nutrition claims.** "Healthy," "low-calorie," "high-protein," "detox," "immune-boosting," "keto," "diabetic-friendly." These are regulated or risky phrases, and they can be wrong. Describe the food instead.
- **Origin and sourcing stories.** "Locally sourced," "grass-fed," "family farm," "imported from Oaxaca." Only say it if it is true and you can show it.
- **Prices and portion counts.** AI can reformat your numbers, but check every number against your own price list before printing.
- **Required statements and advisories.** Ask your health department what your menu must disclose and how. Do not ask a chatbot.
- **Legal or permit claims.** "Health department approved" belongs in a filing cabinet, not on a taco board.

A simple rule for the whole menu: if a customer asked "how do you know?", you should have an answer that is not "the robot said so."

## Editing checklist before anything is printed

Read every line against the fact card and tick these off:

- [ ] Every ingredient in the description is in the recipe.
- [ ] Nothing is described as "fresh," "local," "healthy," or "homemade" unless it is true and you are comfortable standing behind it.
- [ ] The price matches the price list, including any size or add-on.
- [ ] The portion count is right.
- [ ] There is no allergen or dietary statement that came from AI.
- [ ] The wording sounds like you when you read it out loud.
- [ ] The dish name matches what staff or friends call it and what you say at the window.
- [ ] Any required statement from your local health department is present and correctly worded.

The [menu board worksheet](../site/printables/menu-board-worksheet.html) follows this chapter. It has a fact card section at the top and a board layout grid below, so you can write the facts before you write the poetry.

## Menu board layout for a small cart

A board at a cart is read from a few feet away, often by someone holding a toddler or deciding between you and the stall next door. Make it easy.

**Keep the list short.** Five to seven main items is plenty for a first board. If you sell more, group them: Tacos, Sides, Drinks. A separate small card can handle the rotating special.

**Put the name first and big.** The customer scans for "Birria Tacos," then reads the description only if they are interested. Prices should be at least as tall as the description text and lined up in one column so people can find them.

**Use one column if you can.** Two columns of small text on a cart board are harder to read than a single clean list.

**Choose contrast over decoration.** Dark text on a light background or light text on a dark background, not mid-tone on mid-tone. Avoid script fonts for descriptions. A plain sans-serif at a readable size beats a pretty font nobody can parse.

**Write one adjective per item at most.** "Crispy," "spicy," "cold" can help. Three adjectives in a row sound like an advertisement and crowd the board.

**Leave breathing room.** Margins around the edge and space between items make the board look calm and help people read faster. A full board feels expensive and stressful.

**Test it where it will hang.** Print a draft at the real size, tape it up at the cart, and stand where a customer would stand. Can you read it without leaning in? Can a friend find the price in under five seconds? Ask one regular to look at it and tell you what they would order.

**Update all versions at once.** When a price or item changes, change the paper board, the counter card, the online menu, and the caption that mentions it. A mismatch between the board and what you charge is the kind of small annoyance that makes a customer distrust everything else.

**Keep a spare.** Once a board is final, take a clear photo of it and keep a printed spare in the cart. If something spills or the wind takes it, you are not rewriting a menu at the window.

## A note on using AI for a whole menu at once

It is tempting to paste your entire menu and ask for a full rewrite. Don't start there. Do one or two dishes at a time with their own fact cards. You will get better descriptions, catch errors faster, and notice when the AI repeats the same phrasing across every item. Once you have a set you like, you can ask it to check consistency: "These descriptions are final. Point out any dish where the format or tone differs from the others. Do not rewrite them." That keeps your voice and uses the tool for a quick proofread.

Next: [Prep schedules that fit a one-person cart](04-prep-schedules.md), or go back to [Start Here](01-start-here.md).

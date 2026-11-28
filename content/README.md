# Editing the course

All the course text lives in this folder. You can change it without touching
any code: edit a file on GitHub (click the file, then the pencil icon), save,
and the site updates on its next deploy.

## The course outline: `course.json`

Lists the modules in order. Each module has a list of lesson names. A lesson
name must match a file in `lessons/` (without `.json`). Reordering the names
reorders the course.

## A lesson: `lessons/<name>.json`

```json
{
  "title": "Find your idea",
  "summary": "One line shown on the progress page.",
  "placeholder": true,
  "free": true,
  "steps": [ ... ]
}
```

- Remove `"placeholder": true` once you've written your real text. It hides
  the yellow "Placeholder" badge.
- `"free": true` means the lesson stays open to everyone once paid access is
  switched on later. Lessons without it will need a paid account.

Each step is one screen. There are three kinds:

**Reading**
```json
{ "id": "intro", "type": "read", "title": "Welcome", "body": "First paragraph.\n\nSecond paragraph." }
```
Use `\n\n` (or a blank line inside the text) to start a new paragraph.

**Written answer**
```json
{ "id": "skills", "type": "text", "prompt": "What are you good at?", "hint": "Optional help text", "placeholder": "Optional example in the box" }
```

**Pick one option**
```json
{ "id": "time", "type": "choice", "prompt": "How much time do you have?", "options": ["A little", "A lot"] }
```

Add `"optional": true` to a question to let learners skip it.

## Rules to keep in mind

- Every step's `id` must be different within its lesson. Learners' saved
  answers are linked to it, so **don't change an `id` after people have
  started**, or their answer to that step will no longer show. Changing the
  wording is fine.
- Likewise, don't rename a lesson file after launch; add a new one instead.
- JSON is picky: text goes in "double quotes", and items are separated by
  commas, with no comma after the last one. If something is off, the site
  shows an error naming the file.

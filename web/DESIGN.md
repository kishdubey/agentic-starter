# Web design

The starter page gives developers one action for confirming a deployment responds. The title sits above a single left-aligned service panel. Status feedback appears inside the panel beside the action and is announced to assistive technology.

- Use Tailwind's system sans-serif stack, slate text and backgrounds, and blue for the health action and its focus indicator.
- Compose responsive layouts from Tailwind defaults. Keep headings balanced and body text readable at narrow widths.
- Build interactive components on Base UI and place reusable controls in `src/components/ui`. Use `cn` to compose and override their Tailwind classes.
- Keep status feedback in place and reserve space for it. The health check reports failures and lets the user retry.

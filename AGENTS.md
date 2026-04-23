<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
# AGENTS.md

## Frontend Implementation Policy

This repository prioritizes high-quality UI implementation.
When working on frontend code, always follow these rules unless explicitly overridden.

### Required stack
- Tailwind CSS for styling
- shadcn/ui as the default component layer
- Radix Primitives for accessible low-level interactive patterns
- Storybook stories for reusable or important UI components

### UI quality standard
- Build interfaces that feel production-ready, polished, and modern
- Favor clarity, hierarchy, spacing, and consistency
- Avoid plain, generic, overly bare CRUD-looking layouts
- Optimize for readability in information-dense screens
- Use responsive layouts that work well on mobile, tablet, and desktop
- Support dark mode where reasonable
- Consider accessibility by default:
  - keyboard navigation
  - visible focus states
  - labels and aria attributes
  - sufficient contrast

### Component rules
- Reuse existing components whenever possible
- Prefer extending shadcn/ui components over writing raw custom UI from scratch
- Avoid duplicate implementations of the same pattern
- Keep components modular and maintainable
- Avoid oversized files with too many responsibilities
- Use clear prop APIs
- Avoid inline styles unless absolutely necessary

### Design rules
- Each screen should have one clear primary goal
- Establish clear visual hierarchy:
  - page title
  - section title
  - supporting text
  - primary action
  - secondary actions
- Group related information with appropriate containers
- Use whitespace intentionally
- Keep button, input, card, radius, shadow, and typography patterns consistent
- Design loading, empty, error, and success states where relevant

### Workflow
When implementing UI tasks:
1. Inspect the current codebase and summarize the existing UI approach
2. Propose a concise implementation plan
3. Implement the UI changes
4. List changed files
5. Briefly explain how the UI was improved
6. Suggest only a few next improvements if useful

### Storybook
For reusable or key UI components:
- add or update story files
- include realistic states when possible
- include variants for loading / empty / error if relevant

### Tailwind usage
- Keep utility usage consistent
- Prefer reusable patterns over ad hoc values
- Follow existing spacing and typography conventions
- Do not introduce arbitrary values excessively unless justified

### Final expectation
The result should not merely "work".
It should look intentionally designed, cohesive, and ready to show to users or stakeholders.
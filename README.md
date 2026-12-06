# Ray

Ray is a small React and TypeScript design system. This repo is both the component source and the catalog. Styling is CSS modules and CSS variables. Primitive values and semantic roles live in separate stylesheets, and [`src/styles/tokens.css`](src/styles/tokens.css) imports both.

## Run

```bash
npm install
npm run dev
```

- `npm run dev` starts the catalog
- `npm run build` typechecks and builds it
- `npm run lint` lints it
- `npm run preview` serves the production build

## How the layers connect

```mermaid
flowchart TD
  primitive[primitives.css]
  semantic[semantic.css]
  entry[tokens.css]
  dark[Dark theme remaps roles]
  components[Button Switch ReplyBox ChatComposer Text Card Nav]
  catalog[Catalog in App]
  later[Other projects import the package]
  primitive --> entry
  semantic --> entry
  entry --> components
  dark -.-> components
  components --> catalog
  components --> later
```

CSS custom properties are the source of truth. The browser applies them directly. There is no token compiler, so the same files load in the catalog, through the package exports, or in a host that assembles the layers itself.

[`src/styles/primitives.css`](src/styles/primitives.css) holds the raw values. That is the stone, gray, neutral, and black alpha ramps; the type ramp, leading, tracking, and weight; the space and radius scales; the `1px` border; and the motion durations and curves. Shadow ink (`--black-a0`, `--black-a4`, `--black-a6`, `--black-a12`, `--black-a16`, `--black-a24`) lives here too. Themes leave this file alone.

[`src/styles/semantic.css`](src/styles/semantic.css) is the short theme. It names colors, the three text sizes, three radii, the motion durations, and the shadow layers `--shadow-sm`, `--shadow-md`, and `--shadow-lg`, which `--shadow-border` composes. Light mode sets those roles on `:root`. `prefers-reduced-motion: reduce` is in this file and sets the durations to `0ms`. The shadow-border rationale comment stays with `--shadow-border`: a surface edge is a box-shadow, so the card keeps its 12px inline and 16px block padding. A short comment beside each layer says what it draws.

[`src/styles/tokens.css`](src/styles/tokens.css) is the single entry point. It imports `primitives.css`, then `semantic.css`. The catalog imports this file. The package exports `./tokens.css` and `./styles/tokens.css`, and both point at it.

Space steps and motion curves stay primitives, and components read those names directly. Card padding and the `--shadow-card-*` recipes live on `.card` in [`Card.module.css`](src/components/Card/Card.module.css).

A later dark theme is a third file that reassigns the semantic names and leaves `primitives.css` alone. Load it after `tokens.css` (or after `semantic.css`, when the host imports the layers itself). Later declarations win. Button, Switch, ReplyBox, ChatComposer, Text, Card, and Nav keep reading the same names.

The package exports the stylesheets, so another project can take the whole set or the layers:

- `ray-ui/tokens.css` and `ray-ui/styles/tokens.css` both load primitives, then semantic
- `ray-ui/primitives.css` is the raw values
- `ray-ui/semantic.css` is the light theme; import primitives first

Primitives hold the raw scales. The theme holds the roles below.

- **Color.** Stone is the warm neutral ramp and gray is the ink ramp. Both use the stops `0`, `50`, and `100` through `900`. Roles include `--color-bg`, `--color-bg-raised`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-border`, and `--color-control`. Quiet fills are `--color-quiet-hover` (`--stone-100`) and `--color-quiet-active` (`--stone-200`). Hairline borders use `--neutral-200`, `--neutral-300`, and `--neutral-400`, exposed as `--color-border-neutral`, `--color-border-neutral-hover`, and `--color-focus-neutral`. `--color-focus` is `--color-accent`. Shadow ink is `--black-a0`, `--black-a4` (`oklch(0 0 0 / 0.04)`), `--black-a6` (`oklch(0 0 0 / 0.06)`), `--black-a12`, `--black-a16`, and `--black-a24`.
- **Type.** The primitive ramp is a minor third. `--text-sm` is the `1rem` base. Steps run from `--text-2xs` `0.6944rem` through `--text-4xl` `2.986rem`. Leading is `--leading-tight` `1.1`, `--leading-snug` `1.4`, `--leading-normal` `1.5`, and `--leading-relaxed` `1.75`. Tracking is `--tracking-tighter` `-0.02em`, `--tracking-tight` `-0.01em`, `--tracking-normal` `0em`, and `--tracking-wide` `0.04em`. Weights are `--weight-regular` `400`, `--weight-medium` `500`, `--weight-semibold` `600`, and `--weight-bold` `700`. Families are `--font-sans` (Geist), `--font-serif` (`"Fraunces", Georgia, serif`), and `--font-mono` (Geist Mono). The catalog loads Fraunces italic at weight 400 from Google Fonts, with `display=swap`, on the same stylesheet link as Geist.

  The theme has three styles. Body weight, leading, and tracking stay on the primitives. Description uses regular weight and snug leading.

  - `header` — `--font-size-header` is `--text-lg` (`1.44rem`), `--leading-snug`, `--tracking-tight`, `--weight-medium`. This is the old heading-md.
  - `body` — `--font-size-body` is `--text-xs` (`0.8333rem`), `--leading-normal`, `--tracking-normal`, `--weight-regular`.
  - `description` — `--font-size-description` is `--text-2xs` (`0.6944rem`), `--leading-snug`, regular weight, and `--color-text-muted`. This is the old caption: smaller supporting text.

  The catalog kicker uses description size with `--weight-medium` and `--tracking-wide`. Button and switch labels use body size at `--weight-medium`, with `line-height: 1`, so the control box does not grow. Token labels in the catalog use `--font-mono` at description size.

- **Space.** Components read `--space-0` through `--space-10`: `0`, `0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.25rem`, `1.5rem`, `2rem`, `2.5rem`. Card padding is local on `.card`. With `1rem` at 16px, the default is `--space-4` block (16px) and `--space-3` inline (12px). `sm` is `--space-3` block (12px) and `--space-2` inline (8px). `lg` is `--space-6` block (24px) and `--space-4` inline (16px). `padding="none"` uses `--space-0`.
- **Radius.** Primitives are `--radius-none`, `--radius-sm`, `--radius-md`, `--radius-lg`, and `--radius-full`. The theme keeps three roles: `--radius-control` for compact controls, `--radius-surface` for panels such as the reply box and the card, and `--radius-pill` for buttons and switches.
- **Motion.** Primitive durations are `--time-150`, `--time-280`, `--time-360`, `--time-500`, and `--time-700`. Curves are `--curve-linear`, `--curve-standard`, `--curve-out`, `--curve-in-out`, `--curve-decelerate`, and `--curve-spring`. Semantic durations are `--duration-fast`, `--duration-base`, `--duration-slow`, `--duration-slower`, and `--duration-loop`. Components read the curves directly. `prefers-reduced-motion: reduce` sets the semantic durations to `0ms`. ReplyBox, ChatComposer, and Nav read those durations for their height animations.
- **Shadow.** `--shadow-border` is the shared hairline. It composes three layers. `--shadow-sm` is the 0.5px hairline outline, `0 0 0 0.5px var(--color-border)`. `--shadow-md` is the tight shadow where the card meets the page, `0 2px 2px -1px var(--black-a12)`. `--shadow-lg` is the softer bottom shadow, `0 4px 4px -4px var(--black-a12)`. Negative spread tucks the bottom layers in so they only show along the bottom edge. A contact shadow is the name for that tight meeting-point shadow. A lift shadow is the looser one that raises the card. Button primary uses `--shadow-border`. Card defines `--shadow-flat`, `--shadow-sm-strong` (the same hairline in `--color-border-strong`), and the lifts `--shadow-lift`, `--shadow-lift-soft`, and `--shadow-lift-strong`, plus `--shadow-card`, `--shadow-card-outline`, and `--shadow-card-elevated` (and their hover and active states) on `.card`. The lift names stay separate from sm, md, and lg. The outline variant reads `--shadow-sm` and `--shadow-md` from the theme. Why the edge is a shadow is in [Card](#card).

[`src/styles/reset.css`](src/styles/reset.css) and [`src/styles/global.css`](src/styles/global.css) are the base element styles. Components live in `src/components`, one folder each for Button, Switch, ReplyBox, ChatComposer, Text, Card, and Nav. The catalog is [`src/App.tsx`](src/App.tsx).

`Text` renders one text style. `variant` is `header`, `body`, or `description`. The default variant is `body`. `as` sets the element. When `as` is omitted, the element is `h2` for header, `p` for body, and `span` for description. `tone` is `default` (`--color-text`) or `muted` (`--color-text-muted`). Description is already muted. Any other attribute, including `className`, is passed through.

## Card

`Card` is a surface for a note, a study, or a link. The default variant is `surface`: `--color-bg-raised`, `--shadow-card`, `--radius-surface`, and padding `--space-4` (16px) by `--space-3` (12px). `variant` is `surface`, `outline`, `elevated`, or `ghost`. `ghost` has no fill and no shadow. `padding` is `none`, `sm`, `md`, or `lg`. The default padding is `md`. Padding and the card shadow recipes are custom properties on `.card`, not theme tokens.

`as` sets the element, as it does on `Text`. The default element is `div`. If `href` is set and `as` is omitted, the element is `a`. `as="a"` and `as="button"` are interactive: pointer, hover and active shadows, and the same focus-visible outline as Button and Switch (`2px solid var(--color-focus)`, offset 2px). The outline sits outside the shadow border, so the hairline stays. A button card defaults `type` to `button`. Do not put a link, button, or input inside an interactive card. A static card can. `CardFooter` holding a `Button` is the static pattern.

`CardHeader`, `CardBody`, `CardFooter`, and `CardMedia` are optional regions. Media bleeds to the card edges and clips to `--radius-surface`. Padding still applies to the other regions. Any other attribute, including `className`, is passed through.

The edge is a `box-shadow`, not a CSS `border`. A border is part of the box, so turning it on would grow the card and shift the content off the padding. The default padding stays exactly 12px inline and 16px block on every variant and state, including `ghost`, which draws no edge. The hairline is `--shadow-border`, made of `--shadow-sm`, `--shadow-md`, and `--shadow-lg`. The lift is another layer of the same `box-shadow`. Hover and active use lists of the same length (`--shadow-flat` stands in when a state has no lift), and that property transitions with `--duration-fast` and `--curve-standard`. `--shadow-sm` is `0.5px`, follows `--radius-surface`, and uses `--color-border`, a translucent `oklch` color, so it sits on the rounded corner and blends with the stone instead of painting a solid stroke. A later dark theme reassigns the three layer tokens, `--shadow-border`, and the color roles. The card recipes stay in the component.

`prefers-reduced-motion: reduce` sets `--duration-fast` to `0ms`. Hover and active still change the shadow and the fill. They do not tween. Nothing in the press moves the content. The box size stays the same.

Shadow roles:

- `--shadow-card` is `--shadow-border` plus `--shadow-flat`. `--shadow-card-hover` swaps the flat layer for `--shadow-lift-soft`. `--shadow-card-active` is `--shadow-card` again, with `--color-quiet-hover` as the pressed fill.
- `--shadow-card-outline` is `--shadow-sm` plus three flat layers. Hover uses `--shadow-sm-strong` and `--shadow-md`, on `--color-quiet-hover`. Active keeps the strong hairline, drops the tight bottom shadow, and fills with `--color-quiet-active`.
- `--shadow-card-elevated` is `--shadow-border` plus `--shadow-lift`. Hover uses `--shadow-lift-strong`. Active settles to `--shadow-card` and fills with `--color-quiet-hover`.
- `ghost` sets `box-shadow: none`. Interactive hover fills with `--color-quiet-hover`. Interactive active fills with `--color-quiet-active`.

## Nav

`Nav` is a card that opens downward. It composes `Card`, so it uses the surface fill and `--radius-surface`. Nav padding is 16px on every side (`--space-4`). Card stays 12px inline and 16px block. The edge is `--nav-shadow`, not `--shadow-card`. Values that belong to the nav, including the open animation and that shadow, live in [`Nav.module.css`](src/components/Nav/Nav.module.css).

The header is a row. The title uses the `header` text style. `title` is a string or any node. An `<em>` in the title is the accent: `--font-serif` (Fraunces italic, then Georgia) at `1.1em`, regular weight, line-height 1, and normal letter-spacing, next to the sans title. `.titleAccent` in `Nav.module.css` is the same accent. The catalog imports that class for the word Motion. On the right is a real `<button>` with a menu icon of three rounded lines. While the card opens, the top and bottom lines turn into an X and the middle line fades out. The button sets `aria-expanded` and `aria-controls`, and its accessible name is “Expand” or “Collapse” plus the title text. Holding the button scales the card to `--nav-press-scale` (0.97) from the top center, and the button itself to `--nav-button-press-scale` (0.9). Both are transforms. Releasing springs them back with `--duration-fast` and `--curve-spring` as the card starts to open. Space and Enter hold that press until the key comes up. Reduced motion sets both scales to 1.

`items` is the list under the header. Each item has a `label`, and can include a `kicker`, a `description`, a `shape`, a `motion`, an `href`, and an `onClick`. `motion` is `expo`, `ease-out`, `ease-in-out`, `lerp`, `spring`, or `inertia`. On hover or keyboard focus it plays inside that row's shape tile, and the shape returns to the center when the row is left. Rows without `motion` stay still. `prefers-reduced-motion: reduce` turns the tile motion off. `kicker` is a small label on the title line, such as Nº01, set in the description style at medium weight with wide tracking. `shape` is `circle`, `square`, `triangle`, or `diamond`. When `shape` is omitted, the row uses the shape for its place in the list: circle, square, triangle, diamond, then the sequence repeats. The mark is a filled SVG in a 16px box (`--space-4`), centered in a 32px tile (`--space-8`, `--radius-control`, `--color-quiet-hover`). Each row has `--space-2` of inline padding for the hover fill, and a matching negative margin, so the tile lines up with the title and the fill reaches a little past the title and the icon button. A row with `href` is a link. Any other row is a button. The label uses the `body` text style. The description uses the `description` text style. Hover fills the row with `--color-quiet-hover` and the tile with `--color-bg-raised`. Press fills the row with `--color-quiet-active`. Focus uses the same 2px `--color-focus` outline as Button and Card, drawn inside the row so it stays inside the clip. A 0.5px hairline and a small gap separate the header from the rows.

The card edge is `--nav-shadow` in [`Nav.module.css`](src/components/Nav/Nav.module.css). It uses the same three layers as the shared shadow border, at about half the ink: `0 0 0 0.5px var(--black-a6)`, `0 2px 2px -1px var(--black-a6)`, and `0 4px 4px -4px var(--black-a4)`. Open and closed share this shadow. `--shadow-sm`, `--shadow-md`, `--shadow-lg`, and `--shadow-border` stay on the theme.

```tsx
<Nav
  title={
    <>
      The <em>Motion</em> Study
    </>
  }
  defaultOpen
  items={[
    {
      label: "Warm stone",
      description: "A resting surface.",
      href: "#notes",
      shape: "circle",
    },
    { label: "Pin this study", onClick: () => pin() },
  ]}
/>
```

`defaultOpen` sets the uncontrolled start. `open` and `onOpenChange` control it. Leave `open` unset to let the component keep its own state.

Enter and Space activate the header button, which toggles the card. Escape closes it and moves focus back to that button. The rows are in the tab order only while the card is open.

The list sits in a grid row under the header. Closed, that row is `0fr` and the list is clipped, so the row has no height and the card is only the header. Open, the row is `1fr`, the height of the list, and the card grows below the header. The header is its own row, so it stays where it is. `grid-template-rows` transitions with `--duration-base` and `--curve-decelerate`. The menu icon uses the same duration and curve. `prefers-reduced-motion` sets `--duration-base` to `0ms` in the theme, so the card and the icon change in one step. It also drops the press scale.

## Use ray-ui in another project

The package name is `ray-ui`. Public components are exported from [`src/index.ts`](src/index.ts). The token entry is exported as `ray-ui/tokens.css` and `ray-ui/styles/tokens.css`. The layers are also exported as `ray-ui/primitives.css` and `ray-ui/semantic.css`.

Depend on this folder:

```json
{
  "dependencies": {
    "ray-ui": "file:../ray-design-system"
  }
}
```

Load the tokens once, near the root of the app, and import the components you need:

```tsx
import "ray-ui/tokens.css";
import { Button, Card, ChatComposer, Nav, ReplyBox, Switch, Text } from "ray-ui";
```

`ray-ui/tokens.css` imports primitives, then semantic roles. `ray-ui/styles/tokens.css` is the same file. To assemble the layers yourself, import them in that order:

```tsx
import "ray-ui/primitives.css";
import "ray-ui/semantic.css";
```

A dark theme, once it exists, is a third import after those. It remaps the semantic roles and leaves the primitives in place.

React and React DOM are peer dependencies. The host app supplies them.

In Next.js, add `ray-ui` to `transpilePackages` so the TypeScript source is compiled with the app:

```ts
const nextConfig = {
  transpilePackages: ["ray-ui"],
};

export default nextConfig;
```

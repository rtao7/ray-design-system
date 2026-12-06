import { useState } from 'react'
import { Button } from './components/Button/index.ts'
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardMedia,
} from './components/Card/index.ts'
import { ChatComposer } from './components/ChatComposer/index.ts'
import { ReplyBox } from './components/ReplyBox/index.ts'
import { Switch } from './components/Switch/index.ts'
import { Nav } from './components/Nav/index.ts'
import { Text } from './components/Text/index.ts'
import type { TextVariant } from './components/Text/index.ts'
import styles from './App.module.css'

const typeRamp = [
  { step: '4xl', name: '--text-4xl', size: '2.986rem' },
  { step: '3xl', name: '--text-3xl', size: '2.4883rem' },
  { step: '2xl', name: '--text-2xl', size: '2.0736rem' },
  { step: 'xl', name: '--text-xl', size: '1.728rem' },
  { step: 'lg', name: '--text-lg', size: '1.44rem' },
  { step: 'md', name: '--text-md', size: '1.2rem' },
  { step: 'sm', name: '--text-sm', size: '1rem' },
  { step: 'xs', name: '--text-xs', size: '0.8333rem' },
  { step: '2xs', name: '--text-2xs', size: '0.6944rem' },
] as const

const textStyles: { variant: TextVariant; size: string; sample: string }[] = [
  { variant: 'header', size: '1.44rem', sample: 'Ray' },
  {
    variant: 'body',
    size: '0.8333rem',
    sample: 'The quick brown fox jumps over the lazy dog.',
  },
  {
    variant: 'description',
    size: '0.6944rem',
    sample: 'Smaller supporting text for notes and captions.',
  },
]

function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 3.5v9M3.5 8h9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function StoneIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect
        x="2.75"
        y="2.75"
        width="10.5"
        height="10.5"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function InkIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 13.25c2.4-4.6 2.5-6.8 1.1-9 1.6 2.2 3.1 4.4 3.2 6.6 1.5-2.8 2.1-5.1 1.2-7.1 2.7 2.8 3.1 5.8 1.8 9.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 14.25s-4.25-3.15-4.25-6.5a4.25 4.25 0 0 1 8.5 0c0 3.35-4.25 6.5-4.25 6.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="7.75" r="1.15" fill="currentColor" />
    </svg>
  )
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M4.25 2.75h5.1L12.25 5.6v7.65h-8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.25 2.75v2.85h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function StudyArt() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="Ink circle on warm stone">
      <rect width="320" height="180" fill="var(--color-quiet-hover)" />
      <circle cx="214" cy="74" r="48" fill="var(--color-bg-raised)" />
      <circle cx="214" cy="74" r="28" fill="var(--color-accent)" />
      <rect x="28" y="126" width="112" height="6" rx="3" fill="var(--color-accent)" />
      <rect
        x="28"
        y="142"
        width="72"
        height="4"
        rx="2"
        fill="var(--color-text-muted)"
        opacity="0.65"
      />
    </svg>
  )
}

export default function App() {
  const [saved, setSaved] = useState(false)
  const [noted, setNoted] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [notePinned, setNotePinned] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [messages, setMessages] = useState<{ id: number; text: string }[]>([])

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.kicker}>Light theme</p>
        <h1>Button</h1>
        <p className={styles.lede}>
          One component. The colors, type, radius, and focus ring come from the
          theme.
        </p>
      </header>

      <section className={styles.section}>
        <h2>Variants</h2>
        <div className={styles.row}>
          <div className={styles.example}>
            <Button onClick={() => setSaved(true)}>
              {saved ? 'Saved' : 'Save'}
            </Button>
            <span className={styles.token}>--color-accent</span>
          </div>
          <div className={styles.example}>
            <Button variant="outline">Outline</Button>
            <span className={styles.token}>--color-border</span>
          </div>
          <div className={styles.example}>
            <Button variant="ghost">Ghost</Button>
            <span className={styles.token}>--color-text</span>
          </div>
        </div>
        <div className={styles.row}>
          <Button icon={<PlusIcon />}>Primary</Button>
          <Button variant="outline" icon={<PlusIcon />}>
            Outline
          </Button>
          <Button variant="ghost" icon={<PlusIcon />}>
            Ghost
          </Button>
        </div>
        <div className={styles.row}>
          <Button icon={<PlusIcon />} aria-label="Add" />
          <Button variant="outline" icon={<PlusIcon />} aria-label="Add outline" />
          <Button variant="ghost" icon={<PlusIcon />} aria-label="Add ghost" />
        </div>
      </section>

      <section className={styles.section}>
        <h2>Switch</h2>
        <div className={styles.row}>
          <div className={styles.example}>
            <Switch>Off</Switch>
            <span className={styles.token}>--color-control</span>
          </div>
          <div className={styles.example}>
            <Switch defaultChecked>On</Switch>
            <span className={styles.token}>--color-accent</span>
          </div>
          <div className={styles.example}>
            <Switch icon={<CloseIcon />}>Icon</Switch>
          </div>
          <div className={styles.example}>
            <Switch icon={<CloseIcon />} checkedIcon={<CheckIcon />}>
              Swap
            </Switch>
          </div>
          <div className={styles.example}>
            <Switch disabled>Disabled</Switch>
          </div>
          <Switch aria-label="Notifications" />
        </div>
      </section>

      <section className={styles.section} id="cards">
        <h2>Card</h2>
        <p className={styles.lede}>
          A surface with a shadow border, token padding, and link or button
          states.
        </p>

        <div className={styles.subsection}>
          <p className={styles.kicker}>Variants</p>
          <div className={styles.cardGrid}>
            <div className={styles.cardItem}>
              <Card>
                <CardHeader>
                  <Text variant="description">
                    Field note
                  </Text>
                  <Text variant="header" as="h3">
                    Warm stone, quiet ink
                  </Text>
                </CardHeader>
                <CardBody>
                  <Text>
                    A resting surface for the studies posted between projects.
                    The edge is a shadow, so this 12 by 16 inset stays put.
                  </Text>
                </CardBody>
                <CardFooter>
                  <Text variant="description">
                    Surface
                  </Text>
                  <Button variant="outline" onClick={() => setNoted(true)}>
                    {noted ? 'Saved' : 'Save'}
                  </Button>
                </CardFooter>
              </Card>
              <span className={styles.token}>--shadow-card</span>
            </div>

            <div className={styles.cardItem}>
              <Card variant="outline">
                <CardHeader>
                  <Text variant="description">
                    Outline
                  </Text>
                  <Text variant="header" as="h3">
                    Hairline only
                  </Text>
                </CardHeader>
                <CardBody>
                  <Text tone="muted">
                    The outline is the edge. There is no lift until the card is
                    a link or a button.
                  </Text>
                </CardBody>
              </Card>
              <span className={styles.token}>--shadow-card-outline</span>
            </div>

            <div className={styles.cardItem}>
              <Card variant="elevated">
                <CardMedia>
                  <StudyArt />
                </CardMedia>
                <CardHeader>
                  <Text variant="description">
                    Elevated
                  </Text>
                  <Text variant="header" as="h3">
                    Afternoon study
                  </Text>
                </CardHeader>
                <CardBody>
                  <Text tone="muted">
                    Lifted off the page for a piece that should read first.
                  </Text>
                </CardBody>
              </Card>
              <span className={styles.token}>--shadow-card-elevated</span>
            </div>

            <div className={styles.cardItem}>
              <Card variant="ghost">
                <CardHeader>
                  <Text variant="description">
                    Ghost
                  </Text>
                  <Text variant="header" as="h3">
                    Quiet row
                  </Text>
                </CardHeader>
                <CardBody>
                  <Text tone="muted">
                    No fill and no outline. A link or button card fills on hover.
                  </Text>
                </CardBody>
              </Card>
              <span className={styles.token}>no shadow</span>
            </div>
          </div>
        </div>

        <div className={styles.subsection}>
          <p className={styles.kicker}>Padding</p>
          <div className={styles.cardStack}>
            <div className={styles.cardItem}>
              <Card padding="sm">
                <Text variant="header" as="h3">
                  Small
                </Text>
                <Text tone="muted">8px inline, 12px block.</Text>
              </Card>
              <span className={styles.token}>
                --space-2 · --space-3
              </span>
            </div>
            <div className={styles.cardItem}>
              <Card padding="md">
                <Text variant="header" as="h3">
                  Default
                </Text>
                <Text tone="muted">12px inline, 16px block.</Text>
              </Card>
              <span className={styles.token}>
                --space-3 · --space-4
              </span>
            </div>
            <div className={styles.cardItem}>
              <Card padding="lg">
                <Text variant="header" as="h3">
                  Large
                </Text>
                <Text tone="muted">16px inline, 24px block.</Text>
              </Card>
              <span className={styles.token}>
                --space-4 · --space-6
              </span>
            </div>
            <div className={styles.cardItem}>
              <Card padding="none" variant="elevated">
                <CardMedia>
                  <StudyArt />
                </CardMedia>
              </Card>
              <span className={styles.token}>none · --space-0</span>
            </div>
          </div>
        </div>

        <div className={styles.subsection}>
          <p className={styles.kicker}>Interactive</p>
          <div className={styles.cardStack}>
            <div className={styles.cardItem}>
              <Card as="a" href="#cards">
                <CardHeader>
                  <Text variant="description">
                    Link
                  </Text>
                  <Text variant="header" as="h3">
                    Open the field note
                  </Text>
                </CardHeader>
                <CardBody>
                  <Text tone="muted">
                    The whole card is the link. Hover lifts the shadow. Tab to
                    it for the focus outline.
                  </Text>
                </CardBody>
                <CardFooter>
                  <Text variant="description">
                    Hover, press, or tab
                  </Text>
                </CardFooter>
              </Card>
              <span className={styles.token}>as=&quot;a&quot; · --shadow-card-hover</span>
            </div>
            <div className={styles.cardItem}>
              <Card
                as="button"
                variant="outline"
                aria-pressed={pinned}
                onClick={() => setPinned((current) => !current)}
              >
                <Text as="span" variant="description">
                  Button
                </Text>
                <Text as="span" variant="header">
                  {pinned ? 'Pinned to the board' : 'Pin this study'}
                </Text>
                <Text as="span" tone="muted">
                  The card is the button. type is button, so it does not submit
                  a form.
                </Text>
              </Card>
              <span className={styles.token}>
                as=&quot;button&quot; · --shadow-card-outline-active
              </span>
            </div>
            <div className={styles.cardItem}>
              <Card as="button" variant="elevated" disabled>
                <Text as="span" variant="header">
                  Archived study
                </Text>
                <Text as="span" tone="muted">
                  Disabled. It does not hover or press.
                </Text>
              </Card>
              <span className={styles.token}>disabled</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} id="nav">
        <h2>Nav</h2>
        <p className={styles.lede}>
          A card that opens downward. The header stays, and the rows grow
          under it.
        </p>

        <div className={styles.subsection}>
          <p className={styles.kicker}>Closed</p>
          <div className={styles.cardItem}>
            <Nav
              title="Field notes"
              items={[
                {
                  label: 'Warm stone',
                  description: 'The resting surface between projects.',
                  href: '#nav',
                  icon: <StoneIcon />,
                },
                {
                  label: 'Quiet ink',
                  description: 'Notes set under a study.',
                  href: '#nav',
                  icon: <InkIcon />,
                },
                {
                  label: 'Afternoon study',
                  href: '#nav',
                },
              ]}
            />
            <span className={styles.token}>default closed</span>
          </div>
        </div>

        <div className={styles.subsection}>
          <p className={styles.kicker}>Open</p>
          <div className={styles.cardItem}>
            <Nav
              title="Studio"
              defaultOpen
              items={[
                {
                  label: notePinned ? 'Pinned to the board' : 'Pin this study',
                  description: 'A button row. It stays on the page.',
                  icon: <PinIcon />,
                  onClick: () => setNotePinned((current) => !current),
                },
                {
                  label: 'Field notes',
                  description: 'Open the written studies.',
                  href: '#nav',
                  icon: <NoteIcon />,
                },
                {
                  label: 'Quiet ink',
                  href: '#nav',
                },
              ]}
            />
            <span className={styles.token}>defaultOpen</span>
          </div>
        </div>

        <div className={styles.subsection}>
          <p className={styles.kicker}>Controlled</p>
          <div className={styles.cardItem}>
            <Nav
              title="Library"
              open={libraryOpen}
              onOpenChange={setLibraryOpen}
              items={[
                {
                  label: 'Warm stone',
                  description: 'Surfaces and the shadow border.',
                  href: '#nav',
                  icon: <StoneIcon />,
                },
                {
                  label: 'Type styles',
                  description: 'Header, body, and description.',
                  href: '#nav',
                  icon: <InkIcon />,
                },
              ]}
            />
            <span className={styles.token}>
              {libraryOpen ? 'open' : 'closed'}
            </span>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Reply</h2>
        <ReplyBox
          recipient="Alex"
          defaultValue="Sounds good. I'll send the notes after the meeting."
          placeholder="Write a reply"
        />
      </section>

      <section className={styles.section}>
        <h2>Chat</h2>
        {messages.length > 0 ? (
          <ol className={styles.messages} aria-live="polite" aria-label="Sent messages">
            {messages.map((message) => (
              <li key={message.id} className={styles.message}>
                {message.text}
              </li>
            ))}
          </ol>
        ) : null}
        <ChatComposer
          onSend={(text) => {
            setMessages((current) => [...current, { id: current.length + 1, text }])
          }}
        />
      </section>

      <section className={styles.section}>
        <h2>Typography</h2>
        <div className={styles.stack}>
          {typeRamp.map((step) => (
            <div key={step.name} className={styles.example}>
              <p className={styles.ramp} data-step={step.step}>
                Ray
              </p>
              <span className={styles.token}>
                {step.name} · {step.size}
              </span>
            </div>
          ))}
        </div>
        <div className={styles.stack}>
          {textStyles.map((style) => (
            <div key={style.variant} className={styles.example}>
              <Text variant={style.variant} as="p">
                {style.sample}
              </Text>
              <span className={styles.token}>
                {style.variant} · {style.size}
              </span>
            </div>
          ))}
        </div>
        <div className={styles.row}>
          <div className={styles.example}>
            <Text variant="body">Default</Text>
            <span className={styles.token}>--color-text</span>
          </div>
          <div className={styles.example}>
            <Text variant="body" tone="muted">
              Muted
            </Text>
            <span className={styles.token}>--color-text-muted</span>
          </div>
        </div>
      </section>
    </main>
  )
}

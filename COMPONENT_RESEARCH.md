# Component expansion — 50 additions

The catalog grows from 69 to 119 components. These are original implementations, inspired by published component patterns rather than copied library source. New entries are marked beta while they receive broader application testing.

## Research

- [Radix component catalog](https://www.radix-ui.com/primitives/docs/components): radio choices, toggles, separators, avatars, aspect ratios, and native scrolling regions.
- [Radix Radio Group](https://www.radix-ui.com/primitives/docs/components/radio-group): exclusive choices, labels, and keyboard behavior. Our radio fields use native inputs to preserve browser behavior.
- [React Aria](https://react-aria.adobe.com/): accessible form patterns, labeling, focus, and composable application controls.
- [shadcn new components](https://ui.shadcn.com/docs/changelog/2025-10-new-components): input groups, keyboard hints, spinners, and empty states.
- [shadcn Empty](https://ui.shadcn.com/docs/components/base/empty): contextual empty-state content and optional actions.

## Added catalog

| Family | Components |
| --- | --- |
| Forms | Number Stepper, Star Rating, Segmented Radio, Toggle Toolbar, Range Selector, Color Swatch Picker, Color Field, Tag Editor, Character Counter, Search Input, Input Group, Time Field, Date Range Field, Password Checklist, Checklist, Consent Field, Feedback Scale, Inline Edit, Unit Input, Notification Preferences |
| Feedback | Dismissible Banner, Empty State, Error State, Success State, Loading Dots, Loading Spinner, Status Badge, Notification Badge, Keyboard Shortcut, Callout |
| Cards | Avatar, Avatar Group, Profile Card, Pricing Card, Feature Card, Testimonial Card |
| Data | File Size Meter, Description List, Activity Feed, Leaderboard, Stat Comparison, Bullet Meter, Vertical Bar List |
| Navigation | Step Navigation, Link List |
| Layout | Scroll Area, Aspect Ratio, Separator |
| Disclosure | Expandable Text, FAQ List |

## Implementation and scope

Every entry has standalone source, an exported props type, registry metadata, a live preview, an editable title control, generated usage, and an installation target. These additions require React and Tailwind, with no extra runtime packages. Data displays include sample defaults for previews. Interactive fields keep local state and expose `onValueChange`; they do not claim to persist data. Action components expose `onAction`; applications supply their own navigation, retry, submission, or contact logic. Password checks describe requirements and do not estimate password security.

Native radio inputs, checkboxes, date/time fields, disclosures, meters, and progress elements provide their corresponding browser semantics. Decorative loader animation uses `motion-safe`. Examples retain a dark component surface on every playground background.

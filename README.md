# Mynaksh Chat Interactions

## Steps to run the app
1) Install dependencies: `npm install`
2) iOS:
   - `cd ios && pod install`
   - `cd .. && npm run ios`
3) Android:
   - Ensure Android SDK + NDK are installed and `ANDROID_HOME` is set.
   - `cd android && ./gradlew clean`
   - `cd .. && npm run android`

## Architecture overview
This project is organized around a clean separation of concerns: hooks own business logic, UI components render with minimal knowledge of state, and third-party libraries are accessed only through thin wrappers. The intent is to keep the mental model simple while making the system easy to evolve.

At a high level:
- Hooks encapsulate state transitions and provide stable, testable APIs.
- Feature components compose hooks and pass down controlled props.
- Primitives and layout components provide a consistent visual language.
- Wrappers isolate Reanimated and Gesture Handler usage to prevent leakage.

## Folder structure rationale
- `src/app` holds the entry point for the application layer.
- `src/features` groups user-facing domains and keeps composition close to UX.
- `src/hooks` concentrates business logic in reusable, testable units.
- `src/ui` contains primitives and layout, keeping feature components lean.
- `src/wrappers` centralizes third-party APIs to avoid direct imports elsewhere.
- `src/types` defines domain models and narrows the surface area of data flow.

This structure keeps dependency direction clear: features depend on hooks and ui, hooks depend on types, and wrappers are shared utilities.

## Hook-based logic ownership
Hooks are the single source of truth for state and state transitions:
- `useChatMessages` owns message state and mutations.
- `useReply` owns reply selection flow.
- `useReactions` owns reaction overlay state and selection.
- `useAIFeedback` owns per-message AI feedback data.
- `useEndSession` owns rating overlay flow.

Feature components orchestrate these hooks, but do not re-implement the logic. This prevents duplication and keeps UI components deterministic and easy to test.

## Third-party abstraction strategy
Reanimated and Gesture Handler are intentionally wrapped in `src/wrappers`. This serves two goals:
1) Reduce accidental spread of library-specific APIs across the codebase.
2) Provide consistent configuration and a small, predictable surface area.

Any feature or component that needs animations or gestures should use the wrappers, not the libraries directly. This makes refactors and upgrades far safer.

## Reanimated and gesture decisions
Reanimated is used for controlled entry and emphasis animations (opacity and scale) and simple shared transforms (translate and scale). Gesture Handler is used for swipe and long press interactions. Both are kept thin:
- All configuration defaults are centralized in the wrappers.
- Components only consume a small set of helper functions and exports.

This avoids hidden behaviors and ensures the UI remains deterministic.

## UI thread vs JS thread reasoning
Animation and gesture work should stay on the UI thread when possible to avoid stutter during JS work. Using Reanimated shared values and gesture callbacks keeps animations fluid even when JS is busy (for example, message list updates). The JS thread remains responsible for state mutations and data flow via hooks.

In short:
- UI thread: transforms, opacity, and gesture tracking.
- JS thread: state transitions, data updates, network logic (future).

## How Reanimated 3 was used
- Shared values drive transform and opacity changes (e.g., reply swipe affordances and feedback chip transitions).
- Derived animated styles are composed in feature components, but imports are routed through `src/wrappers` to keep usage consistent.
- The animation surface area is intentionally small and focused on UX feedback rather than full-screen transitions.

## Gesture handling approach
- Gesture Handler powers long-press (reaction bar) and swipe-to-reply interactions.
- Gesture logic is defined in small, reusable wrapper utilities and consumed by components like `MessageBubble`.
- Measurements are used to position overlays relative to the message row while keeping layout logic localized.

## State management choice
This project uses React hooks and Context-free local state as the primary state management approach. The logic is organized into domain hooks (e.g., `useChatMessages`, `useReactions`, `useReply`) rather than a global store like Redux or Zustand. This keeps state close to feature boundaries while still being reusable and testable.

## Performance considerations
- `FlatList` is inverted and configured with conservative window settings.
- Message rows are memoized with custom comparison to reduce re-render churn.
- Hooks return stable callbacks and memoized objects.
- Reactions and reply previews are derived via memoized lookups.

These choices aim to keep scrolling smooth as message counts grow.

## Trade-offs and future improvements
Trade-offs made so far:
- Simplicity over micro-optimizations in early UI components.
- Controlled overlays without portals to reduce complexity.
- Minimal styling and layout logic inside features.

Future improvements to consider:
- Anchor reaction overlays using absolute coordinates from measured layouts.
- Add unit tests for hooks with deterministic state transitions.
- Introduce message virtualization strategies for very large histories.
- Add offline persistence and optimistic reconciliation for feedback.
- Expand theming to support multiple brand palettes without refactors.

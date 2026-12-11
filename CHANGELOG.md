# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Forbidding `@ts-ignore` in Oxlint

- **Did:** Add the `typescript/ban-ts-comment` rule to `.oxlintrc.json` and forbid `@ts-ignore`.
- **Options considered:** Forbid only `@ts-ignore` or all TypeScript directives; compared the task's specific requirement with the need to keep other directives available.
- **Decision & justification:** Forbid only `@ts-ignore` because the task specifically requires banning it, and the rule should prevent bypassing type checks.
- **Concepts explained:** A lint rule can forbid a specific TypeScript directive without blocking all others.
- **TODO:** Oxlint could not run because Windows blocked its native binding; the JSON and rule setting were checked directly.

## 2026-12-08 — Search layout and state access

- **Did:** Recorded the planned search-page composition and state-sharing approach before implementation.
- **Options considered:** A page composing form and results directly or a search widget containing both; a combined form or separate controls; props or Context for passing state. Compared component boundaries, nesting, and which components read the state. Read `docs/TASK.md` → Feature 2 / Technical Requirements and `docs/hooks.md` → Basic Hooks (`useState`, `useContext`).
- **Decision & justification:** Use a search widget containing the form and results, with separate controls inside the form; use Context because the state passes through several layers from the page to the city input, avoiding prop drilling.
- **Concepts explained:** Context can provide state to nested consumers without threading props through each intermediate component.
- **TODO:** Implement the agreed layout and controlled search controls.

## 2026-12-08 — Creating the UI scaffold

- **Did:** Added skeletons for the agreed app/entities/pages/features/widgets/shared layers, including separate search controls and a results area. State and weather fetching remain unwired.
- **Options considered:** Scaffold file/component structure first or combine it with behavior; compared the student's preference to add the logic after reviewing the structure.
- **Decision & justification:** Scaffold files first; the student will add the logic afterward.
- **Concepts explained:** The component shells establish page/widget/feature boundaries without committing to state or fetch behavior.
- **TODO:** Connect Context and controlled city input, make units stateful, and add search behavior and real results.

## 2026-12-08 — Saved-location state tool

- **Did:** Not addressed in the UI-scaffolding step.
- **Options considered:** `useState` or `useReducer` for collection updates and per-item fetch status; compare add/remove/refetch consistency, lifecycle expression, and isolated testing. Read `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Unresolved (not student's call) — saved locations were outside this slice; revisit before implementing the collection.
- **Concepts explained:** —
- **TODO:** Choose and justify the state tool before implementing saved locations.

## 2026-12-08 — Fetch effect cleanup

- **Did:** Not addressed in the UI-scaffolding step.
- **Options considered:** Abort requests or ignore stale responses; assess cleanup, unmount behavior, and duplicate requests. Read `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** Unresolved (not student's call) — fetching was outside this slice; revisit before adding search and refetch effects.
- **Concepts explained:** —
- **TODO:** Decide the cleanup approach before implementing effects.

## 2026-12-08 — Custom-hook boundary

- **Did:** Not addressed in the UI-scaffolding step.
- **Options considered:** Keep logic inline or extract reusable/testable logic into a custom hook. Read `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** Unresolved (not student's call) — hook boundaries were outside this slice; revisit before extracting additional logic.
- **Concepts explained:** —
- **TODO:** Decide what logic beyond required persistence belongs in custom hooks.

## 2026-12-08 — Error Boundary design

- **Did:** Not addressed in the UI-scaffolding step.
- **Options considered:** Boundary placement, fallback and recovery behavior, logging versus user-facing errors, and the test trigger. Read `docs/README.md` → Error Boundary.
- **Decision & justification:** Unresolved (not student's call) — the Error Boundary was outside this slice; revisit before implementing it.
- **Concepts explained:** —
- **TODO:** Choose the boundary behavior before implementation.

## 2026-12-08 — Testing strategy

- **Did:** Not addressed in the UI-scaffolding step.
- **Options considered:** Which behavior is user-visible versus an implementation detail, and how to mock network calls with RTL/Vitest. Read `docs/README.md` → Vitest / React Testing Library.
- **Decision & justification:** Unresolved (not student's call) — feature tests were outside this slice; revisit before adding them.
- **Concepts explained:** —
- **TODO:** Decide the behavior-focused test cases before expanding the suite.

## 2026-12-08 — Shared form controls

- **Did:** Recorded the API choice for shared Button, Input, and Select components before implementation.
- **Options considered:** Thin native-element wrappers accepting React's native props, with labels and options in features; or higher-level fields that accept props such as `label`, `options`, and `variant`. Compared reuse, accessible labels, and how much feature knowledge belongs in shared. Read `docs/TASK.md` → Feature 2 / Technical Requirements and reviewed the existing shared and feature controls.
- **Decision & justification:** Use thin wrappers with native React props; labels and options stay in features, avoiding repeated code and styles when adding standard controls.
- **Concepts explained:** Native React prop types preserve standard HTML attributes and event handlers while letting feature components own field-specific semantics.
- **TODO:** Add shared controls and migrate the current search controls to them.

## 2026-12-08 — Adding shared controls

- **Did:** Added shared `Button`, `Input`, and `Select` wrappers that accept native React props, moved base control styles into shared CSS, and updated the city, units, and search controls to use them.
- **Options considered:** Native-prop wrappers versus higher-level controls bundling labels/options; compared reuse, accessibility, and flexibility.
- **Decision & justification:** Kept labels and options in feature components and used native-prop wrappers to avoid duplicating standard control code and styles.
- **Concepts explained:** `ComponentPropsWithoutRef` supplies each wrapper with the corresponding native element's typed props.
- **TODO:** Add controlled input and units state, wire the Context provider, and implement search behavior.

## 2026-12-08 — Connecting search state through Context

- **Did:** Recorded the state ownership and consumer wiring before implementation.
- **Options considered:** Keep state local to each control or own it in `SearchPage` and provide it to nested controls through Context; compared controlled form behavior and how values reach the feature components. Read `docs/TASK.md` → Feature 2 and `docs/hooks.md` → Basic Hooks (`useState`, `useContext`).
- **Decision & justification:** Keep `citySearch` and `units` in `SearchPage` with `useState` and expose their values/setters through Context so nested controls can update them without prop drilling.
- **Concepts explained:** A controlled input renders the state value and reports edits through its change handler.
- **TODO:** Connect both controls to the provider.

## 2026-12-08 — Wiring controlled search controls

- **Did:** Added `citySearch` and `units` state to `SearchPage`, provided both values and setters through Context, and made `CityInput` and `UnitsSelector` read and update that Context.
- **Options considered:** State local to each control or page-owned state exposed through Context; compared the required controlled behavior with state access across nested components.
- **Decision & justification:** Use page-owned `useState` values and Context so both controls stay synchronized with React state without prop drilling.
- **Concepts explained:** Controlled inputs receive their current value from state and send changes back through an event handler.
- **TODO:** Add search submission behavior and connect it to weather results.

## 2026-12-08 — Splitting search state contexts

- **Did:** Recorded the choice to separate city and units contexts before moving state into providers.
- **Options considered:** Keep one context with both values or split into `CitySearchContext` and `UnitsContext`; compare which controls consume each value and whether either needs the other. Read `docs/hooks.md` → Basic Hooks (`useState`, `useContext`).
- **Decision & justification:** Use two independent contexts because `CityInput` does not need the selected units and `UnitsSelector` does not need the search text.
- **Concepts explained:** Separate providers can own independent state and expose it only to the components that consume it.
- **TODO:** Move each `useState` into its provider and compose both providers around the page content.

## 2026-12-08 — Moving state into independent providers

- **Did:** Added `CitySearchContext` and `UnitsContext`, moved each `useState` into its provider, and wrapped the page content with both providers.
- **Options considered:** One shared provider or independent providers with state owned by each; considered each control's independent state needs.
- **Decision & justification:** Keep two providers because each control consumes and updates only its own state.
- **Concepts explained:** A context provider can own local state and expose its value and setter to consumers below it.
- **TODO:** Add search submission behavior and connect it to weather results.

## 2026-12-08 — Consolidating search state context

- **Did:** Recorded the choice to combine city and units state in one provider before changing the implementation.
- **Options considered:** One context with two state values or two independent contexts; compare tree simplicity, state coupling, and consumer needs. Read `docs/hooks.md` → Basic Hooks (`useState`, `useContext`).
- **Decision & justification:** Use one context with both states because the nested-provider composition is not simple enough.
- **Concepts explained:** One provider can own multiple independent `useState` values and expose them through a single context value.
- **TODO:** Replace the separate providers with one `SearchContextProvider`.

## 2026-12-08 — Combining search state provider

- **Did:** Replaced the nested city/units providers with one `SearchContextProvider` holding both `useState` values; both controls now consume the combined context.
- **Options considered:** One provider with both values or separate providers; considered the student's preference for simpler provider composition.
- **Decision & justification:** Use one context because simplicity is preferred over separating the independent state values.
- **Concepts explained:** A single context value can expose multiple state values and setters to different consumers.
- **TODO:** Add search submission behavior and connect it to weather results.

## 2026-12-08 — Adding module barrels and source alias

- **Did:** Recorded the barrel-file scope and import-alias target before implementation.
- **Options considered:** Add `index.ts` only at module boundaries or in every source directory, including `ui` and `model`; map `@/*` to `src/*` or to the repository root. Compared ease of internal imports, public API scope, and config consistency. Read `docs/TASK.md` → Feature 1 / Technical Requirements and reviewed `tsconfig.json` / `vite.config.ts`.
- **Decision & justification:** Add `index.ts` in every source directory and map `@/*` to `src/*` so imports within modules can use short paths and the alias does not include `src`.
- **Concepts explained:** TypeScript path mappings and Vite aliases both need to resolve the same source-root pattern.
- **TODO:** Add barrels, configure the alias, and migrate source imports.

## 2026-12-08 — Configuring module barrels and alias

- **Did:** Added `index.ts` barrels throughout `src`, migrated internal source imports to `@` paths, configured the alias in TypeScript and Vite, and added `@types/node` for the typed absolute Vite path.
- **Options considered:** Module-boundary-only or per-directory barrels; source-root or repository-root alias. Used the recorded choices.
- **Decision & justification:** Export from every directory and map `@/*` to `src/*` so imports stay short and work inside nested modules.
- **Concepts explained:** TypeScript resolves the alias through `paths`; Vite resolves the same alias at runtime. Barrel files re-export each module's entry points.
- **TODO:** No remaining work for the alias/barrel setup; dashboard behavior remains to be implemented.

## 2026-12-08 — Separating test files from app source

- **Did:** Recorded the test-directory scope and type-check requirement before moving the existing test.
- **Options considered:** Move all tests to root `test/` or only relocate the current file; include `test/` in TypeScript checks or leave tests to Vitest transpilation. Compared file discoverability and preserving static type checking. Read `docs/TASK.md` → Feature 8 and `docs/README.md` → Vitest.
- **Decision & justification:** Use root `test/` for current and future tests, and include it in TypeScript checks, because tests should be easy to find without losing type validation.
- **Concepts explained:** Vitest can discover tests outside `src`; TypeScript's `include` controls which files are checked by the build.
- **TODO:** Move `App.test.tsx` to `test/` and add that directory to `tsconfig.json`.

## 2026-12-08 — Moving the smoke test

- **Did:** Moved `App.test.tsx` from `src/` to root `test/` and added `test/` to the TypeScript `include` list.
- **Options considered:** Vitest auto-discovery versus explicit test inclusion; retained Vitest's existing discovery behavior and TypeScript checking.
- **Decision & justification:** Keep tests in `test/` so they are easy to find separately from application files while remaining type-checked.
- **Concepts explained:** A root-level test directory can be discovered by Vitest and checked by `tsc` when included in the config.
- **TODO:** Place future test files in `test/`.

## 2026-12-08 — Using relative imports inside modules

- **Did:** Recorded the import convention for barrel re-exports and sibling modules before changing paths.
- **Options considered:** Use relative imports only in barrels or for all internal module imports; retain aliases for cross-module dependencies. Compared local readability with keeping module boundaries visible.
- **Decision & justification:** Use relative imports within a module and keep `@` for cross-module imports, so internal references are not coupled to the source-root alias.
- **Concepts explained:** Relative paths identify neighboring files directly; the `@` alias remains useful for imports crossing module boundaries.
- **TODO:** Update barrel re-exports and sibling imports to relative paths.

## 2026-12-08 — Switching module-internal imports

- **Did:** Changed barrel re-exports and same-module sibling imports to relative paths; retained `@` for cross-module imports.
- **Options considered:** Relative paths only in barrels or in all module-internal imports; compared readability within modules with clear paths across module boundaries.
- **Decision & justification:** Use relative paths inside a module so internal imports do not depend on its position under the source-root alias.
- **Concepts explained:** Barrel files can use `./` and `../` paths while application-level imports continue to use the configured alias.
- **TODO:** None for this import convention.

## 2026-12-08 — Organizing component and global styles

- **Did:** Recorded the stylesheet structure before refactoring component styles.
- **Options considered:** CSS Modules or ordinary CSS files with unique class names beside components; combined global styles or separate reset, variables, and app-global files. Compared style isolation, ease of maintenance, and the number of style entry points. Read `docs/TASK.md` → Technical Requirements and reviewed the existing global stylesheet.
- **Decision & justification:** Use ordinary CSS files beside components with unique class names, and split reset, variables, and global styles because this will be easier to maintain as styles grow.
- **Concepts explained:** Component-local CSS can stay out of app-wide styles while shared tokens remain available through the style entry point.
- **TODO:** Move component styles out of `global.css` and split the shared base styles.

## 2026-12-08 — Isolating shared Button styles

- **Did:** Moved the shared Button component into its own folder, added a neighboring `Button.css` with a unique class, and removed Button rules from `global.css`.
- **Options considered:** Keep Button styles global or colocate them with the component, using ordinary CSS with a unique class as decided.
- **Decision & justification:** Colocate Button styles so component rules stay with the component and the global stylesheet remains focused on app-wide rules.
- **Concepts explained:** A CSS file imported by its component can still use ordinary CSS; unique class names prevent collisions.
- **TODO:** Move the remaining UI components and their styles, then split reset, variables, and app-global rules.

## 2026-12-08 — Isolating shared field styles

- **Did:** Recorded the next slice and the class-name contract for shared controls.
- **Options considered:** Move shared Input, Select, and ContentSection together or migrate feature-level controls first; considered reuse of the shared primitives. For styling, provide a shared base class and an optional feature-specific class through `className`.
- **Decision & justification:** Move Input, Select, and ContentSection next; use a shared class for common styles and a passed class for feature-specific styles, as this pattern is reusable across controls.
- **Concepts explained:** A wrapper can preserve native props while combining its shared class with a consumer-provided class.
- **TODO:** Give these shared components their own folders and stylesheets.

## 2026-12-08 — Moving shared fields into component folders

- **Did:** Moved Input, Select, and ContentSection into individual folders with neighboring CSS and `index.ts` files; removed their component styles from `global.css`.
- **Options considered:** Keep shared component rules in the global stylesheet or colocate them with each component; retained feature-specific class support through `className`.
- **Decision & justification:** Colocate styles with each shared component and keep unique base classes so the components can be extended without broad global selectors.
- **Concepts explained:** CSS imported by a component stays in the application bundle while its selectors can be uniquely scoped by naming.
- **TODO:** Move feature and layout styles out of `global.css`, then split reset, variables, and app-global styles.

## 2026-12-08 — Assigning layout style ownership

- **Did:** Recorded where the remaining layout and base styles should live before moving them.
- **Options considered:** Keep layout selectors in one global stylesheet or colocate App, widget, and form rules with their components; split reset, variables, and app-wide rules or leave them together. Compared ownership by component responsibility and future maintainability. Reviewed the current markup and stylesheet.
- **Decision & justification:** Put `app-shell` in App, widget layout in WeatherSearchWidget, and form/grid field rules in SearchForm; separate reset, variables, and app-wide rules.
- **Concepts explained:** Component styles can use shared CSS variables without placing component selectors in the global stylesheet.
- **TODO:** Move the selected components into folders, colocate their styles, and split shared base styles.

## 2026-12-08 — Colocating layout styles

- **Did:** Moved App, SearchPage, WeatherSearchWidget, SearchResults, and SearchForm into component folders with neighboring CSS and `index.ts` files. Moved app-shell, widget, and form rules out of `global.css`; split reset, variables, and app-global styles into separate files imported by `shared/styles/index.ts`.
- **Options considered:** Keep component layout rules global or colocate them with their components; keep the base CSS combined or split reset, tokens, and global rules.
- **Decision & justification:** Follow the selected ownership: App owns `app-shell`, WeatherSearchWidget owns its grid, and SearchForm owns form/field layout; use separate base style files to ease maintenance.
- **Concepts explained:** CSS custom properties centralize shared values while component styles stay next to their owners.
- **TODO:** Give CityInput, UnitsSelector, and SearchButton their own folders and styles.

## 2026-12-08 — Isolating feature control styles

- **Did:** Recorded the move of CityInput, UnitsSelector, and SearchButton into component folders with adjacent stylesheets.
- **Options considered:** Keep feature controls flat or give each control its own folder, CSS file, and barrel; follow the existing component-local style pattern.
- **Decision & justification:** Give each feature control its own folder and styles so component code and styling are easier to locate and extend.
- **Concepts explained:** Feature-specific classes can be passed through shared controls alongside their shared base classes.
- **TODO:** Move the three controls and give SearchButton its feature-specific style class.

## 2026-12-08 — Adding a search magnifier

- **Did:** Recorded the magnifier implementation before adding it.
- **Options considered:** Inline SVG or a CSS pseudo-element; compare added markup/dependency needs and ease of styling. Read `docs/TASK.md` → Technical Requirements and reviewed the shared Button component.
- **Decision & justification:** Use a CSS pseudo-element with an emoji, avoiding extra SVG markup.
- **Concepts explained:** The button's text remains its accessible label while the decorative icon is supplied by CSS.
- **TODO:** Add the emoji pseudo-element to SearchButton styles.

## 2026-12-08 — Moving feature controls into component folders

- **Did:** Moved CityInput, UnitsSelector, and SearchButton into individual folders with CSS and `index.ts` files; added the magnifying-glass emoji through `SearchButton.css` and passed a feature-specific class to the shared Button.
- **Options considered:** Keep controls flat or colocate each component with its styles; inline SVG or a CSS pseudo-element for the icon.
- **Decision & justification:** Use component folders and local CSS; use a CSS pseudo-element with an emoji to avoid additional SVG markup.
- **Concepts explained:** The shared button class provides base styles, while `search-button` applies feature-specific styling; the visible button text remains its accessible name.
- **TODO:** None for the component-folder and local-style refactor.

## 2026-12-08 — Clarifying the city search field

- **Did:** Added the requested `Search for a city` placeholder and made the magnifier's emoji font and size explicit in its CSS pseudo-element.
- **Options considered:** Keep the existing CSS pseudo-element or render an emoji in JSX; the existing CSS approach was retained.
- **Decision & justification:** The placeholder text was provided by the student; keep the already-selected CSS emoji approach and make its rendering more explicit.
- **Concepts explained:** The placeholder is a hint for an empty controlled input and does not replace its React-controlled value.
- **TODO:** Verify the icon in the student's browser; local browser rendering could not be inspected because Chromium is unavailable.

## 2026-12-08 — Placing a magnifier inside the city input

- **Did:** Added the decorative emoji magnifier inside the city input on its right side, keeping the native search input and its clear control; retained the button magnifier.
- **Options considered:** Draw the decorative emoji with a wrapper pseudo-element or render it as a separate element; compare maintenance simplicity and interaction with the native search clear control. Read Feature 2 in `docs/TASK.md` and reviewed the shared Input.
- **Decision & justification:** Use a CSS pseudo-element on a wrapper — “simplicity for now.”
- **Concepts explained:** The icon is decorative and should not interfere with the controlled input or its native search behavior.
- **TODO:** None.

## 2026-12-08 — Planning Open-Meteo search

- **Did:** Recorded the API and request-lifecycle choices before implementation.
- **Options considered:** Place the client in `shared/api` or `entities/weather/api`; automatically use the first geocoding match or show candidate cities; cancel requests or ignore stale responses. Read Features 3 and 6 in `docs/TASK.md` and `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:** Put the client in `shared/api` because “there may be requests for other pages later, and they will be available everywhere from shared”; show candidate matches so “users do not have to enter the full city name to find the intended city”; cancel with `AbortController` “to avoid leaving unnecessary requests running.”
- **Concepts explained:** City-name geocoding and weather-by-coordinate lookup are separate API requests; the selected units apply to the weather request.
- **TODO:** Resolve the proposed live-search flow against the task's required Search button and submit behavior; decide async state ownership and test scope before implementation.

## 2026-12-08 — Choosing the search trigger

- **Did:** Kept the Search button and recorded submit as the search trigger.
- **Options considered:** Submit-only; submit plus debounced live-search; live-search without a button. Compared task compliance with the interaction model. Read Features 2 and 3 in `docs/TASK.md`.
- **Decision & justification:** Keep the button and search on submit because “following the assignment is more important.”
- **Concepts explained:** The task explicitly requires both a Search button and fetch on submit.
- **TODO:** Clarify whether the previously proposed 300 ms input debounce and immediate request on units change are withdrawn or should coexist with submit behavior.

## 2026-12-08 — Resolving submit and units behavior

- **Did:** Resolved the live-search conflict: typing does not issue or cancel requests; only a subsequent submit cancels an active search. Units changes apply to the next search and do not request immediately.
- **Options considered:** Debounced requests while typing or submit-only; immediate forecast refetch on unit changes or apply units on the next search.
- **Decision & justification:** Do not cancel on input because “it is convenient: a request is not canceled if you accidentally type something or change the units”; apply units on the next search because “requests should happen only on submit.”
- **Concepts explained:** The request uses the submitted city-and-units snapshot, not draft values changed afterward.
- **TODO:** Decide where async state/effect logic lives, what selecting a candidate triggers, and the tests before implementation.

## 2026-12-08 — Choosing weather-search state ownership

- **Did:** Assigned async search state to the existing SearchContext and chose to fetch a candidate's weather when that candidate is selected.
- **Options considered:** Extend SearchContext or place state in a widget-level custom hook; fetch weather for each candidate up front or only for the selected candidate. Read `docs/hooks.md` → Context in Hooks and Custom Hooks.
- **Decision & justification:** Use SearchContext because “these states also belong to the same page that the context already wraps”; fetch on selection “to avoid making many unnecessary requests.”
- **Concepts explained:** Geocoding candidates include coordinates; forecast lookup can wait until the user selects one.
- **TODO:** Choose test scope and network mocking before implementation.

## 2026-12-08 — Choosing Open-Meteo test coverage

- **Did:** Chose tests for the API contract, submitted units, candidate selection, loading/error/empty states, and cancellation when a new submit supersedes an old request.
- **Options considered:** Behavior-focused API and UI tests, plus Vitest fetch mocks or MSW. Read the Vitest and React Testing Library links in `docs/README.md`.
- **Decision & justification:** Cover “the app's main stated functionality for now, without edge cases or negative scenarios except for the error state”; use Vitest fetch mocks; also verify a later submit cancels the previous request and only its response is rendered.
- **Concepts explained:** Mocking `fetch` keeps tests independent of Open-Meteo and avoids real network requests.
- **TODO:** Implement the selected API client and search behavior.

## 2026-12-08 — Adding the Open-Meteo API client

- **Did:** Added a shared client for geocoding candidates and current weather, validating API payloads and passing abort signals through to `fetch`; added mocked API contract tests for candidate mapping, metric/imperial temperature parameters, and service errors.
- **Options considered:** API client in the shared layer, as selected; use Vitest `fetch` mocks, as selected.
- **Decision & justification:** Follow the previously recorded client-location and test-strategy decisions.
- **Concepts explained:** Geocoding searches by city name; current weather is fetched by coordinates, with `temperature_unit` mapped from the selected units. `AbortSignal` can be passed through a client so the caller can cancel active network work.
- **TODO:** Connect submit state, effects, and result UI to the client.

## 2026-12-08 — Extracting weather search state logic

- **Did:** Recorded the custom-hook boundary before connecting the client to the page.
- **Options considered:** Keep async state/effects in `SearchContextProvider` or extract them into `useWeatherSearch`; compare provider simplicity with keeping API data separate from UI state.
- **Decision & justification:** Extract `useWeatherSearch` because “API data is better kept separate from UI state.”
- **Concepts explained:** A custom hook can encapsulate stateful request behavior while the Context Provider exposes that state/actions to the form and results.
- **TODO:** Implement and test the connected search flow.

## 2026-12-08 — Connecting city search to current weather

- **Did:** Connected submit to geocoding with the submitted city-and-units snapshot; displayed candidate cities, fetched forecast for the selected candidate, and rendered loading, empty, error, and weather states. Added a reusable shared spinner and mocked user-flow tests.
- **Options considered:** Follow the previously logged choices: submit-only, candidates for user selection, forecast on selection, `AbortController` cleanup, Context exposure with `useWeatherSearch` keeping API state separate, and Vitest fetch mocks.
- **Decision & justification:** Implemented the student's recorded interaction and architecture decisions.
- **Concepts explained:** Editing draft fields does not change an in-flight request; a new submit updates the request snapshot and aborts the previous effect. The selected units map to Open-Meteo's temperature parameter.
- **TODO:** None for this search-and-current-weather slice.

## 2026-12-08 — Choosing saved-location state management

- **Did:** Recorded the state tool for the saved-locations collection before implementation.
- **Options considered:** `useState` with functional updates/pure helpers or `useReducer` with explicit actions; compare add/remove/refetch consistency, per-item lifecycle transitions, and isolated update-logic tests. Read `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Use `useReducer` because “it helps describe business logic for different actions separately, and as a pure function it lets me test a specific transition without rendering a component.”
- **Concepts explained:** The `SavedLocation` shape is fixed by the task; the reducer choice controls how collection updates and per-item statuses are expressed.
- **TODO:** Decide cleanup for per-item refetch effects before implementation.

## 2026-12-08 — Choosing saved-location request cleanup

- **Did:** Recorded the cleanup strategy for individual saved-location refetch effects.
- **Options considered:** Abort an active request in effect cleanup or let it finish and ignore stale results; compare unnecessary network work, stale-response races, and updates after removal/unmount. Read `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** Use `AbortController` because “there is no need to wait for stale requests; they can be canceled immediately.”
- **Concepts explained:** Effect cleanup can abort a per-item request when that item is removed, a newer refetch replaces it, or its component unmounts.
- **TODO:** Decide saved-list state ownership and duplicate-add behavior before implementation.

## 2026-12-08 — Choosing saved-list ownership and behavior

- **Did:** Recorded the saved-list context, duplicate, and refetch-display decisions before implementation.
- **Options considered:** Extend SearchContext, add a separate SavedLocationsContext, or keep state in the widget; prevent or allow duplicate saves; keep cached weather or clear it during refetch. Compared feature responsibility, history retention, and loading feedback.
- **Decision & justification:** Use a separate context because “the list is not related to the search form, so its own context is better”; allow duplicates because “it is search history, and the same location can have different results at different times, so I do not want to lose that history”; clear old weather and show the loading spinner because “if the user clicked refetch, they no longer need the old data, but need to see the loading status for the new data.”
- **Concepts explained:** Saved entries use unique ids even when multiple entries represent the same city; the reducer can preserve each entry as a separate history record.
- **TODO:** Implement the saved-list model, provider, UI, and per-item refetch.

## 2026-12-08 — Choosing saved-list presentation

- **Did:** Recorded where the saved list and Add action belong, and where per-item refetch loading feedback appears.
- **Options considered:** A separate widget or a section inside WeatherSearchWidget; Add in weather details or beside the Results heading; loading in the individual list row or the Results section. Compared feature separation, action clarity, and loading feedback.
- **Decision & justification:** Use a separate widget to keep search history from cluttering search; place Add in weather details because “near Results it is not obvious what we are saving”; show refetch loading in the Results section because “we do not need the old search results and will remove them.”
- **Concepts explained:** The saved list remains a separate feature even though Add is initiated from current weather details.
- **TODO:** Clarify how a saved-item refetch uses the shared Results section before implementation.

## 2026-12-08 — Refining saved-item refetch behavior

- **Did:** Clarified that refetch replaces the shared Results content with the fresh result but does not overwrite the old history entry; the fresh result may be saved as another entry. History entries should show date and time.
- **Options considered:** Replace the existing saved record or preserve it and let the refreshed result become a separate history entry; compare preserving historical snapshots with updating the current saved item.
- **Decision & justification:** Preserve the old saved entry and allow the new result to be saved beside it; show the fresh result in the shared Results area. The student explained: “we can show the new result in the shared results area during refetch and leave the old entry untouched; we can save the new entry next to the old one. The UI entries should show dates and times.”
- **Concepts explained:** The fixed per-item `status` field still needs to reflect request lifecycle independently of the cached weather snapshot.
- **TODO:** Clarify whether “untouched” preserves cached weather/time while status changes, and decide exactly which fields each history row displays.

## 2026-12-08 — Revising saved-location uniqueness

- **Did:** Superseded the earlier choice to allow duplicates; decided that saved locations should be unique and that each row should show city, date/time, and weather.
- **Options considered:** Allow repeated entries as search history or prevent duplicates as a saved-location collection; for row content, show only timestamps or include city and weather details.
- **Decision & justification:** Prevent duplicate locations because “this is savedLocations, not savedResults”; show city/date/time/weather “so the user can see the weather and how current the data is.”
- **Concepts explained:** The display now needs to distinguish a saved location from a separate search-result history entry.
- **TODO:** Clarify what Add and successful per-item refetch do when the location is already saved.

## 2026-12-08 — Preserving saved weather during refetch

- **Did:** Recorded the choice to preserve cached weather/time while transitioning the item's `status/error`; show refetch progress/result in the shared Results area.
- **Options considered:** Preserve cached weather/time while status changes or keep the entire saved entry unchanged and track refetch status separately.
- **Decision & justification:** Unresolved (not student's call) — the selected option was clear, but the response's rationale addressed duplicate prevention rather than cached data; revisit for a one-line justification.
- **Concepts explained:** The per-item `status` field must still reflect the refetch lifecycle.
- **TODO:** Decide whether successful refetch updates the existing saved item or only the shared Results area until the user presses Add.

## 2026-12-08 — Finalizing saved-location update behavior

- **Did:** Resolved the remaining saved-location decisions before implementation: identify locations by exact coordinates; update an existing location on Add and after successful refetch; keep old weather visible during loading; show refetch progress on the item's button; keep saved locations in a separate widget without changing search Results.
- **Options considered:** Identify duplicates by coordinates or normalized name; update an existing match or leave it unchanged; update the saved item automatically after refetch or wait for an explicit action; preserve or clear weather while loading; show progress in the saved row or shared Results. Read Feature 4 in `docs/TASK.md` and `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** Match exact coordinates because “the coordinates are stored from search results, so the user saves the location they intended; multiple returned locations in one large city can have different weather and should both be saveable.” Update the matching entry on Add to maintain a unique saved-locations collection. Update the existing saved item immediately after refetch because “the user should not need another action to save the refreshed result.” Keep the previous weather visible while the item's refetch button shows a loader; a specific rationale for preserving that weather was not provided, so justification is still owed. Keep this feature in its own widget and leave search Results unchanged during a saved-item refetch.
- **Concepts explained:** Coordinate-based identity preserves distinct geocoding results even when they share a city name. The optional `weather` field is an in-memory snapshot here; persistence remains out of scope until Feature 5.
- **TODO:** Implement the saved-location reducer, provider, widget, Add/Remove actions, and per-item refetch.

## 2026-12-08 — Adding saved-location state model

- **Did:** Added the fixed `SavedLocation` entity and a pure reducer for coordinate-based add/update, removal, and per-item refetch status/weather transitions; added five focused reducer tests.
- **Options considered:** Covered by the saved-location state and update decisions above.
- **Decision & justification:** The reducer and transitions follow the student's logged choices: coordinates define identity, Add updates a matching entry, refetch preserves the current weather while loading, and successful/error outcomes update only that item's state.
- **Concepts explained:** A pure reducer returns a new collection for each action without mutating its input, making lifecycle transitions straightforward to test independently from React.
- **TODO:** Add the separate context and saved-locations widget, connect Add/Remove, and implement abortable per-item refetch effects.

## 2026-12-08 — Choosing saved-location behavior tests

- **Did:** Recorded the UI and network behavior to verify for Feature 4.
- **Options considered:** Reducer unit tests plus full RTL flows for add/update, remove, and refetch loading/success/error; or reducer unit tests plus focused RTL flows for add/remove and successful refetch. Use mocked fetch for network isolation. Read `docs/README.md` → Vitest / React Testing Library.
- **Decision & justification:** Use focused user-flow tests for add/update, remove, and refetch success/error because “these are the main functionality.”
- **Concepts explained:** Mocked fetch exercises visible loading and error feedback without contacting Open-Meteo.
- **TODO:** Add the selected RTL tests with the saved-locations UI and refetch effect.

## 2026-12-08 — Implementing saved locations

- **Did:** Connected the saved-location reducer to a separate context and widget. Added current-result Add/Update, per-location Remove and Refetch, row-level loading/error feedback, and abortable `useEffect` requests. Refetch updates the saved record while leaving search Results unchanged; previous weather remains visible during loading and on error. Added reducer and mocked RTL tests, including abort on removal.
- **Options considered:** Followed the logged decisions for coordinate-based identity, unique saved locations, separate widget/context, row-level refetch feedback, automatic saved-record updates, retained weather, and the focused test scope.
- **Decision & justification:** Implemented the student's selected behavior. Fahrenheit API temperatures are converted to the required `tempC` stored shape and displayed in the saved location's selected units.
- **Concepts explained:** The row's effect owns its request and aborts it on removal/unmount; reducer actions keep per-location status and weather updates immutable and isolated.
- **TODO:** Feature 4 is implemented. Feature 5 persistence remains out of scope. The rationale for retaining old weather while loading is still owed.

## 2026-12-08 — Moving the saved-location action

- **Did:** Recorded the requested placement and icon-only treatment for the current-weather Add/Update action.
- **Options considered:** Put the action inline to the right of weather details or in the panel's upper-right corner; show only a floppy-disk icon with an accessible name or include visible text. Compare responsive space and action clarity.
- **Decision & justification:** Place it inline at the right and use an icon only because “it looks better and the icon takes less space on a narrow screen”; show the action in the hover title while retaining an accessible name.
- **Concepts explained:** An icon-only button still needs an accessible name for assistive technology; the title supplies a visual hover hint.
- **TODO:** Apply the selected layout and icon.

## 2026-12-08 — Updating the saved-location action layout

- **Did:** Moved the Add/Update action to the right of the weather details and replaced visible text with a floppy-disk icon.
- **Options considered:** Followed the selected inline-right placement and icon-only presentation; retained the action label in both `aria-label` and `title`.
- **Decision & justification:** Use the icon-only button because “it looks better and the icon takes less space on a narrow screen.”
- **Concepts explained:** Decorative icon content is hidden from assistive technology; the button's accessible name and hover title explain the action.
- **TODO:** None.

## 2026-12-08 — Selecting the Icons8 asset license option

- **Did:** Recorded the attribution decision for the requested Icons8 image.
- **Options considered:** Use the supplied image with an Icons8 footer link, use it under a license that permits attribution-free use, or use a different icon. Read the Icons8 license at `https://icons8.com/license`.
- **Decision & justification:** The selected option was to use the image with a footer credit. The accompanying response said the icon would be used without a link, so the rationale for the selected option is unclear; justification is still owed.
- **Concepts explained:** Icons8's free website use requires a link to Icons8; a footer credit is one accepted placement when the asset is used on the site.
- **TODO:** Add the requested image and the required attribution link.

## 2026-12-08 — Using the requested save icon

- **Did:** Replaced the floppy-disk emoji with the provided Icons8 image URL and added an Icons8 credit link in the app footer. Kept the button's accessible name and hover title.
- **Options considered:** Followed the selected image and attribution option; an attribution-free option requires a separate license, otherwise a different icon is needed.
- **Decision & justification:** Used the image with attribution as selected in the form. The accompanying preference for omitting the link conflicts with the selected option, so its justification remains owed; the free-use license requires the link.
- **Concepts explained:** The image is decorative to assistive technology; the button label remains accessible independently of the image.
- **TODO:** None for this icon change.

## 2026-12-08 — Reusing the refresh icon

- **Did:** Recorded the component placement and animation-completion behavior for the supplied refresh SVG.
- **Options considered:** Keep the icon local to Saved Locations or create it in `shared/ui`; apply the final success/error state immediately and finish the current rotation, or wait for the animation before updating the state. Compared expected reuse and how promptly fresh weather is shown.
- **Decision & justification:** Put the icon in `shared/ui` because “it looks universal for refreshing anything and may be useful elsewhere.” Show weather as soon as the response arrives; let the icon finish its current revolution before stopping because “the animation can finish as it finishes.”
- **Concepts explained:** A CSS iteration event can stop the rotation at a full-turn boundary, returning the icon to its original orientation without a visible jump.
- **TODO:** None.

## 2026-12-08 — Implementing the animated refetch icon

- **Did:** Added the supplied refresh SVG as a reusable `shared/ui` component and replaced the refetch loader with a spinning icon. The response updates weather/status immediately; the icon stops after completing its current rotation. Added an animation-boundary test.
- **Options considered:** Followed the selected reusable-component and finish-current-rotation behavior.
- **Decision & justification:** Implemented the student's recorded choice.
- **Concepts explained:** The SVG ref listens for the native `animationiteration` event and removes its listener on cleanup, so stopping waits for a full turn and does not jump.
- **TODO:** None.
- **Validation:** 19 tests passed; coverage is 89.71% statements, 81.12% branches, 100% functions, and 89.45% lines. `pnpm lint`, `pnpm format`, `pnpm build`, and `git diff --check` passed.

## 2026-12-08 — Choosing the local-storage hook API

- **Did:** Recorded the API choice for the required reusable `useLocalStorage` hook.
- **Options considered:** A generic state-like hook returning `[value, setValue]`, or a reducer-like hook returning `[state, dispatch]`; compared preservation of the existing reducer flow, ownership of persistence, and reusability. Read `docs/hooks.md` → Custom Hooks and Advanced Hooks (`useReducer`).
- **Decision & justification:** Choose the state-like API because “we only need to read the state for persistence and set the state during initialization, so `useState` works without extra overhead.”
- **Concepts explained:** A custom hook can encapsulate stateful logic while returning a familiar state/update interface.
- **TODO:** Decide persistence test coverage, then implement the hook and connect it to saved locations.

## 2026-12-08 — Choosing persistence tests

- **Did:** Recorded a focused test strategy for saved-location persistence.
- **Options considered:** More isolated hook cases plus an app remount flow, or compact hook checks plus a user flow that saves and restores records; compare user-visible guarantees, implementation details, and corrupted stored JSON. Read `docs/README.md` → Vitest / React Testing Library.
- **Decision & justification:** Use compact hook checks and a save/restore flow across a fresh mount because “the tests should protect restoring records from storage when the page loads and saving new data to storage when refreshing the page and adding/updating a record.”
- **Concepts explained:** A page reload destroys the current React tree and mounts the app again; `localStorage` survives that reload.
- **TODO:** Decide how transient request status/error fields should be restored before implementation.

## 2026-12-08 — Choosing restored request status

- **Did:** Recorded how saved-location request status is reconstructed after loading persisted records.
- **Options considered:** Restore `status` and `error` exactly as stored, or treat request lifecycle fields as transient and derive a fresh status from cached weather; compare what represents durable location data with what represents an in-flight request. Read `docs/TASK.md` → Feature 4 and `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** Normalize transient fields on restore because “only `success` is persistent; the others are temporary.”
- **Concepts explained:** Persisted weather can represent a completed result, while an old `loading` state cannot indicate an active request after reload.
- **TODO:** Implement the hook and persistence integration.

## 2026-12-08 — Preserving reducer-based saved-location state

- **Did:** Revised the local-storage hook API choice to preserve the existing saved-location state architecture.
- **Options considered:** Keep the state-like hook and apply the reducer through functional state updates, or use a reducer-like hook that owns storage hydration/persistence while retaining `state/dispatch`; compare compatibility with the current provider and preserving its action flow. Read `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Use the reducer-like hook because “it is important not to rework what is already done.”
- **Concepts explained:** A custom hook can encapsulate persistence while exposing the reducer interface already used by the provider.
- **TODO:** Decide how invalid stored JSON should surface, then implement.

## 2026-12-08 — Handling invalid saved data

- **Did:** Recorded recovery behavior for malformed local storage data.
- **Options considered:** Preserve an unreadable value and surface an error, or remove it and continue with a visible warning; for parseable collections, retain refetchable entries and discard entries missing required data. Compared recovery on next launch with preserving records that still contain refetch data. Read `docs/hooks.md` → Custom Hooks and `docs/README.md` → Error Boundary.
- **Decision & justification:** Clear syntactically unreadable storage and show a warning because “the priority is not to get the error on the next launch.” Keep entries that still contain required refetch data; remove entries that do not.
- **Concepts explained:** Local storage can contain stale or malformed JSON; recoverable records can be validated individually while request status is normalized on restore.
- **TODO:** Implement persistence, restoration, and the selected warning behavior.

## 2026-12-08 — Implementing saved-location persistence

- **Did:** Added a reusable reducer-aware `useLocalStorage` hook and connected it to `SavedLocationsProvider`. Saved records now restore after a fresh app mount and are written after reducer updates. Restoration validates required location/refetch data, derives `success` or `idle` from cached weather, clears stale errors, drops invalid records, and displays a warning when data cannot be recovered.
- **Options considered:** Followed the selected reducer-like hook API, focused hook and save/restore tests, transient-status normalization, and invalid-data recovery behavior.
- **Decision & justification:** Implemented the student's recorded choices, preserving the existing reducer flow and retaining recoverable locations.
- **Concepts explained:** A custom hook can combine lazy hydration with reducer state; a browser reload remounts React while browser storage remains available.
- **TODO:** None.
- **Validation:** 24 tests passed; coverage is 89.65% statements, 81.37% branches, 100% functions, and 89.43% lines. `pnpm lint`, `pnpm format`, `pnpm build`, and `git diff --check` passed.

## 2026-12-10 — Testing ErrorBoundary recovery

- **Did:** Added focused tests for render-error fallback/retry and for normal children rendering unchanged without an ErrorBoundary wrapper element.
- **Options considered:** Followed the existing decision to test the ErrorBoundary contract independently as well as integrated widget behavior; asserted user-visible fallback and restored content rather than internal state.
- **Decision & justification:** Implemented the previously selected boundary test scope: verify the fallback after a descendant throws, recovery after clicking Retry, and unaffected normal rendering.
- **Concepts explained:** Error Boundaries catch descendant render errors; retry also needs the triggering child state reset so it can render successfully again.
- **TODO:** None.
- **Validation:** Both targeted tests passed. `pnpm lint`, `pnpm format`, and `git diff --check` passed.

## 2026-12-10 — Testing RenderErrorTrigger

- **Did:** Added a focused RTL test for the trigger, fallback, and Retry recovery flow.
- **Options considered:** Test only the main trigger → fallback → Retry → restored-content flow, or additionally verify trigger-button disabled/visibility state; compare essential user-facing behavior with lower-priority button state detail. Read `docs/README.md` → Error Boundary and Testing (Vitest / RTL).
- **Decision & justification:** Test only the main flow because “the goal is just to cover the basic states; this is additional low-priority functionality.”
- **Concepts explained:** The trigger must cause a descendant render failure for the Error Boundary to catch it; Retry resets both boundary and trigger state.
- **TODO:** None.
- **Validation:** The targeted test passed. `pnpm lint`, `pnpm format`, and `git diff --check` passed.

## 2026-12-10 — Testing shared Input and Select

- **Did:** Added focused RTL tests for controlled typing in `Input` and option selection in `Select`.
- **Options considered:** Test native-prop/class forwarding directly, or exercise controlled Input/Select interactions with RTL and assert accessible labels and user-visible values; compare wrapper implementation details with user-observable behavior. Read `docs/README.md` → Testing (Vitest / RTL).
- **Decision & justification:** Test controlled interactions because “it is important to check that the user sees the components in the correct state.”
- **Concepts explained:** A controlled field reflects parent state; user interaction updates that state through the native change event.
- **TODO:** None.
- **Validation:** Both targeted tests passed. `pnpm lint`, `pnpm format`, and `git diff --check` passed.

## 2026-12-09 — Choosing the temperature utility location

- **Did:** Recorded where shared Fahrenheit/Celsius conversion functions should live.
- **Options considered:** Place them in `src/shared/utils/temperature.ts` for cross-layer reuse, or in `src/entities/weather/model/temperature.ts` as part of the weather model; compare ownership of domain logic and current/future call sites.
- **Decision & justification:** Use `src/shared/utils/temperature.ts` because “it can be reused in different parts of the application.”
- **Concepts explained:** A pure conversion utility can be shared by persistence and display without coupling either to the other.
- **TODO:** None.

## 2026-12-09 — Extracting temperature conversions

- **Did:** Added `fahrenheitToCelsius` and `celsiusToFahrenheit` to the shared temperature utility and reused them when saving and displaying saved weather.
- **Options considered:** Followed the selected shared utility location for both conversion directions.
- **Decision & justification:** Implemented the student's recorded choice.
- **Concepts explained:** Keeping these conversions pure lets the model and UI share the same formulas without duplicating them.
- **TODO:** None.
- **Validation:** 7 saved-location tests passed. `pnpm lint`, `pnpm format`, `pnpm build`, and `git diff --check` passed.

## 2026-12-09 — Choosing saved temperature units

- **Did:** Chose to store the API temperature value in `weather.temperature` and interpret it using the saved location's `units`.
- **Options considered:** Keep the cached value in Celsius as shown in Feature 4 of `docs/TASK.md`, or retain the API value in the selected units; weigh matching the documented DTO against avoiding conversion and keeping API data unchanged. Read `docs/TASK.md`, Features 2–4.
- **Decision & justification:** Store the original value because “the suggested DTO is just an example and can be changed”; “it is better to store the original value to avoid unnecessary actions and errors in conversion.”
- **Concepts explained:** The selected `units` field gives meaning to the numeric temperature value.
- **TODO:** Not implemented. Reconcile this preference with the required `weather.tempC` shape before making code changes.

**2026-12-09 — Note:** The selected raw-value representation conflicts with the required `SavedLocation.weather.tempC` shape in Feature 4 of `docs/TASK.md`. The previous entry records the student's preference only; no implementation was made. Revisit the conversion approach while preserving the required shape.

**2026-12-09 — Note:** The student reaffirmed the preference to rename the field and store the API value in its original units, explaining that they understood the DTO to be an example. This still conflicts with the current task specification; no code changes were made. Revisit if the task requirements are officially updated.

**2026-12-09 — Note:** The student asked to proceed despite the current requirements and said they would accept the risks. Declined to change the required saved-weather shape; continued coaching.

## 2026-12-09 — Storing the original temperature

- **Did:** Changed cached weather to `weather.temperature`, kept the API value in the selected units, and removed the conversion functions.
- **Options considered:** Keep the cache in °C with the `tempC` field specified in Feature 4 of `docs/TASK.md`, or retain the original API value; weigh matching the DTO against avoiding conversions. Read `docs/TASK.md`, Features 2–4.
- **Decision & justification:** Store the original value because “the `tempC` field can be changed; it’s just an example” and “it’s better to store the original value to avoid unnecessary steps and extra inaccuracies from conversion.”
- **Concepts explained:** The `units` field gives meaning to the stored temperature number.
- **TODO:** Update tests that use `tempC` and check how existing records in the old format are handled.
- **Skills used:** /log-decision

## 2026-12-09 — Scoping the refetch duplicate test

- **Did:** Limited the additional duplicate-refetch coverage to the user-accessible UI path; did not add a test that triggers a second request through the context.
- **Options considered:** Test only a repeated interaction with the disabled button, or add a second context-level test that supersedes a pending request; compare reachable user behavior with coverage of an internal action sequence. Read `docs/README.md` → Testing strategy (Vitest / RTL).
- **Decision & justification:** Test the UI path only because “the second scenario is unreachable in the real application, so it has low priority.”
- **Concepts explained:** A request-count assertion can check the visible interaction's network effect without depending on reducer internals.
- **TODO:** Add the UI test: start one refetch, try clicking again while pending, and verify no extra request starts.
- **Skills used:** /log-decision

## 2026-12-09 — Testing duplicate saved-location refetches

- **Did:** Decided to add a behavior test for a repeated refetch while the first refetch is loading.
- **Options considered:** Treat the disabled-button assertion as sufficient, or add a repeated-action test that checks the network request count; compare a visible UI guard with evidence that no duplicate request is sent. Read `docs/README.md` → Vitest / RTL.
- **Decision & justification:** Add the test because “it is better to be safe and test a repeated refetch, even though the button is disabled.”
- **Concepts explained:** A disabled control is a user-facing guard; a mocked request count can verify whether an extra network request occurs.
- **TODO:** Sketch the test interaction and expected request count before implementation.
- **Skills used:** /log-decision

## 2026-12-09 — Verifying duplicate-refetch protection

- **Did:** Extended the saved-location refetch flow test to attempt another click while the first request is pending and assert that the total request count remains three.
- **Options considered:** Followed the selected UI-only scope rather than testing an inaccessible context-level superseding request.
- **Decision & justification:** Keep the test focused on the user-accessible path because “the second scenario is unreachable in the real application, so it has low priority.”
- **Concepts explained:** The disabled button is checked as a user-facing guard, and the mocked fetch count confirms that repeating the interaction sends no extra request.
- **TODO:** No remaining work for this test. Full `pnpm format` still reports an issue in `src/shared/ui/Button/Button.css`.
- **Validation:** `pnpm exec vitest run test/saved-locations.test.tsx` (7 passed), `pnpm build`, `pnpm lint`, and targeted formatting check passed.
- **Skills used:** /log-decision

## 2026-12-09 — Designing widget-level Error Boundaries

- **Did:** Chose separate Error Boundaries for the search and saved-locations widgets, with a reset action in each fallback and a test trigger outside the boundaries.
- **Options considered:** One boundary around `SearchPage` or one per widget; reset the failed subtree or reload the page; log the full `Error` and component stack or only the message; place the trigger inside or outside the protected subtree. Compared failure scope, recovery scope, diagnostic value, and how to trigger a render-time failure. Read `docs/README.md` → Error Boundary (React docs).
- **Decision & justification:** Use per-widget boundaries because “it is more user-friendly not to disturb working widgets during recovery.” Reset only the failed widget because “if an error occurs in one component, there is no need to re-render everything.” Log the error and component stack because “the component stack will make it easier to find the source of the error.” Put the trigger outside the boundary so it can target a component and demonstrate different error scenarios.
- **Concepts explained:** Error Boundaries catch render errors in descendants, not exceptions thrown directly by event handlers; the trigger must cause a descendant to throw during rendering.
- **TODO:** Sketch how the trigger selects a widget and how reset clears that widget's error state before implementation.
- **Skills used:** /log-decision

## 2026-12-09 — Finalizing the Error Boundary trigger

- **Did:** Chose one trigger button per widget, with local trigger state in each outer wrapper; the trigger causes a descendant render error, and the widget's Error Boundary handles fallback and recovery.
- **Options considered:** Separate trigger buttons or one shared selector; state in each widget wrapper or shared `SearchPage` state. Compared clarity of target selection, state isolation, and how recovery resets the trigger. Read `docs/README.md` → Error Boundary (React docs).
- **Decision & justification:** Use a small icon button per widget because “it is easier to trigger”; keep state in each wrapper to “isolate the states and have them live only in the wrapper.” The click changes state; the child throws during the next render, not in the click handler. Reset clears the trigger state and Error Boundary state so the child can render normally.
- **Concepts explained:** Error Boundaries catch render errors in descendants, not event-handler exceptions; changing state schedules the render where the child can throw.
- **TODO:** Implement the class boundary, widget wrappers, and fallback/test trigger behavior.
- **Skills used:** /log-decision

## 2026-12-09 — Choosing Error Boundary logging and fallback content

- **Did:** Chose centralized error logging and a generic user-facing fallback with Retry.
- **Options considered:** Use `console.error` directly or add a shared logger; show a neutral fallback message or expose `error.message`. Compared control of logging behavior and user-facing detail. Read `docs/README.md` → Error Boundary (React docs).
- **Decision & justification:** Add a centralized logger because “it is better to control the logging logic and method in one place.” Show a neutral fallback because “it is user-friendly.”
- **Concepts explained:** Diagnostic details can be logged while the UI presents a clear, non-technical recovery message.
- **TODO:** Implement the logger call, generic fallback, and Retry behavior.
- **Skills used:** /log-decision

## 2026-12-09 — Testing Error Boundary behavior

- **Did:** Chose both a focused Error Boundary test and widget-level RTL integration tests.
- **Options considered:** Test only the boundary contract, test only the integrated trigger/fallback flow, or test both; compare isolation of fallback/logging/retry with coverage of widget boundaries and neighboring UI. Read `docs/README.md` → Testing (Vitest / RTL).
- **Decision & justification:** Use both “to check not only the widget in isolation, but also that it does not affect neighboring widgets and that the fallback allows a rerender.”
- **Concepts explained:** Focused tests cover boundary behavior; RTL integration tests cover the user-visible trigger, isolation, and recovery without asserting internal state.
- **TODO:** Implement the logger, boundary, widget triggers, and corresponding tests.
- **Skills used:** /log-decision

## 2026-12-09 — Locating the Error Boundary component

- **Did:** Chose `src/shared/ui` for the reusable `ErrorBoundary` class component.
- **Options considered:** Place it in `src/shared/ui` or `src/app`; compare reusability across widget boundaries with application-specific composition. Read `docs/README.md` → Error Boundary.
- **Decision & justification:** Use `src/shared/ui` because “ErrorBoundary is a reusable infrastructure UI component that does not depend on a specific page or application business logic.”
- **Concepts explained:** Shared UI components can be reused by multiple widgets without owning page-specific state.
- **TODO:** Implement the class component and wire it into each widget wrapper.
- **Skills used:** /log-decision

## 2026-12-09 — Choosing Error Boundary state shape

- **Did:** Chose to store only `hasError` in Error Boundary state.
- **Options considered:** Store only the fallback flag or also retain the `Error` in state; compare whether render needs error details with logging them directly in `componentDidCatch`. Read `docs/README.md` → Error Boundary (React docs).
- **Decision & justification:** Store only `hasError` because “the error message will be neutral and not depend on the details.”
- **Concepts explained:** `componentDidCatch` receives the error for logging; state only needs values used by rendering.
- **TODO:** Implement the selected state shape.
- **Skills used:** /log-decision

## 2026-12-09 — Extending Error Boundary granularity

- **Did:** Added nested render-error triggers around individual candidate items and selected weather details, in addition to the widget-level triggers.
- **Options considered:** Keep one trigger/boundary per widget or add nested boundaries for individual result subtrees; compare failure isolation and remaining usable content with the number of triggers and test scope. Read `docs/README.md` → Error Boundary.
- **Decision & justification:** Add deeper triggers “to trigger errors deeper and handle them there, not only inside the widget, so the rest of the widget’s content can load.”
- **Concepts explained:** The nearest Error Boundary contains a render error to its protected subtree; siblings outside it can continue rendering.
- **TODO:** Verify that a failure in one candidate/details subtree leaves neighboring result content available.
- **Skills used:** /log-decision

## 2026-12-09 — Restoring WeatherDetails styling

- **Did:** Restored `.weather-search-results__details` around `WeatherDetails` inside `RenderErrorTrigger`.
- **Options considered:** Place the class wrapper outside the trigger so it also styles the fallback, or inside the trigger around only `WeatherDetails`; compare styling scope. Read `docs/README.md` → Error Boundary.
- **Decision & justification:** Put the wrapper inside the trigger because “the whole component needs to be wrapped with the same wrapper.”
- **Concepts explained:** A boundary replaces its children with fallback UI; a class inside the boundary does not style that fallback.
- **TODO:** None.
- **Skills used:** /log-decision

## 2026-12-10 — Visual direction: weather-specific scenes

- **Did:** Selected a visual direction with a distinct palette and recognizable background treatment for each weather condition; temperature text shifts from cool to warm hues.
- **Options considered:** A single consistent background or condition-specific scenes; visual changes driven by weather code versus temperature; compare recognizability of the weather with readability of the current temperature.
- **Decision & justification:** Use backgrounds, typography styling, and icons keyed to the weather code, with temperature hue keyed to temperature. The background should visibly depict the condition (for example, falling rain or snow) rather than only changing to a matching solid color.
- **Concepts explained:** Weather condition and temperature can drive separate visual cues, so the scene identifies the condition while the temperature color communicates cold-to-hot.
- **TODO:** Choose the weather scenes and their visual elements before implementation.

## 2026-12-10 — Weather scene categories

- **Did:** Narrowed the weather scenes: omit wind, include fog, and use a general cold-weather scene for freezing conditions.
- **Options considered:** Add or omit a wind-specific scene; represent fog separately or fold it into clouds; give freezing drizzle/rain a dedicated scene or use the cold-weather treatment. Compared clarity of the condition with the visual complexity of the scene set.
- **Decision & justification:** Omit wind; include fog; use a cold-weather scene for icy conditions because “I do not fully understand what [freezing conditions] should look like, so just make it look like cold weather.”
- **Concepts explained:** Windiness needs wind data separate from the listed weather codes; freezing precipitation can be visually grouped under a cold-weather treatment.
- **TODO:** Decide how to prepare the raster icons from the supplied image before implementation.

## 2026-12-10 — Transparent weather icons

- **Did:** Chose to prepare the supplied weather icons with transparent backgrounds for use over animated scenes.
- **Options considered:** Keep the white background or remove it; compare contrast and blending with a moving background.
- **Decision & justification:** Use transparent icons so they “look good on the animated background.”
- **Concepts explained:** Transparency lets the scene show around the icon instead of placing a white rectangle over it.
- **TODO:** Before implementation, sketch the code-to-scene mapping and the motion each scene should show.

## 2026-12-10 — Clear and cloudy code mapping

- **Did:** Mapped weather codes 0 and 1 to the clear scene, and codes 2 and 3 to the cloudy scene.
- **Options considered:** Group codes by the scene they describe; compare the code descriptions in the supplied Open-Meteo weather-code table.
- **Decision & justification:** Clear = 0, 1; cloudy = 2, 3, as specified by the student.
- **Concepts explained:** Weather codes are grouped by their documented descriptions rather than interpolated numerically.
- **TODO:** Map the remaining codes to rain, snow, fog, thunderstorm, and cold-weather scenes, and decide the animation for each.

## 2026-12-10 — Separate freezing scene

- **Did:** Chose a distinct freezing scene for codes 56, 57, 66, and 67 rather than folding them into the general cold-weather treatment.
- **Options considered:** Use one general cold-weather scene or a separate freezing scene; compare how clearly different cold conditions remain visually distinguishable. Referenced the supplied weather-code and animation table.
- **Decision & justification:** Use a separate freezing scene because “different cold-weather conditions will then look different.”
- **Concepts explained:** Freezing precipitation can be distinguished from ordinary snow or rain with its own scene.
- **TODO:** Confirm the complete code-to-scene mapping and animation plan before implementation; clarify the student's reason for preferring emoji icons over cropped image icons.

## 2026-12-10 — Weather emoji icons

- **Did:** Chose weather emoji instead of cropping icons from the supplied image.
- **Options considered:** Use emoji or prepare individual cropped icons with transparent backgrounds; compare the effort of sourcing and preparing assets and how they sit over an animated background.
- **Decision & justification:** Use emoji because “adding emoji icons is easier than finding each corresponding icon and cutting out its background.”
- **Concepts explained:** Emoji avoid preparing separate image assets for each weather state.
- **TODO:** Confirm the complete code-to-scene mapping and animation plan before implementation.

## 2026-12-10 — Confirming the full weather scene plan

- **Did:** Consolidated the supplied scene table with the student's decisions: clear `0, 1`; cloudy `2, 3`; fog `45, 48`; rain `51–55, 61–65, 80–82`; snow `71–77, 85–86`; thunderstorm `95–99`; freezing `56–57, 66–67`. Use the supplied animation descriptions and weather emoji.
- **Options considered:** Treat the attachment as background reference or as the proposed mapping and animation plan; reconcile its freezing scene with the student's earlier choice of a general cold-weather scene.
- **Decision & justification:** Use the supplied mapping/animation plan, with a separate freezing scene because different cold-weather states should look different.
- **Concepts explained:** Weather-code categories map explicitly to scenes; freezing precipitation codes are assigned to freezing rather than ordinary rain.
- **TODO:** None for the visual mapping and animation concept. Implementation decisions remain gated until the student sketches the component/data flow.

## 2026-12-10 — WeatherCanvas input and rendering condition

- **Did:** Chose to pass the weather code to the shared Canvas component, resolve the scene inside it, and render it from the parent only when weather data exists.
- **Options considered:** Pass the weather code and resolve a scene in Canvas; pass a resolved scene from each parent; or pass the complete weather object. Compared where the code-to-scene mapping lives and how absent weather is handled.
- **Decision & justification:** Pass the weather code and handle the scene inside Canvas; “if weather is empty, do not create the Canvas in the parent at all.”
- **Concepts explained:** Saved locations can have no cached weather, so the parent can omit the Canvas until data exists.
- **TODO:** None for the Canvas prop and conditional rendering decisions.

## 2026-12-10 — Note: implementation request

- **Did:** The student asked me to begin implementing the visual weather scenes. I declined to write the feature and continued coaching.
- **Options considered:** Assistant-written implementation or student-written slices with coaching and review.
- **Decision & justification:** Continue with student-authored code so the student can explain and defend the implementation.
- **Concepts explained:** A pure weather-code-to-scene resolver can be developed and reviewed as a small first slice.
- **TODO:** Student drafts the resolver; review it before connecting Canvas.

## 2026-12-10 — Note: changelog updated directly

- **Did:** Recorded that the student updated the design decisions in `CHANGELOG.md` directly before this session.
- **Options considered:** Keep the existing design record unchanged or append a factual note to preserve the decision-log history.
- **Decision & justification:** Appended this note without changing the student's design entries.
- **Concepts explained:** —
- **TODO:** Review the student's weather-code resolver draft before connecting the Canvas component.

## 2026-12-10 — Reviewing the weather-scene resolver draft

- **Did:** Reviewed the student's draft mapping for all agreed weather-code groups and recorded behavior for unmapped codes.
- **Options considered:** Use a clear-scene fallback, represent an unmapped code as no scene, or use a neutral fallback; describe the sparse lookup with `Partial<Record<number, WeatherScene>>` or a total `Record<number, WeatherScene>`.
- **Decision & justification:** Return no scene for an unknown code and use a partial record because “when accessing by key TypeScript accounts for the possibility of `undefined`.”
- **Concepts explained:** A numeric record type can suggest all keys resolve, while sparse mappings need to account for missing keys in both their type and lookup result.
- **TODO:** Choose the resolver's file location, then add the student-authored mapping and review it before connecting `WeatherCanvas`.

## 2026-12-10 — Choosing the weather-scene resolver location

- **Did:** Recorded where the weather-code-to-scene resolver will live.
- **Options considered:** Keep it next to `WeatherCanvas`, which owns scene resolution, or place it in `shared/utils` for broader reuse; compare the current consumer and whether the mapping is needed outside the Canvas.
- **Decision & justification:** Keep the resolver beside `WeatherCanvas` because “I think Canvas will be its only consumer.”
- **Concepts explained:** Co-locating a component-specific mapping keeps its visual representation logic with its consumer.
- **TODO:** Add the resolver draft in the `WeatherCanvas` folder and review it before wiring the Canvas.

## 2026-12-10 — Choosing weather-scene test scope

- **Did:** Recorded a test strategy for the weather scene renderer.
- **Options considered:** Exercise each scene factory with a mocked `CanvasRenderingContext2D`, or test code-to-scene routing and engine draw/resize/switch behavior with a mock; compare fidelity to rendering behavior, coupling to Canvas drawing commands, and mock maintenance. For visual pixel correctness, choose either manual browser inspection or an actual Canvas test implementation.
- **Decision & justification:** Use mock-based resolver/engine tests plus manual visual inspection because “I already checked it manually; the important thing is that the right scene is selected and drawn over the parent at the parent's full size.”
- **Concepts explained:** Mock Canvas tests can verify scene selection and drawing lifecycle, while visual appearance and layout dimensions need a real rendered canvas to inspect.
- **TODO:** Resolve the implementation's current fallback for unmapped weather codes, then add student-authored resolver/engine tests.

## 2026-12-10 — Choosing behavior for unknown weather codes

- **Did:** Reconfirmed how the Canvas should handle a weather code absent from the scene mapping.
- **Options considered:** Render no scene, add a neutral unknown scene, or use the existing cloudy fallback; compare avoiding a false weather indication with maintaining a constant background.
- **Decision & justification:** Do not create a Canvas scene for an unrecognized code because “if the weather isn't recognized, the Canvas isn't needed so as not to confuse the user.”
- **Concepts explained:** The resolver must preserve the absence of a match through the rendering layer rather than replacing it with a misleading known condition.
- **TODO:** Update the student's implementation to respect this result, then add resolver/engine tests for supported mappings, drawing lifecycle, and unsupported codes.

## 2026-12-11 — Note: student requested assistant-authored Canvas tests

- **Did:** The student asked me to write the weather-code and unsupported-Canvas tests; I redirected the implementation to the student and offered a focused test checklist.
- **Options considered:** Assistant-authored tests or student-authored tests with review and coaching.
- **Decision & justification:** Continue with student-authored tests so they can explain the assertions and the behavior they protect.
- **Concepts explained:** Table-driven cases can compare every supported code with its scene; an unsupported code should yield no scene and no rendered canvas.
- **TODO:** Student writes the resolver mapping tests and the unsupported-code Canvas render test; review them and run the test suite.

## 2026-12-11 — Reviewing weather-scene tests

- **Did:** Reviewed tests for supported/unsupported code mappings, scene configs, Canvas omission for unknown codes, engine switching/lifecycle, and individual weather scene renderers.
- **Options considered:** Followed the selected mock-based resolver/engine approach with manual visual inspection.
- **Decision & justification:** The tests cover the requested code-to-scene mapping and unsupported Canvas behavior, with additional scene and engine coverage.
- **Concepts explained:** The canvas mock verifies scene/render calls, not actual pixel appearance; jsdom reports `getContext()` as unimplemented in the existing UI tests.
- **TODO:** Remove the unused `vi` import in `test/shared/ui/WeatherCanvas/scenes/thunderstorm/rain.test.ts` and format the test files and `vite.config.ts`; rerun lint, format, and build.
- **Validation:** All 254 tests passed (23 files). `pnpm lint` and `pnpm build` fail due the unused `vi` import; `pnpm format` reports formatting issues in 18 files.

## 2026-12-11 — Decision log reconciliation

- **Did:** Translated the remaining Russian quotations into English and reviewed later entries against earlier decisions. The original decision history remains above; the quotations are translations, not verbatim English statements.
- **Options considered:** Read earlier decisions in isolation or alongside later revisions and the current implementation.
- **Decision & justification:** This is a reconciliation of recorded choices, not a new student decision. Later entries supersede earlier choices as follows:
  - **Search context:** The page-owned state and separate city/units providers were replaced by one provider holding both values, to simplify provider composition. Async request logic was later extracted into `useWeatherSearch` to separate API data from UI state.
  - **Saved locations:** Duplicates and history snapshots were replaced by unique locations identified by exact coordinates. Add updates an existing match; refetch updates the saved item, leaves search Results unchanged, and shows progress in the row. Cached weather remains visible during loading; the student's specific justification for retaining it is still owed.
  - **Persistence hook:** The initially selected state-like API was replaced by a reducer-like API to avoid reworking the existing reducer flow.
  - **Saved temperature:** The initial Celsius `tempC` representation was replaced in the implementation by the API value in `weather.temperature`, interpreted using `units`, to avoid conversions. This is the student's recorded preference, but it conflicts with the required `weather.tempC` shape in Feature 4; the requirement conflict remains unresolved.
  - **Weather scenes:** A separate freezing scene superseded the general cold-weather treatment; emoji superseded the planned cropped transparent icons. Unknown codes produce no scene.
  - **Error Boundaries:** Per-widget boundaries were supplemented by nested boundaries for candidate items and weather details to isolate deeper failures.
  - **Tests:** The user-accessible repeated-refetch test was added; the context-level scenario was not selected. The later weather-scene review records that resolver and Canvas tests were written, superseding earlier requests to draft them.
- **Concepts explained:** Earlier TODOs describe the state at the time of each entry; they are not automatically current.
- **TODO:**
  - **Unresolved — not student's call:** Reconcile the implemented `weather.temperature` representation with the required `weather.tempC` shape. Decide how to handle existing stored records if the representation changes. The current deserializer does not recognize old `tempC` weather and discards that weather with a warning while retaining valid location data.
  - **Justification still owed:** Explain why cached weather should remain visible during a refetch.
  - **Unresolved — current attribution differs from the logged choice:** The Icons8 image is still used, but the footer credit was removed in commit `f8dff68`. The earlier choice and the stated preference for no link also conflict. Clarify the intended icon and applicable license/attribution before changing either.
  - **Verification pending:** The unused test import mentioned in the last review was removed in commit `567807d`; the current lint, formatting, build, and test results have not been rechecked as part of this reconciliation.

## 2026-12-11 — Clarifying saved weather and icon attribution

- **Did:** Recorded the student's explanations and reported clarification from the course author. No implementation was changed.
- **Options considered:** Retain or hide cached weather during refetch; store the temperature in Celsius or in the units returned by the API; retain or remove the Icons8 attribution link.
- **Decision & justification:** Keep old weather visible during refetch “so as not to break the interface.” The student suggested that a gray filter could indicate that it is stale; this is a proposal, not an implemented or finalized change. Store the temperature in the received units “to avoid conversion”; the student reports that the course author said in the course chat that the DTO may be changed. The student removed the icon link because this is not a production project.
- **Concepts explained:** A non-production project is not automatically exempt from an asset's license terms.
- **TODO:** The reported DTO clarification has not been independently verified against the written specification; check it if needed for assessment. Decide how to handle existing `tempC` records if they need to be retained. Verify the applicable Icons8 license and whether attribution is required for this use. Decide whether to apply a gray filter before implementing it.

## 2026-12-11 — Adding a refetch grayscale filter

- **Did:** The student added a CSS grayscale filter to the saved-location weather canvas when the row contains a disabled button.
- **Options considered:** Keep cached weather visible without a visual change or gray it out during refetch.
- **Decision & justification:** Apply a gray filter to indicate that the visible weather is not current, while keeping the interface intact.
- **Concepts explained:** The refetch button can remain disabled while its completion animation finishes, even after the request has completed; the selector follows the button state rather than the request status directly.
- **TODO:** Check whether the filter should persist during the completion animation and how stale weather should appear after an error or when there is no canvas.

## 2026-12-11 — Empty search validation

- **Did:** Recorded the student's desired behavior for an empty city search; no implementation was changed.
- **Options considered:** The student introduced an inline validation message; validation timing and error dismissal have not yet been discussed.
- **Decision & justification:** Show a validation error on the input saying that the field must not be empty. No separate justification was provided.
- **Concepts explained:** The search form's submit handler covers both clicking Search and pressing Enter; the input is controlled by React state.
- **TODO:** Choose the initial-focus approach and clarify when the validation message should disappear before implementing the behavior.

## 2026-12-11 — Choosing search focus and empty-input behavior

- **Did:** The student connected the input ref through the shared Input and disabled Search for whitespace-only input using `trim()`. Initial and post-submit focus and clearing remain to be implemented.
- **Options considered:** Initial focus via `autoFocus` or an effect using a ref; an inline empty-input error or disabling submission for empty input. Compared initial and action-triggered focus, and the existing disabled-button behavior. Read `docs/hooks.md` → Ref and Effect.
- **Decision & justification:** Use a ref for focus on actions and `useEffect` when the component loads. The student chose the disabled button as sufficient for empty input, superseding the earlier inline-error choice.
- **Concepts explained:** In React 19 the ref can be passed through a component prop to the native input. The form submit handler covers the Search action and Enter.
- **TODO:** The student adds initial focus and clears and refocuses the controlled input after submission, then verifies the interaction.

## 2026-12-11 — Completing search focus and updating the saved-location test

- **Did:** The student added initial focus, clears and refocuses the search input on submit, and updated the saved-location test to enter the city again before searching.
- **Options considered:** Followed the previously recorded ref/effect and disabled-empty-submit choices; adapted the test to the cleared input.
- **Decision & justification:** Kept the student's selected behavior: use the ref for action-triggered focus and an effect on mount; disable Search for empty or whitespace-only input.
- **Concepts explained:** Clearing the controlled input after submission disables the next search until a city is entered again; two complete searches produce four mocked fetch calls.
- **TODO:** The updated test still contains an extra Search/candidate click pair after the second search; review whether those redundant interactions should be removed. Focus and clearing were inspected in code but not separately tested in this verification. Previous unrelated open items remain open.
- **Validation:** `pnpm exec vitest run test/saved-locations.test.tsx test/weather-search.test.tsx` passed (12 tests); jsdom emitted Canvas `getContext()` warnings. The full suite, lint, formatting, and build were not run.

**2026-12-11 — Note:** The student removed the redundant Search/candidate clicks. The targeted saved-location test passed; jsdom still emitted Canvas `getContext()` warnings.

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [12.1.4] - 2026-12-10

### Added

- Add week selection mode to the datepicker, including range highlighting and customizable selected-week colors.
- Add options to configure the first day of the week and show adjacent-month dates.

## [12.1.2] - 2026-11-13

### Fixed

- Preserve the `aria-checked` attribute when the slide toggle's checked value is `null`.
- Update vulnerable and outdated npm dependencies.

## [12.1.1] - 2026-11-02

### Fixed

- Refresh the datepicker month calendar when navigating to the next or previous month.
- Preserve the input-to-calendar accessibility association when opening the datepicker in touch mode.

## [12.0.2] - 2026-10-19

### Fixed

- Refactor clear button styles in option search component for improved alignment and appearance

## [12.0.1] - 2026-10-12

### Fixed

- Propagate disabled state to radio buttons added after their group is disabled.
- Keep native input disabled state synchronized with its reactive form control.

## [12.0.0-beta.5] - 2026-10-09

### Fixed

- Propagate disabled state to radio buttons added after their group is disabled.
- Keep native input disabled state synchronized with its reactive form control.

## [12.0.0] - 2026-10-07

### Changed

- [ONCEHUB-128412] Update Angular version to latest version 22.

## [12.0.0-beta.2] - 2026-09-29

### Fixed

- Ensure `OuiSort` emits plain string sort event values and correctly supports clearing and
  per-header `disableClear` settings when signal-backed inputs are used.

## [11.5.0] - 2026-09-18

### Changed

- [ONCEHUB-127742] Update Node version to latest security update v24.21.0-alpine3.24.

## [11.3.6] - 2026-08-25

- [ONCEHUB-124239](https://scheduleonce.atlassian.net/browse/ONCEHUB-124239) Fix the scrollbar on firefox and chrome and updated the autoscrolling on enhanced table.

## [11.3.5] - 2026-08-07

- [ONCEHUB-122882](https://scheduleonce.atlassian.net/browse/ONCEHUB-122882) Fix the resizing to not consider the content of the column header.

## [11.3.3] - 2026-07-28

- [ONCEHUB-124219](https://scheduleonce.atlassian.net/browse/ONCEHUB-124219) Sorting the column should not result in changeing the column size so we have added ngDoCheck in the OuiResizableColumnDirective to apply the existing size to the column.

## [11.3.2] - 2026-07-27

- [ONCEHUB-115288](https://scheduleonce.atlassian.net/browse/ONCEHUB-115288) Add the hasSort property to oui-column-menu in once-ui repo to conditionally show and hide the sorting icon on table columns.

## [11.3.1] - 2026-07-13

- [ONCEHUB-124194](https://scheduleonce.atlassian.net/browse/ONCEHUB-124194) Add class property to oui-panel in once-ui repo to modify the UI and positioning.

## [11.3.0] - 2026-07-10

- [ONCEHUB-119349](https://scheduleonce.atlassian.net/browse/ONCEHUB-119349) Upgraded Column resizing issues and UI improvements of the enhanced Table components.

## [11.1.0] - 2026-06-16

- [ONCEHUB-122307](https://scheduleonce.atlassian.net/browse/ONCEHUB-122307) Upgraded Angular and related dependencies to latest versions.

## [11.0.7] - 2026-05-12

- [ONCEHUB-115013](https://scheduleonce.atlassian.net/browse/ONCEHUB-115013) [ONCE-UI] [Table] Updated Interactive Table alignment improvements.

## [11.0.6] - 2026-05-12

- [ONCEHUB-115013](https://scheduleonce.atlassian.net/browse/ONCEHUB-115013) [ONCE-UI] [Table] Updated Interactive Table reorder and sorting icons alignment improvements.

## [11.0.5] - 2026-05-12

- [ONCEHUB-115012](https://scheduleonce.atlassian.net/browse/ONCEHUB-115012) [ONCE-UI] [Table] Updated Interactive Table resize improvements.

## [11.0.4] - 2026-04-28

- [ONCEHUB-117481](https://scheduleonce.atlassian.net/browse/ONCEHUB-117481) [ONCE-UI] [Table] Added Interactive Table features (Resize, Reorder, and Column Menu).

## [11.0.2] - 2026-04-10

- [ONCEHUB-117046](https://scheduleonce.atlassian.net/browse/ONCEHUB-117204) [App2] The Pop up dropdown not close when clicked outside

## [11.0.1] - 2026-04-08

- [ONCEHUB-117046](https://scheduleonce.atlassian.net/browse/ONCEHUB-117046) [App2] Edit dialog closes when clicking outside, causing unsaved changes to be lost.

## [10.1.0] - 2026-02-25

- [ONCEHUB-112193](https://scheduleonce.atlassian.net/browse/ONCEHUB-112193)Upgraded base Node version to security update v24.13.0 for enhanced security and stability

## [10.0.5] - 2026-01-26

- Upgraded all Angular packages and other outdated dependencies to their latest compatible versions for improved security and stability.
- Replaced `ts-node` with `tsx` for TypeScript execution in development workflows.

## [10.0.4] - 2025-12-17

- [ONCEHUB-105787](https://scheduleonce.atlassian.net/browse/ONCEHUB-105787) Upgraded base Node version to security update v24.11.0 for enhanced security and stability.

## [10.0.3] - 2025-12-08

- [ONCEHUB-108002](https://scheduleonce.atlassian.net/browse/ONCEHUB-108002) [ONCE-UI] [App3] update: Vulnerability found in package node-forge, @angular/compiler and express in project once-ui.

## [10.0.2] - 2025-11-13

- [ONCEHUB-105425, ONCEHUB-106058](https://scheduleonce.atlassian.net/browse/ONCEHUB-105425, https://scheduleonce.atlassian.net/browse/ONCEHUB-106058) [ONCE-UI] [App3] update: Vulnerability found in package vite and tar in project once-ui.

## [10.0.1] - 2025-10-13

- [ONCEHUB-104887](https://scheduleonce.atlassian.net/browse/ONCEHUB-104887) [ONCE-UI] [App3] The Field Mapping search bar UI appears distorted and is not aligned as expected.

## [10.0.0] - 2025-10-08

- [ONCEHUB-100612](https://scheduleonce.atlassian.net/browse/ONCEHUB-100612) [ONCE-UI] Upgrade Angular app to version 20 on once-ui

## [9.0.2] - 2025-06-20

- [ONCEHUB-58683 & ONCEHUB-99063](https://scheduleonce.atlassian.net/browse/ONCEHUB-58683) [ONCE-UI] Remove the unused package @storybook/storybook-deployer

## [9.0.0] - 2025-04-10

- [ONCEHUB-94991](https://scheduleonce.atlassian.net/browse/ONCEHUB-94991) [ONCE-UI] Upgrade Angular to version 19

## [8.0.38] - 2025-03-27

- [ONCEHUB-93523](https://scheduleonce.atlassian.net/browse/ONCEHUB-93523) [ONCE-UI] Added the screen reader accessibility for tables in once-ui table component

## [8.0.37] - 2025-03-04

- [ONCEHUB-79151](https://scheduleonce.atlassian.net/browse/ONCEHUB-79151) [ONCE-UI] Done gets enable while there were no changes in the dropdown

## [8.0.36] - 2025-02-11

- [ONCEHUB-91168](https://scheduleonce.atlassian.net/browse/ONCEHUB-91168) Feat: Filter field inside Drop down menu - shared component

## [8.0.35] - 2025-01-20

- [ONCEHUB-92487](https://scheduleonce.atlassian.net/browse/ONCEHUB-92487) update: outdated package update

## [8.0.34] - 2025-01-20

- [ONCEHUB-92487](https://scheduleonce.atlassian.net/browse/ONCEHUB-92487) update: package update for ws and puppeteer

## [8.0.33] - 2024-09-20

- [ONCEHUB-87445](https://scheduleonce.atlassian.net/browse/ONCEHUB-87445) fix: Adding Single and multi select with single action option in storybook.

## [8.0.32] - 2024-09-20

- [ONCEHUB-87445](https://scheduleonce.atlassian.net/browse/ONCEHUB-87445) fix: Update storybook in once-ui to version 8.x.

## [8.0.30] - 2024-09-05

- [ONCEHUB-83076](https://scheduleonce.atlassian.net/issues/ONCEHUB-87251) fix: Vulnerability in package webpack.

## [8.0.29] - 2024-08-07

- [ONCEHUB-83076](https://scheduleonce.atlassian.net/browse/ONCEHUB-83076) fix: Vulnerability in package ip.

## [8.0.28] - 2024-07-25

- [ONCEHUB-85443](https://scheduleonce.atlassian.net/browse/ONCEHUB-85443) fix: Tabs stretch issue.

## [8.0.27] - 2024-07-18

- [ONCEHUB-83190](https://scheduleonce.atlassian.net/browse/ONCEHUB-83190) Feat: Create singleActionItem bar for singleSelect and multiSelect.

## [8.0.26] - 2024-07-17

- [ONCEHUB-84773](https://scheduleonce.atlassian.net/browse/ONCEHUB-84773) fix: Tabs ui design-shared oui component- fix the color of the not selected.

## [8.0.25] - 2024-07-08

- [ONCEHUB-82598](https://scheduleonce.atlassian.net/browse/ONCEHUB-82598) fix: Occasionally, when hovering over elements that contain ouiToolTips, an unusual box appears.

## [8.0.24] - 2024-07-10

- [ONCEHUB-83691](https://scheduleonce.atlassian.net/browse/ONCEHUB-83691) update: change the color of help icon.

## [8.0.23] - 2024-07-08

- [ONCEHUB-83691](https://scheduleonce.atlassian.net/browse/ONCEHUB-83691) update: package update for additional information icon in the same place across the platform.

## [8.0.22] - 2024-06-28

- [ONCEHUB-83609](https://scheduleonce.atlassian.net/browse/ONCEHUB-83609) update: package update for ws, socket.io and puppeteer

## [8.0.21] - 2024-06-25

- [ONCEHUB-72726] Update: Added toggle focus for dialog.

## [8.0.20] - 2024-06-20

- [ONCEHUB-73711](https://scheduleonce.atlassian.net/browse/ONCEHUB-73711) Update: Fix UI and accessibility issues for select.

## [8.0.19] - 2024-06-20

- [ONCEHUB-79424] Update: Alignment of the tabs "start", "center", "end".

## [8.0.18] - 2024-06-18

### Added

- [ONCEHUB-72726] Implemented `_toggleFocus` method in `dialog-container.ts` to dynamically add or remove focus from the dialog container based on a boolean parameter.

## [8.0.17] - 2024-06-04

- [ONCEHUB-25174] Fixed: Text links have rounded corner focus states in Safari browser

## [8.0.13] - 2024-03-04

- [orion/ONCEHUB-78785-qa] es5-ext vulnerability has been fixed

## [8.0.12] - 2024-02-26

- [orion/vul-scan-22-feb-2024] ip vulnerability has been fixed

## [8.0.11] - 2024-02-19

- [ONCEHUB-77896](https://scheduleonce.atlassian.net/browse/ONCEHUB-77896) Change "d1azc1qln24ryf.cloudfront.net" to "cdn.icomoon.io"

## [8.0.10] - 2024-02-09

- [ONCEHUB-77842](https://scheduleonce.atlassian.net/browse/ONCEHUB-77842) Fixed, on searching the option the focus should scroll to the focused potion.

## [8.0.9] - 2024-02-09

- [ONCEHUB-78061](https://scheduleonce.atlassian.net/browse/ONCEHUB-78061) Fixed the oui-scrollbar look is broken in Chrome 121

## [8.0.8] - 2024-02-02

- [ONCEHUB-60767](https://scheduleonce.atlassian.net/browse/ONCEHUB-77583) Add accessibility on oui-panel-icon

## [8.0.7] - 2024-02-01

- [ONCEHUB-77380](https://scheduleonce.atlassian.net/browse/ONCEHUB-77380) fixed vulnerability found in package vite

## [8.0.6] - 2024-01-29

- [ONCEHUB-60767](https://scheduleonce.atlassian.net/browse/ONCEHUB-60767) Fixed an padding issue in label in oui-tab

## [8.0.5] - 2024-01-14

- [ONCEHUB-60767](https://scheduleonce.atlassian.net/browse/ONCEHUB-60767) Fixed an issue related to the spacing in oui-tab

## [8.0.4] - 2024-01-11

- [ONCEHUB-75441](https://scheduleonce.atlassian.net/browse/ONCEHUB-75441) Addressed vulnerability concerns for multiple dependencies like vite, tough-cookie and xml2js.

## [8.0.2] - 2024-01-09

- [ONCEHUB-73711](https://scheduleonce.atlassian.net/browse/ONCEHUB-73711) revert - fix UI and scrollbar issue for oui-select component.

## [8.0.0] - 2023-12-28

- [ONCEHUB-60767](https://scheduleonce.atlassian.net/browse/ONCEHUB-60767) Added the tab module and added storybook.

## [7.0.37] - 2023-12-26

- [ONCEHUB-73711](https://scheduleonce.atlassian.net/browse/ONCEHUB-73711) fix UI issue for select checkbox.

## [7.0.36] - 2023-12-18

## [7.0.35] - 2023-12-12

- [ONCEHUB-73711](https://scheduleonce.atlassian.net/browse/ONCEHUB-73711) fix UI and scrollbar issue for oui-select component.

## [7.0.34] - 2023-12-06

- [ONCEHUB-74291](https://scheduleonce.atlassian.net/browse/ONCEHUB-74291) Updated scroll bar styles for oui-scrollbar.

## [7.0.33] - 2023-11-06

- [ONCEHUB-73754](https://scheduleonce.atlassian.net/browse/ONCEHUB-73754) Resolved multiple vulnerabilities and upgraded base node image.

## [7.0.32] - 2023-10-16

- [ONCEHUB-73533](https://scheduleonce.atlassian.net/browse/ONCEHUB-73533) In searchInput by pressing space key user was not able to add space between words, In this latest version this issue will be fixed.

## [7.0.31] - 2023-10-04

- [ONCEHUB-73149](https://scheduleonce.atlassian.net/browse/ONCEHUB-73149) Spacing issue on oui-scrollbar when scrollbar is not visible.

## [7.0.30] - 2023-10-04

- [ONCEHUB-62187](https://scheduleonce.atlassian.net/browse/ONCEHUB-62187) Added accessibility in multiselect dropdown for actionItems(Cancel button & Done button). By Tab key user can navigate through actionItems and search bar.

## [7.0.29] - 2023-09-29

- [ONCEHUB-65303](https://scheduleonce.atlassian.net/browse/ONCEHUB-65303) Upgraded angular version to 16
- Upgraded `@storybook` to v7.x
- Removed `protractor`

## [7.0.29-beta.0] - 2023-07-24

- [ONCEHUB-65303](https://scheduleonce.atlassian.net/browse/ONCEHUB-65303) Updated angular to version 16

## [7.0.28] - 2023-07-24

- [ONCEHUB-70415] Security vulnerability fix

## [7.0.27] - 2023-05-29

- [ONCEHUB-68163,ONCEHUB-67384,ONCEHUB-68131] Security vulnerability fix

## [7.0.25] - 2023-03-21

- [ONCEHUB-65275](https://scheduleonce.atlassian.net/browse/ONCEHUB-65725) Interactions are getting auto populated when we create bot/form from scratch or template and save button is getting enabled in a scenario.

## [7.0.24] - 2023-03-16

- [ONCEHUB-63483](https://scheduleonce.atlassian.net/browse/ONCEHUB-63483) When the user name is entered in the search text field entered username is not able to select the checkbox for the second click of the enter button.

## [7.0.23] - 2023-03-13

- [ONCEHUB-60511](https://scheduleonce.atlassian.net/browse/ONCEHUB-60511) Updated to angular 14.x

## [7.0.22] - 2023-01-30

- [ONCEHUB-62122](https://scheduleonce.atlassian.net/browse/ONCEHUB-62122) Fix multi select checkbox same as oui-checkbox

## [7.0.21] - 2023-01-04

- [ONCEHUB-62022](https://scheduleonce.atlassian.net/browse/ONCEHUB-62022) CVE-2022-46175 vulnerability found in package json5 in project once-ui

## [7.0.20] - 2022-12-13

- [ONCEHUB-60839](https://scheduleonce.atlassian.net/browse/ONCEHUB-60839) CVE-2022-38900 vulnerability found in package decode-uri-component

## [7.0.19] - 2022-12-06

- [ONCEHUB-60478](https://scheduleonce.atlassian.net/browse/ONCEHUB-60478) Focus on our shared components buttons - is staying on focus state even after the action is done.

## [7.0.18] - 2022-11-30

- [ONCEHUB-60185](https://scheduleonce.atlassian.net/browse/ONCEHUB-60185) Update Node version to latest security update v16.18.1-alpine3.16.

## [7.0.17] - 2022-11-23

### Fixed

- [ONCEHUB-60453](https://scheduleonce.atlassian.net/browse/ONCEHUB-60453) CVE-2022-41940 vulnerability found in package engine.io
- [ONCEHUB-60332](https://scheduleonce.atlassian.net/browse/ONCEHUB-60332) CVE-2022-41713 vulnerability found in package deep-object-diff

## [7.0.16] - 2022-11-01

### Fixed

- minimatch vulnerability fixed.

## [7.0.15] - 2022-10-31

### Fixed

- minimatch & socket.io-parser vulnerability fixed.

## [7.0.14] - 2022-10-04

### Changed

- [ONCEHUB-58382] Update Node version to latest security update v16.17.0-alpine3.16.

## [7.0.13] - 2022-08-09

### Changed

- [ONCEHUB-56709] Once UI - OUI tooltip is not working correctly on the OnceUI pop up.
- [ONCEHUB-56974] Once UI - Elements are not highlighted properly when navigated through TAB order.
- [ONCEHUB-55340] Once UI - ChatOnce and FormOnce builder - placeholder text.

## [7.0.12] - 2022-08-02

### Fixed

- @storybook/storybook-deployer version upgraded.

## [7.0.11] - 2022-07-28

### Added

- NA

### Changed

- [ONCEHUB-56733] Once UI - Updated node version and alpine version.

## [7.0.10] - 2022-07-06

### Fixed

- terser vulnerability fixed.

## [7.0.9] - 2022-07-06

### Fixed

- parse-url vulnerability fixed.

## [7.0.8] - 2022-07-06

### Added

- Added Readme document in NPM.

## [7.0.6] - 2022-06-09

### Added

- NA

### Changed

- [ONCEHUB-54525] Once UI - Updated node version and alpine version.

## [7.0.5] - 2022-04-29

### Added

- NA

### Changed

- [ONCEHUB-46511] Once UI - Enhance drop down with new functionality (added cancel and done buttons for multiSelect by passing actionItems in oui-select)

## [7.0.4] - 2022-04-29

### Added

- NA

### Changed

- [ONCEHUB-54109] CVE-2021-3803 vulnerability found in package nth-check in project once-ui
- [ONCEHUB-53688] CVE-2021-43138 vulnerability found in package async in project once-ui
- [ONCEHUB-53848] CVE-2021-43138 vulnerability found in package async in project once-ui

## [7.0.3] - 2022-04-08

### Added

- NA

### Changed

- [ONCEHUB-52872] CVE-2021-44906 vulnerability found in package minimist in project once-ui
- [ONCEHUB-53137] CVE-2022-24773 vulnerability found in package node-forge in project once-ui
- [ONCEHUB-53138] CVE-2022-24771 vulnerability found in package node-forge in project once-ui
- [ONCEHUB-53139] CVE-2022-24772 vulnerability found in package node-forge in project once-ui

## [7.0.0] - 2022-03-01

### Added

- NA

### Changed

- Updated to angular 13

https://scheduleonce.atlassian.net/browse/ONCEHUB-51573

## [6.0.3] - 2022-02-08

### Added

- NA

### Changed

- [ONCEHUB-50640] CVE-2022-21704 vulnerability found in package log4js in project once-ui
- [ONCEHUB-50853] CVE-2022-0235 vulnerability found in package node-fetch in project once-ui
- [ONCEHUB-51263] CVE-2021-23364 vulnerability found in package browserslist in project once-ui
- [ONCEHUB-50110] CVE-2022-0155 vulnerability found in package follow-redirects in project once-ui
- [ONCEHUB-50743] CVE-2021-23566 vulnerability found in package nanoid in project once-ui

## [6.0.2] - 2022-01-24

### Added

- NA

### Changed

- [ONCEHUB-50242] CVE-2022-21681 vulnerability found in package marked in project once-ui
- [ONCEHUB-50132] CVE-2022-21676 vulnerability found in package engine.io in once-ui

## [6.0.1] - 2021-12-16

### Added

- NA

### Changed

- [ONCEHUB-49023] Update node version to 16.x

## [6.0.0] - 2021-09-303

### Added

- NA

### Changed

- [ONCEHUB-46515] Update the once-ui to angular 12

## [5.0.7-beta.6] - 2021-09-23

### Added

- NA

### Changed

- [ONCEHUB-46515] Update the once-ui to angular 12

### Removed

- NA

### Fixed

## [5.0.7-beta.5] - 2021-08-31

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-45387`](https://scheduleonce.atlassian.net/browse/ONCEHUB-45387) CVE-2021-23343 vulnerability found in package path-parse in project once-ui

## [5.0.6] - 2021-08-10

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-42218`](https://scheduleonce.atlassian.net/browse/ONCEHUB-42218) tests are breaking with oncehub/ui new version 5.0.3
- [`ONCEHUB-40350`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40350) Storybook container spacing issues
- [`ONCEHUB-39903`](https://scheduleonce.atlassian.net/browse/ONCEHUB-39903) Date picker is not showing calendar in storybook
- [`ONCEHUB-40349`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40349) Storybook full page reload between Canvas and Docs sections

## [5.0.6-beta.2] - 2021-08-06

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-45081`](https://scheduleonce.atlassian.net/browse/ONCEHUB-45081) CVE-2021-32803 vulnerability found in package tar in project once-ui

## [5.0.6-beta.1] - 2021-08-03

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-42218`](https://scheduleonce.atlassian.net/browse/ONCEHUB-42218) Fix once-ui breaking build and storybook build

## [5.0.6-beta.0] - 2021-06-22

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-42218`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40350) Storybook container spacing issues

## [5.0.5] - 2021-05-31

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-42218`](https://scheduleonce.atlassian.net/browse/ONCEHUB-42218) Fix breaking build of version 5.0.3

## [5.0.4] - 2021-05-31

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-42218`](https://scheduleonce.atlassian.net/browse/ONCEHUB-42218) Fix breaking build of version 5.0.3

## [5.0.4-beta.5] - 2021-05-31

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-42218`](https://scheduleonce.atlassian.net/browse/ONCEHUB-42218) Fix breaking build of version 5.0.3

## [5.0.3] - 2021-04-23

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-41451`](https://scheduleonce.atlassian.net/browse/ONCEHUB-41451) [Prod] In SMS notifications section of Profile, phone number cannot be added.

## [5.0.3-beta.0] - 2021-04-22

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-41451`](https://scheduleonce.atlassian.net/browse/ONCEHUB-41451) [Prod] In SMS notifications section of Profile, phone number cannot be added.

## [5.0.2] - 2021-03-30

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-41031`](https://scheduleonce.atlassian.net/browse/ONCEHUB-41031) [App3] - UI is not correctly visible on calendar connection with exchange and O365 via Oauth connection

## [5.0.2-beta.0] - 2021-03-30

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-41031`](https://scheduleonce.atlassian.net/browse/ONCEHUB-41031) [App3] - UI is not correctly visible on calendar connection with exchange and O365 via Oauth connection

## [5.0.1] - 2021-03-25

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-40427`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40427) CVE-2020-28498 vulnerability found in package elliptic in project once-ui
- [`ONCEHUB-40355`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40355) Storybook change the left side navigation to be like in the production one
- [`ONCEHUB-40354`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40354) Storybook render component in canvas center
- [`ONCEHUB-38424`](https://scheduleonce.atlassian.net/browse/ONCEHUB-38424) Date-picker shared component UI
- [`ONCEHUB-39602`](https://scheduleonce.atlassian.net/browse/ONCEHUB-39602) Remove extra eslintrc file in the once-ui library and combine the rules
- [`ONCEHUB-38790`](https://scheduleonce.atlassian.net/browse/ONCEHUB-38790) CVE-2020-28481 vulnerability found in package socket.io in project once-ui
- [`ONCEHUB-39632`](https://scheduleonce.atlassian.net/browse/ONCEHUB-39632) Remove unused dependencies from once-ui

## [5.0.1-beta.2] - 2021-03-10

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-40427`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40427) CVE-2020-28498 vulnerability found in package elliptic in project once-ui
- [`ONCEHUB-40355`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40355) Storybook change the left side navigation to be like in the production one
- [`ONCEHUB-40354`](https://scheduleonce.atlassian.net/browse/ONCEHUB-40354) Storybook render component in canvas center

## [5.0.1-beta.1] - 2021-02-23

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-38424`](https://scheduleonce.atlassian.net/browse/ONCEHUB-38424) Date-picker shared component UI

## [5.0.1-beta.0] - 2021-02-18

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-39602`](https://scheduleonce.atlassian.net/browse/ONCEHUB-39602) Remove extra eslintrc file in the once-ui library and combine the rules
- [`ONCEHUB-38790`](https://scheduleonce.atlassian.net/browse/ONCEHUB-38790) CVE-2020-28481 vulnerability found in package socket.io in project once-ui
- [`ONCEHUB-39632`](https://scheduleonce.atlassian.net/browse/ONCEHUB-39632) Remove unused dependencies from once-ui

## [5.0.0] - 2021-02-09

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-38994`](https://scheduleonce.atlassian.net/browse/ONCEHUB-38994) Upgrade once-ui to Angular version 11
- [`ONCEHUB-39187`](https://scheduleonce.atlassian.net/browse/ONCEHUB-39187) Migrating tslint to eslint in once-ui and also upadate packages
- [`ONCEHUB-36656`](https://scheduleonce.atlassian.net/browse/ONCEHUB-36656) Convert once-ui Progress bar component mdx format
- [`ONCEHUB-33523`](https://scheduleonce.atlassian.net/browse/ONCEHUB-33523) Dialog shared component opens with a hover state on the x icon by default

## [4.0.2-beta.2] - 2021-02-03

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-38994`](https://scheduleonce.atlassian.net/browse/ONCEHUB-38994) Upgrade once-ui to Angular version 11
- [`ONCEHUB-39187`](https://scheduleonce.atlassian.net/browse/ONCEHUB-39187) Migrating tslint to eslint in once-ui and also upadate packages

## [4.0.2-beta.1] - 2021-02-02

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-36656`](https://scheduleonce.atlassian.net/browse/ONCEHUB-36656) Convert once-ui Progress bar component mdx format

## [4.0.2-beta.0] - 2020-11-04

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-33523`](https://scheduleonce.atlassian.net/browse/ONCEHUB-33523) Dialog shared component opens with a hover state on the x icon by default

## [4.0.1] - 2020-10-08

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-34358`](https://scheduleonce.atlassian.net/browse/ONCEHUB-34358) Two way binding of oui-select is not working properly.
- [`ONCEHUB-34023`](https://scheduleonce.atlassian.net/browse/ONCEHUB-34023) Upgrade Storybook to version 6
- [`ONCEHUB-33955`](https://scheduleonce.atlassian.net/browse/ONCEHUB-33955) Upgrade packages in once-ui

## [4.0.1-beta.2] - 2020-09-18

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-34358`](https://scheduleonce.atlassian.net/browse/ONCEHUB-34358) Two way binding of oui-select is not working properly.

## [4.0.1-beta.1] - 2020-09-09

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-34023`](https://scheduleonce.atlassian.net/browse/ONCEHUB-34023) Upgrade Storybook to version 6
- [`ONCEHUB-34358`](https://scheduleonce.atlassian.net/browse/ONCEHUB-34358) Two way binding of oui-select is not working properly.

## [4.0.1-beta.0] - 2020-09-02

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-34023`](https://scheduleonce.atlassian.net/browse/ONCEHUB-34023) Upgrade Storybook to version 6
- [`ONCEHUB-34358`](https://scheduleonce.atlassian.net/browse/ONCEHUB-34358) Two way binding of oui-select is not working properly.
- [`ONCEHUB-33955`](https://scheduleonce.atlassian.net/browse/ONCEHUB-33955) Upgrade packages in once-ui

## [4.0.0] - 2020-08-11

### Added

- [`ONCEHUB-32936`](https://scheduleonce.atlassian.net/browse/ONCEHUB-32936) Upgrade @oncehub/ui to Angular 9

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-33309`](https://scheduleonce.atlassian.net/browse/ONCEHUB-33309) CVE-2020-8116 vulnerability found in package dot-prop in project once-ui
- [`ONCEHUB-33360`](https://scheduleonce.atlassian.net/browse/ONCEHUB-33360) CVE-2020-13822 vulnerability found in package elliptic in project once-ui
- Added a fix for the progress button
- Removed the peer dependencies

## [4.0.0-beta.3] - 2020-08-10

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-33309`](https://scheduleonce.atlassian.net/browse/ONCEHUB-33309) CVE-2020-8116 vulnerability found in package dot-prop in project once-ui
- [`ONCEHUB-33360`](https://scheduleonce.atlassian.net/browse/ONCEHUB-33360) CVE-2020-13822 vulnerability found in package elliptic in project once-ui

## [4.0.0-beta.2] - 2020-08-04

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Added a fix for the progress button

## [4.0.0-beta.1] - 2020-07-29

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Removed the peer dependencies

## [4.0.0-beta.0] - 2020-07-24

### Added

- [`ONCEHUB-32936`](https://scheduleonce.atlassian.net/browse/ONCEHUB-32936) Upgrade @oncehub/ui to Angular 9

### Changed

- NA

### Removed

- NA

### Fixed

- NA

## [3.0.1] - 2020-07-20

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-28262`](https://scheduleonce.atlassian.net/browse/ONCEHUB-28262) Fixed vulnerabilities
- [`ONCEHUB-31449`](https://scheduleonce.atlassian.net/browse/ONCEHUB-31449) Fixed oui-select spacing issue in user app
- [`ONCEHUB-32027`](https://scheduleonce.atlassian.net/browse/ONCEHUB-32027) Remove the ngx-perfect-scrollbar and @angular/material dependency from the oncehub-ui
- [`ONCEHUB-30930`](https://scheduleonce.atlassian.net/browse/ONCEHUB-30930) Update Node version to v12.18.1.
- [`ONCEHUB-30013`](https://scheduleonce.atlassian.net/browse/ONCEHUB-30013) Rearrange folder structure on @oncehub/ui library
- [`ONCEHUB-21872`](https://scheduleonce.atlassian.net/browse/ONCEHUB-21872) Adding the OuiIconTestingModule to install the null icon registry.
- [`ONCEHUB-30940`](https://scheduleonce.atlassian.net/browse/ONCEHUB-30940) Change oncehub/ui Stackblitz links to use npm.
- [`ONCEHUB-30930`](https://scheduleonce.atlassian.net/browse/ONCEHUB-30930) Update Node version to v12.18.0.
- [`ONCEHUB-26348`](https://scheduleonce.atlassian.net/browse/ONCEHUB-26348) once-ui dialog focus tab order issues

## [3.0.1-beta.4] - 2020-07-09

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-28262`](https://scheduleonce.atlassian.net/browse/ONCEHUB-28262) Fixed vulnerabilities
- [`ONCEHUB-31449`](https://scheduleonce.atlassian.net/browse/ONCEHUB-31449) Fixed oui-select spacing issue in user app

## [3.0.1-beta.3] - 2020-06-30

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-32027`](https://scheduleonce.atlassian.net/browse/ONCEHUB-32027) Remove the ngx-perfect-scrollbar and @angular/material dependency from the oncehub-ui
- [`ONCEHUB-30930`](https://scheduleonce.atlassian.net/browse/ONCEHUB-30930) Update Node version to v12.18.1.

## [3.0.1-beta.2] - 2020-06-25

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-30013`](https://scheduleonce.atlassian.net/browse/ONCEHUB-30013) Rearrange folder structure on @oncehub/ui library

## [3.0.1-beta.1] - 2020-06-20

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-21872`](https://scheduleonce.atlassian.net/browse/ONCEHUB-21872) Adding the OuiIconTestingModule to install the null icon registry.
- [`ONCEHUB-30940`](https://scheduleonce.atlassian.net/browse/ONCEHUB-30940) Change oncehub/ui Stackblitz links to use npm.
- [`ONCEHUB-30930`](https://scheduleonce.atlassian.net/browse/ONCEHUB-30930) Update Node version to v12.18.0.

## [3.0.1-beta.0] - 2020-06-15

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-26348`](https://scheduleonce.atlassian.net/browse/ONCEHUB-26348) once-ui dialog focus tab order issues

## [3.0.0] - 2020-05-21

### Added

- NA

### Changed

- NA

### Removed

- [`ONCEHUB-29644`](https://scheduleonce.atlassian.net/browse/ONCEHUB-29644) Removing old components from @oncehub/ui

### Fixed

- [`ONCEHUB-27124`](https://scheduleonce.atlassian.net/browse/ONCEHUB-27124) Removing CVE-2020-7598 vulnerability in package acorn

## [2.0.2] - 2020-04-16

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-28804`](https://scheduleonce.atlassian.net/browse/ONCEHUB-28804) After hovering out the panel icon, icon is still shown as selected.

## [2.0.1] - 2020-04-08

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-27593`](https://scheduleonce.atlassian.net/browse/ONCEHUB-27593) disabled and tabindex need to change and candisabled need to be implemented in ouiTooltip
- [`ONCEHUB-26932`](https://scheduleonce.atlassian.net/browse/ONCEHUB-26932) On app2- the cursor pointing to the top of the bot page after remove hovering from bot response tooltip
- [`ONCEHUB-26775`](https://scheduleonce.atlassian.net/browse/ONCEHUB-26775) Fix the table issue in a once-ui-qa storybook
- [`ONCEHUB-26409`](https://scheduleonce.atlassian.net/browse/ONCEHUB-26409) Grey background appears when clicking on the i Icon on secure-checkout page

## [2.0.1-beta.0] - 2020-03-27

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-27593`](https://scheduleonce.atlassian.net/browse/ONCEHUB-27593) disabled and tabindex need to change and candisabled need to be implemented in ouiTooltip
- [`ONCEHUB-26932`](https://scheduleonce.atlassian.net/browse/ONCEHUB-26932) On app2- the cursor pointing to the top of the bot page after remove hovering from bot response tooltip
- [`ONCEHUB-26775`](https://scheduleonce.atlassian.net/browse/ONCEHUB-26775) Fix the table issue in a once-ui-qa storybook
- [`ONCEHUB-26409`](https://scheduleonce.atlassian.net/browse/ONCEHUB-26409) Grey background appears when clicking on the i Icon on secure-checkout page

## [2.0.0] - 2020-03-19

### Added

- NA

### Changed

- Renamed package to `@oncehub/ui` for publishing on [npm](https://www.npmjs.com/package/@oncehub/ui)

### Removed

- NA

### Fixed

- NA

## [1.12.2] - 2020-02-28

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-25477`](https://scheduleonce.atlassian.net/browse/ONCEHUB-25477) On SO setup page, share a booking link pop-up still displays the booking page in the drop down after deleting the page
- [`ONCEHUB-25235`](https://scheduleonce.atlassian.net/browse/ONCEHUB-25235) Update Node version to v12.16
- [`ONCEHUB-25427`](https://scheduleonce.atlassian.net/browse/ONCEHUB-25427) Incorrect border color on focus state in shared components
- [`ONCEHUB-25638`](https://scheduleonce.atlassian.net/browse/ONCEHUB-25638) Action menu is having scroll on new activity stream [Edge browser]

## [1.12.2-beta.0] - 2020-02-24

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-25477`](https://scheduleonce.atlassian.net/browse/ONCEHUB-25477) On SO setup page, share a booking link pop-up still displays the booking page in the drop down after deleting the page
- [`ONCEHUB-25235`](https://scheduleonce.atlassian.net/browse/ONCEHUB-25235) Update Node version to v12.16
- [`ONCEHUB-25427`](https://scheduleonce.atlassian.net/browse/ONCEHUB-25427) Incorrect border color on focus state in shared components
- [`ONCEHUB-25638`](https://scheduleonce.atlassian.net/browse/ONCEHUB-25638) Action menu is having scroll on new activity stream [Edge browser]

## [1.12.1] - 2020-02-03

### Added

- NA

### Changed

- NA

### Removed

- Removing focus when focusing on input element. Now input placeholder behaviour will be as default.

### Fixed

- [`ONCEHUB-20091`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20091) The 'search' text in the search field should remain also in hover state
- [`ONCEHUB-19450`](https://scheduleonce.atlassian.net/browse/ONCEHUB-19450) Table row 3-dot icon focus
- [`ONCEHUB-20060`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20060) Popup should be closed on space and enter key
- [`ONCEHUB-19975`](https://scheduleonce.atlassian.net/browse/ONCEHUB-19975) Remove the initial focus when panel open
- [`ONCEHUB-20869`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20869) Green border is coming on all the underlined input fields
- [`ONCEHUB-20855`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20855) Update user app to angular 8
- [`ONCEHUB-20225`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20225) Button focus state needs text underline
- [`ONCEHUB-20205`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20205) Dialog text links have visible focus ring on click
- [`ONCEHUB-23351`](https://scheduleonce.atlassian.net/browse/ONCEHUB-23351) Replaced dialog header icons with oui-icon, and icon color changes
- [`ONCEHUB-12605`](https://scheduleonce.atlassian.net/browse/ONCEHUB-12605) Nested menu in storybook- need to take the second menu 1 px up
- [`ONCEHUB-21161`](https://scheduleonce.atlassian.net/browse/ONCEHUB-21161) Action menu position is not correct when opened in smaller width

## [1.12.0-beta.7] - 2020-01-28

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-21161`](https://scheduleonce.atlassian.net/browse/ONCEHUB-21161) Action menu position is not correct when opened in smaller width

## [1.12.0-beta.6] - 2020-01-13

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-23351`](https://scheduleonce.atlassian.net/browse/ONCEHUB-23351) Replaced dialog header icons with oui-icon, and icon color changes
- [`ONCEHUB-12605`](https://scheduleonce.atlassian.net/browse/ONCEHUB-12605) Nested menu in storybook- need to take the second menu 1 px up

## [1.12.0-beta.5] - 2019-12-12

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-20225`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20225) Button focus state needs text underline
- [`ONCEHUB-20205`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20205) Dialog text links have visible focus ring on click

## [1.12.0-beta.4] - 2019-12-12

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-20855`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20855) Update user app to angular 8

## [1.12.0-beta.3] - 2019-11-08

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-19975`](https://scheduleonce.atlassian.net/browse/ONCEHUB-19975) Remove the initial focus when panel open
- [`ONCEHUB-20869`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20869) Green border is coming on all the underlined input fields

## [1.12.0-beta.2] - 2019-10-30

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-19450`](https://scheduleonce.atlassian.net/browse/ONCEHUB-19450) Table row 3-dot icon focus
- [`ONCEHUB-20060`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20060) Popup should be closed on space and enter key

## [1.12.0-beta.1] - 2019-10-18

### Added

- NA

### Changed

- NA

### Removed

- Removing focus when focusing on input element. Now input placeholder behaviour will be as default.

### Fixed

- [`ONCEHUB-20091`](https://scheduleonce.atlassian.net/browse/ONCEHUB-20091) The 'search' text in the search field should remain also in hover state

## [1.12.0] - 2019-11-11

### Added

- NA

### Changed

- NA

### Removed

- [`ONCEHUB-19619`](https://scheduleonce.atlassian.net/browse/ONCEHUB-19619) Old-date picker removed from the Once-ui Library.

### Fixed

- [`ONCEHUB-19132`](https://scheduleonce.atlassian.net/browse/ONCEHUB-19132) When a popup opens, no element should have focus
- [`ONCEHUB-18616`](https://scheduleonce.atlassian.net/browse/ONCEHUB-18616) Panel icon changes
- [`ONCEHUB-18869`](https://scheduleonce.atlassian.net/browse/ONCEHUB-18869) Focus break issue in menu component

## [1.11.16] - 2019-09-17

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-11579`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11579) Accessibility for menu
- [`ONCEHUB-11581`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11581) Accessibility for dialog
- [`ONCEHUB-17861`](https://scheduleonce.atlassian.net/browse/ONCEHUB-17861) Add browser tooltip to once-ui table component with sort
- [`ONCEHUB-17899`](https://scheduleonce.atlassian.net/browse/ONCEHUB-17899) Spacing in datepicker component
- [`ONCEHUB-11571`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11571) Accessibility for table
- [`ONCEHUB-11577`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11577) Accessibility for datepicker

## [1.11.15] - 2019-08-22

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-6679`](https://scheduleonce.atlassian.net/browse/ONCEHUB-6679) Buttons issue
- [`ONCEHUB-16734`](https://scheduleonce.atlassian.net/browse/ONCEHUB-16734) Panel icon replaced with the oui-icon

## [1.11.14] - 2019-08-20

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-11568`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11568) Accessibility for tooltip
- [`ONCEHUB-6679`](https://scheduleonce.atlassian.net/browse/ONCEHUB-6679) Input number increase/decrease buttons
- [`ONCEHUB-16734`](https://scheduleonce.atlassian.net/browse/ONCEHUB-16734) Create a icon registry for the icons used in the once-ui library

## [1.11.13] - 2019-07-29

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-16357`](https://scheduleonce.atlassian.net/browse/ONCEHUB-16357) Oui link button issue fixes
- [`ONCEHUB-16365`](https://scheduleonce.atlassian.net/browse/ONCEHUB-16365) Accessibility issue for slide toggle with reactive forms

## [1.11.12] - 2019-07-23

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-11569`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11569) Accessibility for button
- [`ONCEHUB-11575`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11575) Accessibility for slide toggle
- [`ONCEHUB-11570`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11570) Accessibility for checkbox
- [`ONCEHUB-14454`](https://scheduleonce.atlassian.net/browse/ONCEHUB-14454) Changes not saved pop-up issue fixes
- [`ONCEHUB-15829`](https://scheduleonce.atlassian.net/browse/ONCEHUB-15829) Oui Menu provide input support of hasBackdrop

## [1.11.11] - 2019-07-10

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-13971`](https://scheduleonce.atlassian.net/browse/ONCEHUB-13971) Radio button issue fixes

## [1.11.10] - 2019-06-24

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-13639`](https://scheduleonce.atlassian.net/browse/ONCEHUB-13639) Textarea size issue

## [1.11.9] - 2019-06-19

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-12035`](https://scheduleonce.atlassian.net/browse/ONCEHUB-12035) Overlay panel issue
- [`ONCEHUB-12881`](https://scheduleonce.atlassian.net/browse/ONCEHUB-12881) Import OuiSlideToggle issue

## [1.11.8] - 2019-06-05

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-11125`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11125) Select box issue
- [`ONCEHUB-11846`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11846) Tooltip issue
- [`ONCEHUB-11896`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11896) Overlay panel broken text issue

## [1.11.7] - 2019-05-23

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-8814`](https://scheduleonce.atlassian.net/browse/ONCEHUB-8814) Date picker popup issue
- [`ONCEHUB-9835`](https://scheduleonce.atlassian.net/browse/ONCEHUB-9835) 3 dot menu unwanted scroll
- [`ONCEHUB-11266`](https://scheduleonce.atlassian.net/browse/ONCEHUB-11266) Overlay panel shadow and space issue

## [1.11.6] - 2019-08-05

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-9854`](https://scheduleonce.atlassian.net/browse/ONCEHUB-9854) Select size issue added **large** attribute

## [1.11.5] - 2019-04-04

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-10155`](https://scheduleonce.atlassian.net/browse/ONCEHUB-10155) checkbox reactive forms issue
- [`ONCEHUB-9308`](https://scheduleonce.atlassian.net/browse/ONCEHUB-9308) select placeholder color issue

## [1.11.4] - 2019-04-04

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-9387`](https://scheduleonce.atlassian.net/browse/ONCEHUB-9387) pagination height issue
- [`ONCEHUB-9309`](https://scheduleonce.atlassian.net/browse/ONCEHUB-9309) overlay panel width issue

## [1.11.3] - 2019-03-18

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Overlay issue fixed [oncehub-8779](https://scheduleonce.atlassian.net/browse/ONCEHUB-8779)

## [1.11.2] - 2019-03-18

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Radio button IE issue [oncehub-8880](https://scheduleonce.atlassian.net/browse/ONCEHUB-8880)

## [1.11.1] - 2019-03-18

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed select box [oncehub-8074](https://scheduleonce.atlassian.net/browse/ONCEHUB-8074)

## [1.11.0] - 2019-03-11

### Added

- [`oui-panel`](ui/src/components/panel/README.md)

### Changed

- NA

### Removed

- NA

### Fixed

- [`ONCEHUB-7624`](https://scheduleonce.atlassian.net/browse/ONCEHUB-7624) sort directive breaks on aot build fixed
- [`ONCEHUB-6809`](https://scheduleonce.atlassian.net/browse/ONCEHUB-6809) dialog content scrolling bug fixed

## [1.10.7] - 2019-02-25

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Made the list and select box place holder of equal size

## [1.10.6] - 2019-02-25

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Change imports in select box

## [1.10.5] - 2019-02-25

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Making select box available for everyone

## [1.10.4] - 2019-02-25

### Added

- [`oui-select`](ui/src/components/select/README.md) (@dinesh-rawat)

### Changed

- NA

### Removed

- NA

### Fixed

- NA

## [1.10.3] - 2019-02-14

### Added

NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed slide toggle color issue
- Added FormsModule support in slide toggle
- Dialog UI issue fixes [oncehub-5234](https://scheduleonce.atlassian.net/browse/ONCEHUB-5234)

## [1.10.2] - 2019-02-12

### Added

NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed slide toggle issue

## [1.10.1] - 2019-02-08

### Added

NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed overlay panel issue [oncehub-5476](https://scheduleonce.atlassian.net/browse/ONCEHUB-5476)

## [1.10.0] - 2019-02-11

### Added

- [`oui-datepicker`](ui/src/components/datepicker/README.md) (@garvit-rajput)

### Changed

- NA

### Removed

- NA

### Fixed

- NA

## [1.9.1] - 2019-02-08

### Added

NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed input field border color issue [oncehub-4400](https://scheduleonce.atlassian.net/browse/ONCEHUB-4400)

## [1.9.0] - 2019-02-06

### Added

Table, Paginator, Sort directives and components

### Changed

- default dialog-scroll strategy

### Removed

- NA

### Fixed

- Fixed dialog scroll [ONCEHUB-5234](https://scheduleonce.atlassian.net/browse/ONCEHUB-5234)

## [1.8.6] - 2019-01-30

### Added

NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed button ui [ONCEHUB-4770](https://scheduleonce.atlassian.net/browse/ONCEHUB-4770)

## [1.8.5] - 2019-01-25

### Added

NA

### Changed

- NA

### Removed

- NA

### Fixed

- Hover state for `oui-icon-button`
- Storybook updated for icon-button

## [1.8.4] - 2019-01-23

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed radio button ui [oncehub-4412](https://scheduleonce.atlassian.net/browse/ONCEHUB-4412)
- Fixed progress button disabled state issue after `setToDone` event call

## [1.8.3] - 2019-01-22

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Icon size will be taken from the svg in Icomoon dynamically
- User will be able to supply a size property for overriding the size
- Allow passing size input along with the icon moon directive [oncehub-4394](https://scheduleonce.atlassian.net/browse/ONCEHUB-4394)

## [1.8.2] - 2019-01-17

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed dialog overlay disposal on browser back event [oncehub-4396](https://scheduleonce.atlassian.net/browse/ONCEHUB-4396)

## [1.8.1] - 2019-01-16

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Fixed tslint issues from once ui project
- Removed unused code from the project

## [1.8.0] - 2019-01-16

### Added

- [`oui-radio-button`](ui/src/components/radio/README.md)
- [`oui-progress-bar`](ui/src/components/progress-bar/README.md)

### Changed

- NA

### Removed

- NA

### Fixed

- NA

## [1.7.1] - 2019-01-14

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [ONCEHUB-1675](https://scheduleonce.atlassian.net/browse/ONCEHUB-1675) - Fixes [once-dropdown](https://github.com/scheduleonce/once-ui/blob/master/ui/src/components/drop-down/README.md) selectedOption issue if 0 (Zero) is passed to be selected ([@dinesh-rawat](https://github.com/scheduleonce/once-ui/pull/323))

## [1.7.0] - 2019-01-11

### Added

- [`oui-progress-spinner`](ui/src/components/progress-spinner/README.md)

### Changed

- NA

### Removed

- NA

### Fixed

- NA

## [1.6.2] - 2019-01-10

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [ONCEHUB-3942](https://scheduleonce.atlassian.net/browse/ONCEHUB-3942) - Styling changes to input and textarea fields ([@so-kushal](https://github.com/scheduleonce/once-ui/pull/318/files))

## [1.6.1] - 2019-01-10

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- Updated all the project dependencies for @oncehub/ui project (@dinesh-rawat)

## [1.6.0] - 2019-01-09

### Added

- [oui-tooltip](ui/src/components/tooltip/README.md) (@garvit-rajput)

### Changed

- NA

### Removed

- NA

### Fixed

- NA

## [1.5.5] - 2019-01-08

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [ONCEHUB-3457](https://scheduleonce.atlassian.net/browse/ONCEHUB-3457) - Fixed save, discard button disable issue after submitting form

## [1.5.4] - 2019-01-08

### Added

- NA

### Changed

- `oui-icon` - Make SVG title hidden (Problem only on latest chrome windows browser)

### Removed

- NA

## [1.5.3] - 2019-01-08

### Added

- NA

### Changed

- NA

### Removed

- NA

### Fixed

- [ONCEHUB-588](https://scheduleonce.atlassian.net/browse/ONCEHUB-558) - Fixed an issue with the [old tooltip](ui/src/components/tooltip/README.md) getting stuck between screens

## [1.5.2] - 2019-01-07

### Added

- NA

### Changed

- Improved styling of [Autocomplete](ui/src/components/autocomplete/README.md) after Graphic QA
- Improved [Textarea](ui/src/components/input/README.md) styling after Graphic QA

### Removed

- NA

### Fixed

- NA

## [1.5.1] - 2019-01-07

### Added

- [`oui-checkbox`](ui/src/components/checkbox/README.md) (@dinesh-rawat)

### Changed

- NA

### Removed

- NA

### Fixed

- NA

## [1.5.0] - 2019-01-04

### Added

- [`oui-slide-toggle`](ui/src/components/slide-toggle/README.md) (@garvit-rajput)

### Changed

- NA

### Removed

- NA

### Fixed

- NA

## [1.4.2] - 2019-01-04

### Added

- NA

### Changed

- Autocomplete, input, textarea theme improved according to Oncehub (@somanwal)

### Removed

- NA

### Fixed

- Autocomplete, input, textarea theme improved according to Oncehub
- Removed overriding css of CDK from Autocomplete (@somanwal)

## [1.4.0] - 2019-01-02

### Added

- [`oui-icon`](ui/src/components/icon/README.md) (@dinesh-rawat)
- [`oui-menu`](ui/src/components/menu/README.md) (@TheVikash)
- [`oui-icon-button`](ui/src/components/button/README.md) with oui-icon support (@TheVikash)

### Changed

- `oui-icon-button` renamed to `oui-icon-text-button`

### Removed

- NA

### Fixed

- cdk overlay bug fixes

* https://github.com/scheduleonce/once-ui/blob/master/ui/src/components/autocomplete/README.md, https://github.com/scheduleonce/once-ui/blob/master/ui/src/components/input/README.md

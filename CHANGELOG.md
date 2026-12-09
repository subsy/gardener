# Changelog

## [0.4.2](https://github.com/subsy/gardener/compare/v0.4.1...v0.4.2) (2026-12-09)


### Bug Fixes

* count lint suppressions only in comments that open with one ([849b217](https://github.com/subsy/gardener/commit/849b217fd505a666d9bd91d81c6953ea6e9a9cf7))
* count lint suppressions only in comments that open with one, and drop directive reasons from the code view ([70f5993](https://github.com/subsy/gardener/commit/70f5993d95baa8e2197f59f84d1c55ad04453b3e))
* keep lint directives out of the type-escape view, and keep the longest of overlapping suppression patterns ([3e82756](https://github.com/subsy/gardener/commit/3e82756bb8828a3ac045a741796f348cc085125c))

## [0.4.1](https://github.com/subsy/gardener/compare/v0.4.0...v0.4.1) (2026-12-07)


### Bug Fixes

* count type escapes in code only, not in comments or string, template and regex literals ([164578c](https://github.com/subsy/gardener/commit/164578c14fb9d7d8b2bd14910a113f2ba9014a26))
* count type escapes in code only, not in comments or string, template and regex literals ([2551fb5](https://github.com/subsy/gardener/commit/2551fb5a674b80319924567da2627bc4e56486e0))
* keep /// and /** directive forms, and read a slash after a postfix operator as division ([687ddaa](https://github.com/subsy/gardener/commit/687ddaa1fd3c04427579760dba3cd89997427ac3))

## [0.4.0](https://github.com/subsy/gardener/compare/v0.3.0...v0.4.0) (2026-11-27)


### Features

* read the origin model from named regexes with originModels, the model named first on the attribution line ([5f36fdc](https://github.com/subsy/gardener/commit/5f36fdc6c6048b6fc4d85f542cd1d67729721657))
* trace each fix to the merged PRs whose fresh lines it rewrote, and report it per model ([69e6d66](https://github.com/subsy/gardener/commit/69e6d6691afec99d582a0b96c16c3c54b675b922))
* trace each fix to the PRs whose fresh code it repaired, and total them per model ([c8674df](https://github.com/subsy/gardener/commit/c8674dfa981bcb57a5e3e26f8e7ed365c7bcf6fb))


### Bug Fixes

* count only PRs fetched with a description as merged per model, check originModelPattern only when it is used, and say origins are window-only ([fd179a0](https://github.com/subsy/gardener/commit/fd179a00b1df180dd04bd4935a6ea85345ef241a))

## [0.3.0](https://github.com/subsy/gardener/compare/v0.2.0...v0.3.0) (2026-11-25)


### Features

* count fix PRs that were backlog work apart from new fixes ([b0bdd34](https://github.com/subsy/gardener/commit/b0bdd3428dd9993004ff656f1abda5be5b33bc8c))
* count fix PRs that were backlog work apart from new fixes ([c4351ef](https://github.com/subsy/gardener/commit/c4351ef6826bff986761a2a55608a14ebdb2b90c))


### Bug Fixes

* count backlog fixes by matching each backlog PR's merge commit to the measured commits ([1700508](https://github.com/subsy/gardener/commit/1700508f4a12b0696bca8728289156810d51e52d))
* count only backlog fix PRs merged into the measured branch, and hide the split when unconfigured ([622de4d](https://github.com/subsy/gardener/commit/622de4d3e451793b77d131106731b73095df25b3))

## [0.2.0](https://github.com/subsy/gardener/compare/v0.1.2...v0.2.0) (2026-11-16)


### Features

* show whether agent corrections turn into checks: your own weeds, reverts, comments, rules and verification ([#1](https://github.com/subsy/gardener/issues/1)) ([9fc2fdf](https://github.com/subsy/gardener/commit/9fc2fdfb76e2b6118c971208a902363e0c303cf7))

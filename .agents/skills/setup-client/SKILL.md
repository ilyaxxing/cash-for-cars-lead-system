---
name: setup-client
description: Install Cash for Cars Lead System for a client or a car-buying business. Use for a setup request with the repository URL or from an existing checkout, through deployment and handover.
---

Read [SETUP.md](../../../SETUP.md) and follow it in the person's language.
For the README prompt, clone the public repo yourself if needed and reopen
the instructions from the selected stable release.
For a new installation, ask which country and language the sellers need
before step 1. To resume, use the same repository folder and release. Check
what is already configured without printing secrets, and ask for the next
missing detail or confirmation.

- Ask with the available Codex question tool when it supports the required
  input. Otherwise end the turn with one question in chat. Offer short,
  numbered choices and a write-in answer. Run the technical steps yourself.
- Use the same checkout for step 1 and client setup. Follow the release
  checks in SETUP.md before preparing files. If local changes prevent the
  switch, pause and preserve them.
- Claude's `!` shortcut is specific to Claude Code. For Railway, run the
  guide's browser login flow and verify the account after the person signs
  in. For SSH, have them enter any password in their own terminal. Keep
  the initial dashboard password in the installer's password manager and the
  local settings file. Keep credentials out of chat and tool output. Store
  client settings and assets under the release's Git-ignored paths.
- Before creating infrastructure or incurring a charge, name the resources,
  account and expected cost and wait for explicit agreement. Confirming the
  settings alone does not authorize deployment.

For every hosting option, use [Accounts, tools and domain](../../../SETUP.md#accounts-tools-and-domain).
Check what exists before starting login, installing tools or buying a service.
Help a first-time user register and obtain a domain when needed.

For Amvera, use the [provider guide](../../../docs/deploy-amvera.md). Explain the
preview and the manual steps before spending. Check the Amvera and photo storage
accounts separately. Verify the actual region, tariffs and disk before creation.
Use the guide's fallback if the terminal or regional dashboard fails. Verify
photo recovery and follow the shared phone test. Keep credentials private. A
rehearsal may use cloud resources only after explicit approval of its cost and
cleanup.

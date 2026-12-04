---
title: "Vikui"
publishedOn: 2026-12-04
tagline: "A desktop app for Vikunja, written in Rust with GPUI"
tags: ["rust", "gpui", "vikunja"]
---

[Vikui](https://github.com/bobbymannino/vikui) is a desktop application for
[Vikunja](https://vikunja.io), the open source, self-hostable to-do app. Like
[GPUI RSS](/blog/gpui-rss) it is written in Rust using the
[GPUI framework](https://gpui.rs) and [GPUI Kit](https://gpui-kit.com). It is a
pet project and is not affiliated with Vikunja in any way.

## TL;DR

Vikui connects to your Vikunja instance and lets you manage your tasks from a
native window instead of a browser tab. It runs on macOS, Linux and Windows, and
it keeps your login in the system credential store (Keychain, Credential Manager
or the Secret Service).

Some of the things it can do:

- View, create and edit tasks, projects, labels and saved filters
- Favourite tasks and see them all in one window
- Search by text and by label, e.g. `rent *bills`
- Write task descriptions in Markdown
- Show a project or saved filter in the menu bar (macOS) or notification area
  (Windows)
- Pick a light and dark theme, such as Catppuccin, Gruvbox or Tokyo Night
- Update itself when a new release is out

## Installing Vikui

Download the archive for your platform from the
[releases page](https://github.com/bobbymannino/vikui/releases). The app has a
builtin update mechanism that will download and install new releases with a
single click.

The app is not signed, so macOS and Windows may warn you the first time you open
it. The [README.md](https://github.com/bobbymannino/vikui) has the full steps
for each platform.

## Feedback

To request a feature, report an issue, or give any form of feedback, you can use
the [GitHub issues](https://github.com/bobbymannino/vikui/issues/new/choose)
page.

---

## Resources

[Vikui GitHub](https://github.com/bobbymannino/vikui)

[Download Vikui](https://github.com/bobbymannino/vikui/releases/latest)

[Vikunja Homepage](https://vikunja.io)

[GPUI Kit Homepage](https://gpui-kit.com)

[GPUI Homepage](https://gpui.rs)

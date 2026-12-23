---
title: Libraries
description: A library is a stylesheet of Design system 1 tokens, loaded after the components' own.
---

A library is a stylesheet that sets Design system 1's `--ds-*` and `--one-*` tokens: type, colours, corners and the other documented component choices. Load it after Design system 1's stylesheet, and the Lit elements follow it.

The component module is still required. A library is CSS only: it does not register custom elements or implement their behavior.

## Try one in the browser

The [playground](/libraries/playground/) opens the components beside the visual box-model controls. Its changes are temporary: copy the stylesheet to keep it.

[Library sites](/start-here/examples/library-sites/) and [Library apps](/start-here/examples/library-apps/) show whole pages, each drawn by a different library. The [downloadable HTML examples](/start-here/examples/html/) use the components directly in HTML, with no build step.

## Published libraries

A published library is a public stylesheet at `/ds1/<id>/latest.css`. Every version also stays at its own address, `/ds1/<id>/v/<n>.css`, written once and never changed. Keep secrets and private content out of a library.

## Pin a version in a product

`latest.css` changes with every publish. A product that wants to know what it carries links one version’s own address instead: `/ds1/<id>/v/<n>.css`. To move to a new version, change the number.

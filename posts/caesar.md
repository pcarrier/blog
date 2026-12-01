---
title: Caesar
date: 2026-12-01
---

Agents wrote all of Caesar, a Julia program that runs Qwen3.5-2B on a CPU. It's slow, but I like it as something to read. You can open the [source guide](https://caesar.xmit.dev) anywhere a question takes you.

Here's one I'd start with. When you give a language model a photo and ask what's in it, where do the pixels meet the words? Open [`prepare_prompt`](https://caesar.xmit.dev/#src-prompt-jl-mixing-tokens-and-coordinates) and see if you can find where the picture goes in your message. From there you can work backwards to the image file, or forwards to the first token of the reply.

Try it with a photo of your own ([setup and first-run download](https://github.com/pcarrier/caesar#run-a-prompt)).

```sh
nix run github:pcarrier/caesar -- --image photo.jpg 'What is in this picture?'
```

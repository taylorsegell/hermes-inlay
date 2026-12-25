# Draft request for Nous Research

Status: **draft, not sent**. Sending it is Taylor's decision. The request that is already open, [NousResearch/hermes-agent#171267](https://github.com/NousResearch/hermes-agent/issues/171267), asks for plugin blocks on mobile, so this is written as a comment there and not as a new issue. It should only be sent after the manual iPhone test, so that it reports something seen first hand.

Everything in square brackets is to be filled in from that test.

---

I maintain Hermes Inlay, another plugin that draws blocks in a reply from a `::name{…}` tag, and I hit the same split. I checked it on [iOS version] with the App Store app [app version] and Hermes Agent [version]. [One or two sentences on what the phone showed for a Desktop-made board and for a board asked for on the phone.]

Reading the source at v1.1.0, I think the gap is narrower than "render plugin blocks on mobile", and there may be a smaller first step.

A reply is rewritten once, by `transform_llm_output`, before it is first saved (`apply_llm_output_transform` in `agent/turn_finalizer.py`). A phone chat is created on the `desktop` surface, because `webui` is an alias of `gui` in `gateway/session_policy.py`. So a plugin that leaves its tag in place for Desktop leaves it for the phone too, and the saved text is the tag for every client that opens the chat later. A plugin can special-case a phone turn with `turn_client()`, but it cannot do anything about a reply that was already saved for Desktop.

`ctx.post_card` already has the contract that would close this. A card carries a required `text`, which the docs describe as "what every surface without the plugin's card shows", and an optional directive. A tag in an assistant reply has no such text.

So the request is this. Let a plugin supply display text for a transcript directive it owns, and have a client that has no renderer for that directive show the text in place of the raw tag.

What I think it would need to hold:

- The text is plain text with a size limit, as a card's is. No HTML and no code, so it adds nothing a client has to sandbox.
- It is for display only. The model keeps seeing what it sees today, so the saved reply and the prompt cache do not change.
- A client that does have the renderer ignores it, so Desktop is unchanged.
- It is resolved for the client that is reading, not once at save time. That is the part a plugin cannot do alone today.

I don't know the app's internals, so I can't say whether this is better done in the gateway (the client asks for display text for a directive it does not know) or in the app (it calls a route the plugin serves). Either would work for a plugin author.

This would not draw anything on the phone. It would turn a raw tag into something readable for every plugin at once, and it leaves the larger question of drawing on mobile open.

I can test a build against Hermes Inlay and report back here if that helps.

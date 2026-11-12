# AI provider recommendation for Closet — 11 November 2026

Start with a small AvalAI **API credit** purchase rather than a consumer chat subscription. Its documented OpenAI-compatible base URL fits the existing backend adapter, including chat completions, image input and structured-output workflows. This is a compatibility recommendation, not a measured claim that it is faster or more reliable than every Iranian provider.

Sources checked:

- [AvalAI quick start](https://docs.avalai.ir/en/quickstart)
- [AvalAI pricing](https://avalai.ir/pricing/)
- [GapGPT](https://gapgpt.app/) returned an application-recovery page during this check; current API pricing, endpoint and contract support were not independently verified. That is not evidence that its API is unavailable.

## Existing integration

No frontend keys or SDK change is necessary. Configure the root environment locally or your server secret manager:

```dotenv
AI_PROVIDER=avalai
AVALAI_API_KEY=YOUR_AVALAI_API_KEY
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_VISION_MODEL=gpt-4o-mini
```

These are the app's existing starting model defaults, not a claim that this is the best currently priced model. Confirm the model IDs and account access in the provider's model list before buying significant credit. The adapter sends `/chat/completions` with `response_format: { type: "json_object" }`; the vision request contains a base64 image. Confirm both on the selected models. A chat-only model is insufficient for clothing-photo recognition.

Test on the intended Iranian hosting network with representative Persian/English requests and garment photos. Compare successful structured responses, garment accuracy, p95 latency, rate limits and actual token charges. Review retention terms for wardrobe/body images before production use. Start with approximately 20 varied garment photos and 50 outfit requests; keep a spending limit until quality is measured. Mock try-on is still mock; changing the text/vision gateway does not turn it into a production virtual-try-on service.

AvalAI has a dedicated server-side key so an inherited `OPENAI_API_KEY` cannot override it. Restart the dev server after changing `.env`. The earlier generic adapter configuration remains supported for other OpenAI-compatible services.

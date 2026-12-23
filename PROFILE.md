# Arnab Mandal

I study Computer Science and Engineering at **Academy of Technology**. I like building software people can use together, from planning a walk through Kolkata to listening to the same song miles apart.

[Portfolio](https://arnab-portfolio-gilt.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/arnab-mandal-00200131a/) · [Email](mailto:arnabmandal216@gmail.com)

Tech stack · Python, TypeScript, JavaScript, Dart, React, Next.js, Flutter, Unity, FastAPI, Node.js, Socket.IO, PostgreSQL, Firebase, Docker, Git, Linux.

## Selected projects

### [Uma](https://github.com/Arnab-apk/Hopping_Guide) · [Latest release](https://github.com/Arnab-apk/Hopping_Guide/releases/latest)

I built the map and route planner for visiting Durga Puja pandals across Kolkata. The routing engine uses exact Held–Karp optimisation for up to 12 stops and a nearest-neighbour / 2-opt heuristic for larger itineraries.

`Flutter` `Dart` `Firebase`

### [Market Events](https://github.com/Arnab-apk/Market_Events)

For my final-year project, I worked on an API and dashboard for point-in-time research on Indian stocks. The project combines source-linked news, market data, multi-agent screening and historical evaluation.

`Python` `FastAPI` `Next.js`

### [Shenron](https://github.com/Arnab-apk/shenron)

I worked on the controls for choosing an AI provider and model inside our shared code editor.

`React` `TypeScript`

### [Roomi](https://github.com/Arnab-apk/Roomi)

I added [Listen Along](https://github.com/Arnab-apk/Roomi/commit/2654ba8961bbd50ceb17a0dbee845c0f1d1e5606) so guests can play the host’s YouTube track in sync on their own devices.

`Next.js` `TypeScript` `Socket.IO`

### [Model StudyPlace](https://github.com/Arnab-apk/Model-StudyPlace)

I built a 3D viewer and a chat panel for exploring models like a jet engine and a DNA double helix.

`JavaScript` `<model-viewer>` `Gemini API`

## Fork catalog

I keep these forks for future projects. Each name opens my copy. The upstream link leads to the original project.

[Models and search](#models-and-search) · [AI agents](#ai-agents) · [Apps and automation](#apps-and-automation) · [Learning and evaluation](#learning-and-evaluation) · [All public forks](./REPOSITORIES.md#forks)

### Models and search

**[Ollama](https://github.com/Arnab-apk/Ollama)** · [Upstream · ollama](https://github.com/ollama/ollama)

Run a language model locally and call it from an app over HTTP.

**Project idea** · Add a local provider to Shenron. Send the same code snippet to two models and compare time to first token.

**[Transformers](https://github.com/Arnab-apk/Transformers)** · [Upstream · huggingface](https://github.com/huggingface/transformers)

Classify text, images or audio with pretrained models.

**Project idea** · Tag Market Events headlines as earnings, mergers or other news. Check the predictions against a small hand-labelled set.

**[LlamaIndex](https://github.com/Arnab-apk/Llama_index)** · [Upstream · run-llama](https://github.com/run-llama/llama_index)

Index documents and retrieve passages that support an answer.

**Project idea** · Index the manuals in Model StudyPlace by part name. Show the matching page beside each answer about a 3D model.

**[Hands-On LLMs](https://github.com/Arnab-apk/Hands-On-Large-Language-Models)** · [Upstream · HandsOnLLM](https://github.com/HandsOnLLM/Hands-On-Large-Language-Models)

Explore embeddings, topic clusters and semantic search in notebooks.

**Project idea** · Adapt the chapter 5 clustering notebook to group coverage of the same news event. Inspect which unrelated stories end up together.

### AI agents

**[LangChain](https://github.com/Arnab-apk/Langchain_official)** · [Upstream · langchain-ai](https://github.com/langchain-ai/langchain)

Give a chat model tools to look up data and call app functions.

**Project idea** · Expose Uma’s route planner as a tool. Let a visitor describe a walk, then pass the confirmed stops to the existing optimiser.

**[CrewAI](https://github.com/Arnab-apk/crewAI)** · [Upstream · crewAIInc](https://github.com/crewAIInc/crewAI)

Assign research, writing and review to agents with separate roles.

**Project idea** · Have one agent draft a Market Events brief and another flag each claim that lacks a source published before the cutoff.

**[MetaGPT](https://github.com/Arnab-apk/MetaGPT)** · [Upstream · FoundationAgents](https://github.com/FoundationAgents/MetaGPT)

Turn a feature request into a spec, design and implementation tasks.

**Project idea** · Start with a request for shared playlists in Roomi. Review the proposed data model and check how it handles simultaneous edits.

**[AI Agents for Beginners](https://github.com/Arnab-apk/ai-agents-for-beginners)** · [Upstream · microsoft](https://github.com/microsoft/ai-agents-for-beginners)

Learn tool use and planning through small agent exercises.

**Project idea** · Adapt a tool-calling exercise to search a mock list of pandals. Test whether the agent asks for a neighbourhood when names repeat.

### Apps and automation

**[n8n](https://github.com/Arnab-apk/n8n)** · [Upstream · n8n-io](https://github.com/n8n-io/n8n)

Connect scheduled jobs, webhooks and APIs in a visual workflow.

**Project idea** · Collect news feeds on a schedule, deduplicate articles by URL and send new records to a Market Events test endpoint.

**[Dify](https://github.com/Arnab-apk/dify)** · [Upstream · langgenius](https://github.com/langgenius/dify)

Build a chat app around a knowledge base and expose it through an API.

**Project idea** · Prototype a Roomi help bot using setup notes. Check its answers to common playback and synchronisation questions.

**[Langflow](https://github.com/Arnab-apk/Langflow)** · [Upstream · langflow-ai](https://github.com/langflow-ai/langflow)

Wire prompts, retrievers and models together on a visual canvas.

**Project idea** · Build two search flows for the same set of lecture notes. Change only the retriever and compare the top three passages for each query.

**[Awesome LLM Apps](https://github.com/Arnab-apk/awesome-llm-apps)** · [Upstream · Shubhamsaboo](https://github.com/Shubhamsaboo/awesome-llm-apps)

Browse working examples of chat, search and multi-agent apps.

**Project idea** · Pick a document chat example and replace its sample files with one course syllabus. Test whether it can locate every deadline.

### Learning and evaluation

**[Generative AI for Beginners](https://github.com/Arnab-apk/generative-ai-for-beginners)** · [Upstream · microsoft](https://github.com/microsoft/generative-ai-for-beginners)

Work through lessons on building chat and search applications.

**Project idea** · Adapt a chat lesson into a study assistant that quizzes me on one topic and explains each missed answer.

**[Prompt Engineering Guide](https://github.com/Arnab-apk/Prompt-Engineering-Guide)** · [Upstream · dair-ai](https://github.com/dair-ai/Prompt-Engineering-Guide)

Compare prompt strategies with and without worked examples.

**Project idea** · Extract company names and dates from the same 20 headlines with two prompts. Count missing fields and incorrect values separately.

**[LLM Course](https://github.com/Arnab-apk/llm-course)** · [Upstream · mlabonne](https://github.com/mlabonne/llm-course)

Study fine-tuning and quantisation through guided notebooks.

**Project idea** · Compare two quantised versions of a small model on my laptop. Record memory use, response time and accuracy on a fixed quiz.

**[Made With ML](https://github.com/Arnab-apk/Made-With-ML)** · [Upstream · GokuMohandas](https://github.com/GokuMohandas/Made-With-ML)

Test training data, evaluate a model and monitor it after deployment.

**Project idea** · Add a test for duplicate headlines across training and validation sets, then track classification errors by event type.

## GitHub activity

45 public non-fork repositories on 2026-12-23. Primary language counts: Python 18, Jupyter Notebook 8, C 4, TypeScript 4, Dart 2, ShaderLab 2, HTML 2, JavaScript 2, Kotlin 1, Shell 1, Java 1.

2025-12-21 to 2026-12-23 · 558 contributions on 124 days. Longest streak within this calendar: 52 days.

[Repository directory](./REPOSITORIES.md) · [GitHub contributions](https://github.com/Arnab-apk#year-list-container)

[Back to the profile](https://github.com/Arnab-apk)

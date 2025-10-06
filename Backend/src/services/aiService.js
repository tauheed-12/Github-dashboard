const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { StructuredOutputParser } = require("@langchain/core/output_parsers");
const { PromptTemplate } = require("@langchain/core/prompts");
const { z } = require("zod");
const dotenv = require("dotenv");

dotenv.config();

const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    temperature: 0.2
})

const parser = StructuredOutputParser.fromZodSchema(
    z.object({
        summary: z.string(),
        type: z.enum(["Feature", "Fix", "Refactor", "Docs", "Other"]),
        impact: z.enum(["High", "Medium", "Low"])
    })
)

const prompt = new PromptTemplate({
    template: `
Analyze the following Git commit message: "{message}"

Return the result in strict JSON format with:
- summary: one-line human-readable summary
- type: one of ["Feature", "Fix", "Refactor", "Docs", "Other"]
- impact: one of ["High", "Medium", "Low"]

Example:
{{
  "summary": "Added login API endpoint",
  "type": "Feature",
  "impact": "High"
}}

Now respond for the commit message: "{message}"
`,
    inputVariables: ["message"],
    outputParser: parser,
});

async function summarizeCommit(message) {
    try {

        const formattedPrompt = await prompt.format({ message });
        const response = await model.invoke(formattedPrompt);
        const parsed = await parser.parse(response.content);
        return parsed

    } catch (error) {
        console.log("Gemini AI error", error)
        return {
            summary: "Could not analyse",
            type: "Other",
            impact: "Low"
        }
    }
}

async function getSummaryOfCommitSummaryList(summaries) {
    try {
        if (!summaries || summaries.length === 0) {
            return { overallSummary: "No commits found." };
        }
        const parser = StructuredOutputParser.fromZodSchema(
            z.object({
                overallSummary: z.string()
            })
        );
        const prompt = new PromptTemplate({
            template: `
You are a helpful assistant explaining a list of Git commits to someone.

Here is the list:
{summaries}

Write one clear paragraph that explains, in simple and friendly language, what these commits collectively do.  
Speak as if you are telling someone about the changes.
Respond strictly in JSON format:
{{
  "overallSummary": "your single paragraph summary here"
}}
            `,
            inputVariables: ["summaries"],
            outputParser: parser
        });

        const formattedPrompt = await prompt.format({
            summaries: JSON.stringify(summaries, null, 2)
        });

        const response = await model.invoke(formattedPrompt);
        const parsed = await parser.parse(response.content);

        return parsed;

    } catch (error) {
        console.log("Gemini error", error);
        return { overallSummary: "Could not generate overall summary." };
    }
}


module.exports = { summarizeCommit, getSummaryOfCommitSummaryList };
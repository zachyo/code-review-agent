import { stepCountIs, streamText } from "ai";
import { google } from "@ai-sdk/google";
import { getFileChangesInDirectoryTool } from "./tools";
import { SYSTEM_PROMPT } from "./prompt";

const codeReviewAgent = async (prompt: string) => {
  const result = streamText({
    model: google("models/gemini-1.5-pro"),
    prompt,
    system: SYSTEM_PROMPT,
    tools: {
      getFileChangesInDirectoryTool: getFileChangesInDirectoryTool,
    },
    stopWhen: stepCountIs(10),
  });

  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
  }
};

await codeReviewAgent(
  "Review the code changes in '../my-agent' directory, make your reviews and suggestions file by file",
);
import { stepCountIs, streamText } from "ai";
import { google } from "@ai-sdk/google";
import {
  getFileChangesInDirectoryTool,
  generateCommitMessageTool,
  writeReviewToFileTool,
} from "./tools";
import { SYSTEM_PROMPT } from "./prompt";

const codeReviewAgent = async (prompt: string) => {
  const { textStream } = await streamText({
    model: google("models/gemini-2.5-flash"),
    prompt,
    system: SYSTEM_PROMPT,
    tools: {
      getFileChangesInDirectoryTool,
      generateCommitMessageTool,
      writeReviewToFileTool,
    },
    stopWhen: stepCountIs(10),
  });

  for await (const chunk of textStream) {
    process.stdout.write(chunk);
  }
};

await codeReviewAgent(
  "Review the code changes in the '../my-agent' directory. Make your reviews and suggestions file by file. After the review, generate a conventional commit message. Finally, write your complete review to a CODE_REVIEW.md file in the same directory.",
);
    import { tool } from "ai";
    import { simpleGit } from "simple-git";
    import { z } from "zod";
    import { promises as fs } from "fs";
    import path from "path";

    const excludeFiles = ["dist", "bun.lock"];

    const fileChange = z.object({
    rootDir: z.string().min(1).describe("The root directory"),
    });

    type FileChange = z.infer<typeof fileChange>;

    async function getFileChangesInDirectory({ rootDir }: FileChange) {
    const git = simpleGit(rootDir);
    const summary = await git.diffSummary();
    const diffs: { file: string; diff: string }[] = [];

    for (const file of summary.files) {
        if (excludeFiles.includes(file.file)) continue;
        const diff = await git.diff(["--", file.file]);
        diffs.push({ file: file.file, diff });
    }

    return diffs;
    }

    export const getFileChangesInDirectoryTool = tool({
    description: "Gets the code changes made in given directory",
    inputSchema: fileChange,
    execute: getFileChangesInDirectory,
    });

    export const generateCommitMessageTool = tool({
    description:
        "Generate a conventional commit message based on the provided code changes.",
    inputSchema: z.object({
        changes: z
        .string()
        .describe("A summary of the code changes (diffs) to use for the commit message."),
    }),
    execute: async ({ changes }) => {
        // In a real-world scenario, you might call another LLM for a better summary.
        const firstLine = changes.split("\n")[0] || "No changes";
        return `feat: apply automated code review suggestions

    Based on the review, this commit applies the following changes:
    - ${firstLine}`;
    },
    });

    export const writeReviewToFileTool = tool({
    description: "Write the code review to a markdown file in a specified directory.",
    inputSchema: z.object({
        directory: z.string().describe("The directory where the review file should be saved."),
        reviewContent: z
        .string()
        .describe("The content of the code review in Markdown format."),
    }),
    execute: async ({ directory, reviewContent }) => {
        const filePath = path.join(directory, "CODE_REVIEW.md");
        try {
        await fs.writeFile(filePath, reviewContent);
        return `Review successfully written to ${filePath}`;
        } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error(`Error writing review to file: ${message}`);
        return `Error writing review to file: ${message}`;
        }
    },
    });
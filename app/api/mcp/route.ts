import { createMcpHandler } from '@vercel/mcp-adapter';
import { Daytona } from '@daytona/sdk';
import { z } from 'zod';

// Initialize Daytona with your cloud API key
const daytona = new Daytona({ 
  apiKey: process.env.DAYTONA_API_KEY 
});

const handler = createMcpHandler((server) => {
  // Define the tool n8n will see
  server.tool(
    'execute_python_in_sandbox',
    'Spins up a secure Daytona sandbox and executes Python code',
    { 
      code: z.string().describe('The Python code to execute') 
    },
    async ({ code }) => {
      try {
        const sandbox = await daytona.create({ ephemeral: true });
        const response = await sandbox.process.codeRun(code);
        return { 
          content: [{ type: 'text', text: response.result || 'Executed successfully with no output.' }] 
        };
      } catch (error: any) {
        return { 
          content: [{ type: 'text', text: `Execution failed: ${error.message}` }],
          isError: true 
        };
      }
    }
  );
});

export { handler as GET, handler as POST };
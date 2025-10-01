import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { command } = req.body;

  if (!command || typeof command !== 'string') {
    return res.status(400).json({ error: 'Invalid command' });
  }

  if (!command.startsWith('adguardvpn-cli')) {
    return res.status(400).json({ error: 'Only adguardvpn-cli commands are allowed' });
  }

  try {
    const { stdout, stderr } = await execAsync(command, {
      timeout: 30000,
      maxBuffer: 1024 * 1024,
    });

    return res.status(200).json({
      output: stdout || stderr,
      success: true,
    });
  } catch (error: any) {
    return res.status(500).json({
      output: error.stdout || error.stderr || error.message,
      success: false,
    });
  }
}

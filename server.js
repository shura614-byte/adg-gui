import express from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';
import cors from 'cors';

const execAsync = promisify(exec);
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.post('/api/vpn', async (req, res) => {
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
  } catch (error) {
    return res.status(500).json({
      output: error.stdout || error.stderr || error.message,
      success: false,
    });
  }
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});

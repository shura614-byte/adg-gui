interface VPNStatus {
  connected: boolean;
  location: string | null;
}

interface AuthStatus {
  isAuthenticated: boolean;
}

interface Location {
  name: string;
  country: string;
  ping?: number;
}

// Demo mode - simulates VPN without real backend
const DEMO_MODE = false;

// Demo state tracking
let demoConnected = false;
let demoLocation: string | null = null;

const executeCommand = async (command: string): Promise<string> => {
  if (DEMO_MODE) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (command.includes('status')) {
      if (demoConnected) {
        return `Status: Connected\nLocation: ${demoLocation || 'Auto'}`;
      }
      return 'Status: Disconnected';
    }
    if (command.includes('connect')) {
      demoConnected = true;
      const locationMatch = command.match(/-l\s+"([^"]+)"/);
      if (locationMatch) {
        demoLocation = locationMatch[1];
      }
      return 'Connected successfully';
    }
    if (command.includes('disconnect')) {
      demoConnected = false;
      demoLocation = null;
      return 'Disconnected successfully';
    }
    if (command.includes('list-locations')) {
      return 'Amsterdam Netherlands\nFrankfurt Germany\nLondon United Kingdom';
    }
    return 'OK';
  }

  try {
    const response = await fetch('/api/vpn', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ command }),
    });

    if (!response.ok) {
      throw new Error(`Command failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.output || '';
  } catch (error) {
    console.error('Command execution failed:', error);
    throw error;
  }
};

export const VPNService = {
  async checkAuth(): Promise<AuthStatus> {
    try {
      const output = await executeCommand('adguardvpn-cli config show-account');
      const isAuthenticated = !output.includes('not logged in') && !output.includes('Please log in');
      return { isAuthenticated };
    } catch (error) {
      return { isAuthenticated: false };
    }
  },

  async login(username: string, password: string): Promise<void> {
    try {
      const output = await executeCommand(`adguardvpn-cli login -u "${username}" -p "${password}"`);

      if (output.includes('error') || output.includes('failed') || output.includes('invalid')) {
        throw new Error('Invalid credentials');
      }

      return;
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  },

  async logout(): Promise<void> {
    try {
      await executeCommand('adguardvpn-cli logout');
    } catch (error: any) {
      throw new Error('Logout failed');
    }
  },

  async getStatus(): Promise<VPNStatus> {
    try {
      const output = await executeCommand('adguardvpn-cli status');

      const connected = (output.includes('Status: Connected') ||
                        output.includes('status: connected') ||
                        (output.toLowerCase().includes('connected') &&
                         !output.toLowerCase().includes('disconnected')));

      let location: string | null = null;
      const locationMatch = output.match(/Location:\s*(.+)/i) || output.match(/Server:\s*(.+)/i);
      if (locationMatch) {
        location = locationMatch[1].trim();
      }

      return { connected, location };
    } catch (error) {
      return { connected: false, location: null };
    }
  },

  async connect(location?: string | null): Promise<void> {
    try {
      let command = 'adguardvpn-cli connect';
      if (location) {
        command += ` -l "${location}"`;
      }

      const output = await executeCommand(command);

      if (output.includes('error') || output.includes('failed')) {
        throw new Error('Connection failed');
      }

      await new Promise(resolve => setTimeout(resolve, 2000));

      return;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to connect');
    }
  },

  async disconnect(): Promise<void> {
    try {
      const output = await executeCommand('adguardvpn-cli disconnect');

      if (output.includes('error') || output.includes('failed')) {
        throw new Error('Disconnect failed');
      }

      return;
    } catch (error: any) {
      throw new Error('Failed to disconnect');
    }
  },

  async getLocations(): Promise<Location[]> {
    try {
      const output = await executeCommand('adguardvpn-cli list-locations');

      const locations: Location[] = [];
      const lines = output.split('\n');

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.includes('Available') || trimmed.includes('---')) {
          continue;
        }

        const parts = trimmed.split(/\s+/);
        if (parts.length >= 2) {
          const name = parts[0];
          const country = parts.slice(1).join(' ').replace(/\(.+\)/, '').trim();

          locations.push({
            name,
            country: country || name,
          });
        }
      }

      if (locations.length === 0) {
        return [
          { name: 'Amsterdam', country: 'Netherlands' },
          { name: 'Frankfurt', country: 'Germany' },
          { name: 'London', country: 'United Kingdom' },
          { name: 'New York', country: 'United States' },
          { name: 'Singapore', country: 'Singapore' },
          { name: 'Tokyo', country: 'Japan' },
          { name: 'Sydney', country: 'Australia' },
          { name: 'Toronto', country: 'Canada' },
          { name: 'Paris', country: 'France' },
          { name: 'Stockholm', country: 'Sweden' },
        ];
      }

      return locations;
    } catch (error) {
      return [
        { name: 'Amsterdam', country: 'Netherlands' },
        { name: 'Frankfurt', country: 'Germany' },
        { name: 'London', country: 'United Kingdom' },
        { name: 'New York', country: 'United States' },
        { name: 'Singapore', country: 'Singapore' },
        { name: 'Tokyo', country: 'Japan' },
      ];
    }
  },
};


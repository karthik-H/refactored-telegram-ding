import { useState } from "react";
import { Bluetooth, BluetoothConnected, Loader2 } from "lucide-react";
import { useTrackPuff } from "@/hooks/use-puffs";
import { useToast } from "@/hooks/use-toast";

// Standard UART Service UUIDs for nRF52840 (Nordic UART Service)
const SERVICE_UUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const CHARACTERISTIC_UUID = "6e400003-b5a3-f393-e0a9-e50e24dcca9e"; // RX Characteristic (Notify)

export function BluetoothConnection() {
  const [device, setDevice] = useState<BluetoothDevice | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const { mutate: trackPuff } = useTrackPuff();
  const { toast } = useToast();

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      // Check if browser supports Bluetooth
      if (!navigator.bluetooth) {
        throw new Error("Web Bluetooth is not supported in this browser. Try Chrome or Edge.");
      }

      console.log("Requesting Bluetooth Device...");
      const selectedDevice = await navigator.bluetooth.requestDevice({
        filters: [{ services: [SERVICE_UUID] }],
        optionalServices: [SERVICE_UUID],
      });

      if (!selectedDevice.gatt) {
        throw new Error("Device does not support GATT connection");
      }

      const server = await selectedDevice.gatt.connect();
      console.log("Connected to GATT Server");

      const service = await server.getPrimaryService(SERVICE_UUID);
      console.log("Got Service");

      const characteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);
      console.log("Got Characteristic");

      // Start notifications
      await characteristic.startNotifications();
      
      characteristic.addEventListener("characteristicvaluechanged", (event) => {
        // This is where we receive data from the board
        // Assuming the board sends a byte '1' or similar for a puff
        const value = (event.target as BluetoothRemoteGATTCharacteristic).value;
        if (value) {
            console.log("Puff detected via Bluetooth!");
            trackPuff({ count: 1 });
            toast({
                title: "Puff Recorded",
                description: "Synced from device.",
                duration: 2000,
            });
        }
      });

      setDevice(selectedDevice);
      
      selectedDevice.addEventListener('gattserverdisconnected', () => {
        setDevice(null);
        toast({
            title: "Disconnected",
            description: "Device disconnected.",
            variant: "destructive",
        });
      });

      toast({
        title: "Connected!",
        description: `Connected to ${selectedDevice.name}`,
      });

    } catch (error) {
      console.error("Bluetooth Error:", error);
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    if (device && device.gatt) {
      device.gatt.disconnect();
    }
  };

  if (device) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium">
        <BluetoothConnected className="w-4 h-4" />
        <span>Connected</span>
        <button 
          onClick={handleDisconnect}
          className="ml-2 text-xs hover:underline opacity-70"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isConnecting}
      className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-full shadow-sm hover:shadow-md hover:bg-slate-50 transition-all text-sm font-medium text-slate-700"
    >
      {isConnecting ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Bluetooth className="w-4 h-4 text-blue-500" />
      )}
      {isConnecting ? "Connecting..." : "Sync Device"}
    </button>
  );
}

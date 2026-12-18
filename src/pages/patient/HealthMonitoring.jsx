// src/pages/patient/HealthMonitoring.jsx
import { useState, useEffect, useRef } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid,
} from 'recharts';
import { HeartPulse, Footprints, Moon, Flame, Watch, Bluetooth, Play, AlertCircle } from 'lucide-react';
import { Badge, Button, Card, StatCard } from '../../components/ui';

// ==================== IndexedDB helpers (no library needed) ====================
const DB_NAME = 'MediConnectHealthDB';
const DB_VERSION = 1;
const STORE_NAME = 'heartRate';

function openHealthDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveHeartRateToDB(bpm, source = 'bluetooth') {
  try {
    const db = await openHealthDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).add({
      bpm,
      source,
      timestamp: new Date().toISOString(),
    });
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (err) {
    console.error('DB save failed:', err);
  }
}

async function getRecentHeartRates(limit = 200) {
  try {
    const db = await openHealthDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const all = await new Promise((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    all.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    return all.slice(-limit);
  } catch (err) {
    console.error('DB read failed:', err);
    return [];
  }
}

// ==================== Static demo data ====================
const INITIAL_DATA = [
  { label: 'Mon', steps: 4200, heartRate: 72, sleep: 7.2 },
  { label: 'Tue', steps: 6500, heartRate: 76, sleep: 6.8 },
  { label: 'Wed', steps: 5200, heartRate: 74, sleep: 7.5 },
  { label: 'Thu', steps: 7800, heartRate: 80, sleep: 8.0 },
  { label: 'Fri', steps: 6100, heartRate: 78, sleep: 7.1 },
  { label: 'Sat', steps: 8500, heartRate: 75, sleep: 7.8 },
  { label: 'Sun', steps: 6250, heartRate: 78, sleep: 7.5 },
];

export default function HealthMonitoring() {
  const [chartData, setChartData] = useState(INITIAL_DATA);
  const [latestHR, setLatestHR] = useState(78);
  const [deviceConnected, setDeviceConnected] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [hasHRService, setHasHRService] = useState(false);
  const [historyCount, setHistoryCount] = useState(0);

  const deviceRef = useRef(null);
  const simulationRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const manualDisconnectRef = useRef(false);

  // ==================== Load saved history on mount ====================
  useEffect(() => {
    const loadHistory = async () => {
      const records = await getRecentHeartRates(500);
      setHistoryCount(records.length);
      if (records.length > 0) {
        const last = records[records.length - 1];
        setLatestHR(last.bpm);
        setChartData(prev => {
          const next = [...prev];
          next[next.length - 1] = { ...next[next.length - 1], heartRate: last.bpm };
          return next;
        });
      }
    };
    loadHistory();
  }, []);

  // ==================== Core: process incoming HR ====================
  const processHeartRate = async (heartRate, source) => {
    if (heartRate < 30 || heartRate > 250) {
      console.warn('Invalid HR reading ignored:', heartRate);
      return;
    }
    setLatestHR(heartRate);
    updateChartWithLiveHR(heartRate);
    await saveHeartRateToDB(heartRate, source);
    setHistoryCount(c => c + 1);
  };

  // ==================== Web Bluetooth characteristic handler ====================
  const handleHeartRateData = (event) => {
    const value = event.target.value;
    const flags = value.getUint8(0);
    const rate16Bits = flags & 0x1;
    let heartRate;
    if (rate16Bits) {
      heartRate = value.getUint16(1, true);
    } else {
      heartRate = value.getUint8(1);
    }
    processHeartRate(heartRate, 'bluetooth');
  };

  // ==================== Attach to GATT server, detect HR service ====================
  const attachToDevice = async (device) => {
    deviceRef.current = device;
    setDeviceName(device.name || 'Unknown Device');
    setStatusMsg('Connecting to GATT server...');

    if (!device.gatt.connected) {
      await device.gatt.connect();
    }

    const server = device.gatt;
    let heartRateFound = false;

    try {
      const services = await server.getPrimaryServices();
      const uuids = services.map(s => s.uuid);
      console.log('Available services:', uuids);

      if (uuids.includes('heart_rate')) {
        const service = await server.getPrimaryService('heart_rate');
        const characteristic = await service.getCharacteristic('heart_rate_measurement');
        await characteristic.startNotifications();
        characteristic.addEventListener('characteristicvaluechanged', handleHeartRateData);
        heartRateFound = true;
      }
    } catch (svcErr) {
      console.warn('Service discovery error:', svcErr);
    }

    setHasHRService(heartRateFound);
    setDeviceConnected(true);

    if (heartRateFound) {
      setStatusMsg('Connected! Live heart rate streaming.');
    } else {
      setStatusMsg('Connected, but this device does not broadcast Heart Rate data.');
    }
  };

  // ==================== Disconnect handler ====================
  const onDisconnected = () => {
    if (manualDisconnectRef.current) {
      manualDisconnectRef.current = false;
      return;
    }
    setDeviceConnected(false);
    setHasHRService(false);
    setDeviceName('');
    setStatusMsg('Device disconnected. Attempting to reconnect...');

    if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    reconnectTimerRef.current = setTimeout(async () => {
      try {
        if (deviceRef.current) {
          await deviceRef.current.gatt.connect();
          await attachToDevice(deviceRef.current);
        }
      } catch (err) {
        console.warn('Auto-reconnect failed:', err);
        setStatusMsg('Reconnect failed. Please scan again.');
        setDeviceName('');
      }
    }, 2000);
  };

  // ==================== Manual Bluetooth scan ====================
  const connectBluetooth = async () => {
    try {
      setError('');
      setStatusMsg('');

      if (!navigator.bluetooth) {
        return setError('Your browser does not support Web Bluetooth. Use Chrome or Edge on Android/Windows. Also make sure you are on HTTPS or localhost.');
      }

      if (navigator.permissions) {
        try {
          const perm = await navigator.permissions.query({ name: 'bluetooth' });
          if (perm.state === 'denied') {
            return setError('Bluetooth permission is denied. Allow Bluetooth permission in browser settings and reload.');
          }
        } catch (e) {
          // ignore if unsupported
        }
      }

      setStatusMsg('Scanning for nearby Bluetooth devices...');

      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['heart_rate', 'battery_service', 'device_information'],
      });

      device.addEventListener('gattserverdisconnected', onDisconnected);
      await attachToDevice(device);

    } catch (err) {
      console.error(err);
      if (err.name === 'NotFoundError') {
        setError('No device selected. Make sure your watch is in Pairing / Broadcast mode and Bluetooth is ON.');
      } else if (err.name === 'SecurityError') {
        setError('Bluetooth blocked by browser. Make sure site is HTTPS / localhost and permission is granted.');
      } else if (err.name === 'NotSupportedError') {
        setError('Web Bluetooth not supported here. Use Chrome/Edge on Android or Windows.');
      } else {
        setError('Connection failed: ' + (err.message || 'Unknown error'));
      }
    }
  };

  // ==================== Reconnect to previously authorized device ====================
  const reconnectPreviousDevice = async () => {
    try {
      if (!navigator.bluetooth || !navigator.bluetooth.getDevices) {
        return setError('Reconnect not supported in this browser.');
      }
      const devices = await navigator.bluetooth.getDevices();
      if (devices.length === 0) {
        return setError('No previously paired device found. Please scan first.');
      }
      const device = devices[devices.length - 1];
      device.addEventListener('gattserverdisconnected', onDisconnected);
      await attachToDevice(device);
    } catch (err) {
      console.warn('Reconnect failed:', err);
      setError('Reconnect failed. Please scan again.');
    }
  };

  // ==================== Manual disconnect ====================
  const disconnectDevice = () => {
    manualDisconnectRef.current = true;
    if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    if (deviceRef.current && deviceRef.current.gatt.connected) {
      deviceRef.current.gatt.disconnect();
    }
    deviceRef.current = null;
    setDeviceConnected(false);
    setHasHRService(false);
    setDeviceName('');
    setStatusMsg('');
  };

  // ==================== Simulation ====================
  const toggleSimulation = () => {
    if (isSimulating) {
      clearInterval(simulationRef.current);
      setIsSimulating(false);
      setLatestHR(78);
      setDeviceConnected(false);
      setHasHRService(false);
      setDeviceName('');
      setStatusMsg('');
    } else {
      setIsSimulating(true);
      setDeviceConnected(true);
      setHasHRService(true);
      setDeviceName('Simulated Smartwatch');
      setStatusMsg('Streaming simulated live data...');

      simulationRef.current = setInterval(() => {
        const randomHR = Math.floor(Math.random() * (95 - 65 + 1)) + 65;
        processHeartRate(randomHR, 'simulation');
      }, 1500);
    }
  };

  // ==================== Update chart latest point ====================
  const updateChartWithLiveHR = (hr) => {
    setChartData(prev => {
      const newData = [...prev];
      newData[newData.length - 1] = { ...newData[newData.length - 1], heartRate: hr };
      return newData;
    });
  };

  // ==================== Cleanup on unmount ====================
  useEffect(() => {
    return () => {
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (deviceRef.current && deviceRef.current.gatt.connected) {
        manualDisconnectRef.current = true;
        deviceRef.current.gatt.disconnect();
      }
      if (simulationRef.current) clearInterval(simulationRef.current);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Health Monitoring</h1>
          <p className="text-sm text-slate-500">Scan and connect to nearby Bluetooth devices.</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {deviceConnected ? (
            <Badge tone="green" className="px-3 py-1.5">
              <Bluetooth size={14} className="mr-1" /> {deviceName}
            </Badge>
          ) : (
            <Badge tone="slate" className="px-3 py-1.5">
              <Watch size={14} className="mr-1" /> No device connected
            </Badge>
          )}

          {deviceConnected ? (
            <Button variant="outline" onClick={disconnectDevice} className="!py-2">
              Disconnect
            </Button>
          ) : (
            <>
              <Button variant="primary" onClick={connectBluetooth} className="!py-2">
                Scan Bluetooth
              </Button>
              <Button variant="soft" onClick={reconnectPreviousDevice} className="!py-2">
                Reconnect
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm flex items-start gap-2">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {statusMsg && !error && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 p-3 rounded-xl text-sm font-medium">
          {statusMsg}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={HeartPulse}
          label="Heart Rate"
          value={latestHR}
          unit="BPM"
          tone="red"
          hint={
            deviceConnected && hasHRService
              ? 'Live reading'
              : deviceConnected
              ? 'No HR service'
              : 'Resting, demo'
          }
        />
        <StatCard icon={Footprints} label="Steps" value="6,250" tone="green" hint="4.7 km" />
        <StatCard icon={Moon} label="Sleep" value="7.5" unit="hrs" tone="blue" />
        <StatCard icon={Flame} label="Calories burned" value="250" unit="kcal" tone="amber" />
      </div>

      <div className="text-xs text-slate-500">
        Saved readings in local database:{' '}
        <span className="font-semibold text-slate-700">{historyCount}</span>
      </div>

      {!deviceConnected && !isSimulating && (
        <div className="bg-slate-100 border border-slate-200 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-slate-800 text-sm">Testing without a physical watch?</p>
            <p className="text-xs text-slate-600">Click simulate to generate a live graph feed.</p>
          </div>
          <Button variant="soft" onClick={toggleSimulation}>
            <Play size={16} /> Simulate Live Data
          </Button>
        </div>
      )}

      {isSimulating && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 p-3 rounded-xl text-sm flex items-center justify-between">
          <span>Simulation is running…</span>
          <Button variant="outline" onClick={toggleSimulation} className="!py-1 !px-3 text-xs">
            Stop Simulation
          </Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-800">Weekly steps</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="steps" fill="#1fa389" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center justify-between">
            Heart rate trend
            {deviceConnected && hasHRService && (
              <span className="text-xs text-rose-500 animate-pulse font-bold flex items-center gap-1">
                <span className="h-2 w-2 bg-rose-500 rounded-full"></span> LIVE
              </span>
            )}
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 110]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="heartRate"
                  stroke="#e11d48"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#e11d48' }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
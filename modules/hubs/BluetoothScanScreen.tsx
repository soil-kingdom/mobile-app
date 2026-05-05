import { useState, useEffect } from "react";
import { useThemeColors } from "@/theme";
import { View, Pressable, StyleSheet } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { Header } from "../shared/Header";
import { BluetoothScanningScreen } from "./components/BluetoothScanningScreen";
import { BluetoothConnectingScreen } from "./components/BluetoothConnectingScreen";
import { BluetoothConfirmingScreen } from "./components/BluetoothConfirmingScreen";

interface BluetoothDevice {
    id: string;
    name: string;
    rssi: number;
    uuid?: string;
}

interface Hub {
    id: string;
    name: string;
    status: 'online' | 'offline' | 'error';
    wifiConnected: boolean;
    wifiSSID?: string;
    lastUpdate: Date;
}

type ScreenState = 'scanning' | 'connecting' | 'confirming';

interface BluetoothScanScreenProps {
    onBack: () => void;
    onSelectDevice: (hub: Hub) => void;
}

export function BluetoothScanScreen({ onBack, onSelectDevice }: BluetoothScanScreenProps) {
    const colors = useThemeColors();
    const [screenState, setScreenState] = useState<ScreenState>('scanning');
    const [isScanning, setIsScanning] = useState(false);
    const [devices, setDevices] = useState<BluetoothDevice[]>([]);
    const [selectedDevice, setSelectedDevice] = useState<BluetoothDevice | null>(null);
    const [error, setError] = useState<string | null>(null);

    const startScan = () => {
        setIsScanning(true);
        setDevices([]);
        setError(null);
        setScreenState('scanning');

        const mockDevices: BluetoothDevice[] = [
            { id: "BLE-001", name: "SoilHub-A7F3", rssi: -45 },
            { id: "BLE-002", name: "SoilHub-B2E9", rssi: -67 },
            { id: "BLE-003", name: "SoilHub-C1D4", rssi: -82 },
        ];

        let foundDevices: BluetoothDevice[] = [];

        mockDevices.forEach((device, index) => {
            setTimeout(() => {
                foundDevices = [...foundDevices, device];
                setDevices([...foundDevices]);

                if (index === mockDevices.length - 1) {
                    setTimeout(() => setIsScanning(false), 500);
                }
            }, (index + 1) * 1000);
        });
    };

    useEffect(() => {
        startScan();
    }, []);

    const handleSelectDevice = (device: BluetoothDevice) => {
        setSelectedDevice(device);
        setScreenState('connecting');
        setError(null);

        // Simulate connection
        setTimeout(() => {
            const uuid = `${device.id}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
            setSelectedDevice({ ...device, uuid });
            setScreenState('confirming');
        }, 2500);
    };

    const handleConfirmAdd = () => {
        if (!selectedDevice) return;

        const newHub: Hub = {
            id: `h${Date.now()}`,
            name: selectedDevice.name,
            status: 'online',
            wifiConnected: false,
            lastUpdate: new Date(),
        };

        onSelectDevice(newHub);
    };

    const handleBackFromConnection = () => {
        if (screenState === 'confirming' || screenState === 'connecting') {
            setScreenState('scanning');
            setSelectedDevice(null);
            startScan();
        } else {
            onBack();
        }
    };

    const backButton = (
        <Pressable
            onPress={handleBackFromConnection}
            style={styles.backButton}
        >
            <ChevronLeft size={20} color="white" />
        </Pressable>
    );

    const headerTitle =
        screenState === 'scanning'
            ? 'Scan Bluetooth'
            : screenState === 'connecting'
                ? 'Connexion'
                : 'Confirmation';

    const headerSubtitle =
        screenState === 'scanning'
            ? 'Recherche de hubs à proximité'
            : screenState === 'connecting'
                ? 'Connexion au hub en cours...'
                : 'Vérifiez les informations du hub';

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.headerWrapper}>
                <Header
                    title={headerTitle}
                    subtitle={headerSubtitle}
                    back={backButton}
                />
            </View>

            {screenState === 'scanning' && (
                <BluetoothScanningScreen
                    isScanning={isScanning}
                    devices={devices}
                    error={error}
                    onStartScan={startScan}
                    onSelectDevice={handleSelectDevice}
                />
            )}

            {screenState === 'connecting' && selectedDevice && (
                <View style={styles.centerContent}>
                    <BluetoothConnectingScreen device={selectedDevice} />
                </View>
            )}

            {screenState === 'confirming' && selectedDevice && (
                <BluetoothConfirmingScreen
                    device={selectedDevice}
                    onConfirm={handleConfirmAdd}
                    onCancel={() => {
                        setScreenState('scanning');
                        setSelectedDevice(null);
                        startScan();
                    }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerWrapper: {
        width: '100%',
    },
    centerContent: {
        flex: 1,
        justifyContent: 'center',
    },
    backButton: {
        paddingHorizontal: 8,
        paddingVertical: 6,
    },
});

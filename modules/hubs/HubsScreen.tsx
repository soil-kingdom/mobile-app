import { useState } from 'react';
import { useThemeColors } from "@/theme";
import { ScrollView, StyleSheet, View, Pressable, Text } from "react-native";
import { Plus } from 'lucide-react-native';
import { Header } from "../shared/Header";
import { HubTile } from "./components/HubTile";
import { WifiConfigDialog } from "./components/WifiConfigDialog";
import { BluetoothScanScreen } from "./BluetoothScanScreen";

interface Hub {
    id: string;
    name: string;
    status: 'online' | 'offline' | 'error';
    wifiConnected: boolean;
    wifiSSID?: string;
    lastUpdate: Date;
}

const INITIAL_HUBS: Hub[] = [
    {
        id: 'hub-1',
        name: 'Hub Principal',
        status: 'online',
        wifiConnected: true,
        wifiSSID: 'Jardin-WiFi',
        lastUpdate: new Date(Date.now() - 5 * 60000) // 5 minutes ago
    },
    {
        id: 'hub-2',
        name: 'Hub Serre',
        status: 'online',
        wifiConnected: true,
        wifiSSID: 'Serre-WiFi',
        lastUpdate: new Date(Date.now() - 15 * 60000) // 15 minutes ago
    },
    {
        id: 'hub-3',
        name: 'Hub Verger',
        status: 'offline',
        wifiConnected: false,
        lastUpdate: new Date(Date.now() - 2 * 3600000) // 2 hours ago
    }
];

export default function HubsScreen() {
    const colors = useThemeColors();
    const [hubs, setHubs] = useState(INITIAL_HUBS);
    const [showBluetoothScan, setShowBluetoothScan] = useState(false);
    const [showWifiDialog, setShowWifiDialog] = useState(false);
    const [selectedHubForWifi, setSelectedHubForWifi] = useState<Hub | null>(null);

    const handleConfigWifi = (hub: Hub) => {
        setSelectedHubForWifi(hub);
        setShowWifiDialog(true);
    };

    const handleDeleteHub = (hubId: string) => {
        setHubs(hubs.filter(h => h.id !== hubId));
    };

    const handleAddHub = () => {
        setShowBluetoothScan(true);
    };

    const handleSelectDevice = (newHub: Hub) => {
        setHubs([...hubs, newHub]);
        setShowBluetoothScan(false);
    };

    const handleBackFromBluetooth = () => {
        setShowBluetoothScan(false);
    };

    const handleConfigureWifi = (hubId: string, ssid: string, password: string) => {
        setHubs(hubs.map(hub =>
            hub.id === hubId
                ? { ...hub, wifiSSID: ssid, wifiConnected: true, lastUpdate: new Date() }
                : hub
        ));
        setShowWifiDialog(false);
        setSelectedHubForWifi(null);
    };

    if (showBluetoothScan) {
        return (
            <BluetoothScanScreen
                onBack={handleBackFromBluetooth}
                onSelectDevice={handleSelectDevice}
            />
        );
    }

    const addHubButton = (
        <Pressable
            onPress={handleAddHub}
            style={[styles.addButton, { backgroundColor: colors.background }]}
        >
            <Plus size={24} color={colors.brand.primary} />
        </Pressable>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.headerWrapper}>
                <Header
                    title="Mes Hubs"
                    subtitle="Gérez vos passerelles LoRaWAN"
                    action={addHubButton}
                />
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.hubsList}>
                    {hubs.map((hub) => (
                        <HubTile
                            key={hub.id}
                            hub={hub}
                            connectedSensors={[]} // À remplacer avec les vrais capteurs
                            onConfigWifi={handleConfigWifi}
                            onDelete={handleDeleteHub}
                        />
                    ))}
                </View>
            </ScrollView>

            <WifiConfigDialog
                visible={showWifiDialog}
                hub={selectedHubForWifi}
                onClose={() => {
                    setShowWifiDialog(false);
                    setSelectedHubForWifi(null);
                }}
                onConfigureWifi={handleConfigureWifi}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 0
    },
    scrollContent: {
        paddingBottom: 24
    },
    headerWrapper: {
        width: '100%'
    },
    hubsList: {
        paddingHorizontal: 16,
        paddingTop: 12
    },
    addButton: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
        elevation: 3
    },
    buttonText: {
        fontSize: 13,
        fontWeight: '600'
    }

});
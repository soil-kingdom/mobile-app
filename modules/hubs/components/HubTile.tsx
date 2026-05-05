import { useThemeColors } from "@/theme";
import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import { Radio, Activity, Wifi, WifiOff, Settings, Trash2 } from "lucide-react-native";

interface Hub {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'error';
  wifiConnected: boolean;
  wifiSSID?: string;
  lastUpdate: Date;
}

interface HubTileProps {
  hub: Hub;
  connectedSensors: any[];
  onConfigWifi: (hub: Hub) => void;
  onDelete: (hubId: string) => void;
}

export function HubTile({ hub, connectedSensors, onConfigWifi, onDelete }: HubTileProps) {
  const colors = useThemeColors();

  const getStatusColor = (status: 'online' | 'offline' | 'error'): string => {
    switch (status) {
      case 'online':
        return '#10b981'; // emerald
      case 'offline':
        return '#f59e0b'; // amber
      case 'error':
        return '#ef4444'; // red
      default:
        return '#6b7280'; // gray
    }
  };

  const getStatusText = (status: 'online' | 'offline' | 'error'): string => {
    switch (status) {
      case 'online':
        return 'En ligne';
      case 'offline':
        return 'Hors ligne';
      case 'error':
        return 'Erreur';
      default:
        return 'Inconnu';
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirmer la suppression',
      `Êtes-vous sûr de vouloir supprimer ${hub.name} ?`,
      [
        { text: 'Annuler', onPress: () => {}, style: 'cancel' },
        {
          text: 'Supprimer',
          onPress: () => onDelete(hub.id),
          style: 'destructive'
        }
      ]
    );
  };

  const lastUpdateText = hub.lastUpdate.toLocaleString('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.background,
          borderColor: colors.border
        }
      ]}
    >
      {/* Header with icon and name */}
      <View style={styles.headerContainer}>
        <View style={styles.iconAndNameContainer}>
          <View style={[styles.iconWrapper, { backgroundColor: '#10b981' }]}>
            <Radio size={24} color="white" />
          </View>
          <View>
            <Text style={[styles.hubName, { color: colors.textPrimary }]}>
              {hub.name}
            </Text>
            <View style={styles.statusContainer}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getStatusColor(hub.status) }
                ]}
              />
              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                {getStatusText(hub.status)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Connected Sensors */}
      <View
        style={[
          styles.infoBox,
          { backgroundColor: colors.background }
        ]}
      >
        <Activity size={16} color="#10b981" />
        <Text style={[styles.infoText, { color: colors.textPrimary }]}>
          {connectedSensors.length} capteur
          {connectedSensors.length > 1 ? 's' : ''} connecté
          {connectedSensors.length > 1 ? 's' : ''}
        </Text>
      </View>

      {/* WiFi Status */}
      <View
        style={[
          styles.infoBox,
          { backgroundColor: colors.background }
        ]}
      >
        {hub.wifiConnected ? (
          <>
            <Wifi size={16} color="#10b981" />
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
              WiFi: {hub.wifiSSID || 'Connecté'}
            </Text>
          </>
        ) : (
          <>
            <WifiOff size={16} color="#ef4444" />
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
              WiFi non configuré
            </Text>
          </>
        )}
      </View>

      {/* Last Update */}
      <Text style={[styles.lastUpdateText, { color: colors.textSecondary }]}>
        Dernière mise à jour: {lastUpdateText}
      </Text>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <Pressable
          onPress={() => onConfigWifi(hub)}
          style={[
            styles.actionButton,
            styles.wifiButton,
            { borderColor: '#059669' }
          ]}
        >
          <Settings size={16} color="#059669" />
          <Text style={[styles.buttonText, { color: '#059669' }]}>
            WiFi
          </Text>
        </Pressable>

        <Pressable
          onPress={handleDelete}
          style={[
            styles.actionButton,
            styles.deleteButton,
            { borderColor: '#ef4444' }
          ]}
        >
          <Trash2 size={16} color="#ef4444" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12
  },
  iconAndNameContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    flex: 1
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4
  },
  hubName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  statusText: {
    fontSize: 13
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8
  },
  infoText: {
    fontSize: 13,
    flex: 1
  },
  lastUpdateText: {
    fontSize: 11,
    marginBottom: 12
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6
  },
  wifiButton: {
    flex: 2
  },
  deleteButton: {
    flex: 1
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '600'
  }
});

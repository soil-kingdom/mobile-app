import { useThemeColors } from "@/theme";
import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native";
import { Radio, Check, AlertCircle } from "lucide-react-native";

interface BluetoothDevice {
  id: string;
  name: string;
  rssi: number;
  uuid?: string;
}

interface BluetoothConfirmingScreenProps {
  device: BluetoothDevice;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BluetoothConfirmingScreen({
  device,
  onConfirm,
  onCancel,
}: BluetoothConfirmingScreenProps) {
  const colors = useThemeColors();

  const getSignalColor = (rssi: number) => {
    if (rssi > -50) return '#10b981'; // green
    if (rssi > -70) return '#eab308'; // yellow
    return '#f97316'; // orange
  };

  const getSignalText = (rssi: number) => {
    if (rssi > -50) return 'Signal fort';
    if (rssi > -70) return 'Signal moyen';
    return 'Signal faible';
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Success Alert */}
      <View
        style={[
          styles.alert,
          { backgroundColor: colors.background, borderColor: '#10b981' }
        ]}
      >
        <Check size={18} color="#10b981" />
        <Text style={[styles.alertText, { color: '#047857' }]}>
          Hub connecté avec succès !
        </Text>
      </View>

      {/* Device Info Card */}
      <View
        style={[
          styles.infoCard,
          { backgroundColor: colors.background, borderColor: colors.border }
        ]}
      >
        <View style={styles.deviceHeader}>
          <View style={styles.deviceIcon}>
            <Radio size={24} color="white" />
          </View>

          <View style={styles.deviceHeaderText}>
            <Text style={[styles.deviceName, { color: colors.textPrimary }]}>
              {device.name}
            </Text>
            <Text style={[styles.deviceIdText, { color: colors.textSecondary }]}>
              ID: {device.id}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* UUID */}
        <View style={[styles.infoRow, { backgroundColor: colors.background }]}>
          <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
            UUID de l&apos;appareil
          </Text>
          <Text
            style={[styles.infoValue, { color: colors.textPrimary }]}
            numberOfLines={2}
          >
            {device.uuid || 'Non généré'}
          </Text>
        </View>

        {/* Signal Strength */}
        <View style={[styles.infoRow, { backgroundColor: colors.background }]}>
          <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
            Force du signal
          </Text>
          <View style={styles.signalInfo}>
            <View
              style={[
                styles.signalDot,
                { backgroundColor: getSignalColor(device.rssi) }
              ]}
            />
            <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
              {getSignalText(device.rssi)} ({device.rssi} dBm)
            </Text>
          </View>
        </View>

        {/* Status */}
        <View style={[styles.infoRow, { backgroundColor: colors.background }]}>
          <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
            Statut
          </Text>
          <View style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
              Connecté
            </Text>
          </View>
        </View>
      </View>

      {/* Info Alert */}
      <View
        style={[
          styles.alert,
          { backgroundColor: colors.background, borderColor: '#eab308' }
        ]}
      >
        <AlertCircle size={18} color="#d97706" />
        <Text style={[styles.alertText, { color: '#92400e' }]}>
          Après confirmation, vous pourrez configurer le WiFi du hub pour qu&apos;il se connecte à votre réseau.
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonGroup}>
        <Pressable
          onPress={onCancel}
          style={[
            styles.button,
            styles.cancelButton,
            { borderColor: colors.border }
          ]}
        >
          <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
            Annuler
          </Text>
        </Pressable>

        <Pressable
          onPress={onConfirm}
          style={[styles.button, styles.confirmButton]}
        >
          <Check size={16} color="white" />
          <Text style={styles.confirmButtonText}>Confirmer l&apos;ajout</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  alertText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  infoCard: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 12,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deviceIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  deviceHeaderText: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  deviceIdText: {
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 8,
  },
  infoRow: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  signalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  signalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  cancelButton: {
    borderWidth: 1,
  },
  confirmButton: {
    backgroundColor: '#10b981',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

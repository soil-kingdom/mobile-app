import { useState } from 'react';
import { useThemeColors } from "@/theme";
import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Wifi, Eye, EyeOff, AlertCircle, Check } from "lucide-react-native";

interface Hub {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'error';
  wifiConnected: boolean;
  wifiSSID?: string;
  lastUpdate: Date;
}

interface WifiConfigDialogProps {
  visible: boolean;
  hub: Hub | null;
  onClose: () => void;
  onConfigureWifi: (hubId: string, ssid: string, password: string) => void;
}

export function WifiConfigDialog({
  visible,
  hub,
  onClose,
  onConfigureWifi,
}: WifiConfigDialogProps) {
  const colors = useThemeColors();
  const [wifiSSID, setWifiSSID] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isConfiguring, setIsConfiguring] = useState(false);

  const handleConfigure = async () => {
    if (!wifiSSID.trim() || !wifiPassword.trim() || !hub) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setIsConfiguring(true);

    // Simulation de configuration pendant 2 secondes
    setTimeout(() => {
      onConfigureWifi(hub.id, wifiSSID, wifiPassword);
      setIsConfiguring(false);
      setWifiSSID('');
      setWifiPassword('');
      setShowPassword(false);
      onClose();
    }, 2000);
  };

  const handleClose = () => {
    if (!isConfiguring) {
      setWifiSSID('');
      setWifiPassword('');
      setShowPassword(false);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.dialog,
            { backgroundColor: colors.background, borderColor: colors.border }
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Configuration WiFi
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {hub?.name}
            </Text>
          </View>

          {isConfiguring ? (
            // Loading State
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#10b981" />
              <Text
                style={[styles.loadingText, { color: colors.textPrimary }]}
              >
                Configuration en cours...
              </Text>
              <Text
                style={[styles.loadingSubtext, { color: colors.textSecondary }]}
              >
                Envoi des paramètres WiFi au hub
              </Text>
            </View>
          ) : (
            // Form Content
            <View style={styles.content}>
              {/* Info Alert */}
              <View
                style={[
                  styles.alert,
                  {
                    backgroundColor: colors.background,
                    borderColor: '#3b82f6'
                  }
                ]}
              >
                <Wifi size={18} color="#3b82f6" />
                <Text
                  style={[styles.alertText, { color: '#1e40af' }]}
                  numberOfLines={3}
                >
                  Assurez-vous que le hub est allumé et en mode configuration
                  (voyant clignotant).
                </Text>
              </View>

              {/* SSID Input */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>
                  Nom du réseau WiFi (SSID)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: colors.textPrimary,
                      borderColor: colors.border,
                      backgroundColor: colors.background
                    }
                  ]}
                  placeholder="Ex: MonWiFi"
                  placeholderTextColor={colors.textMuted}
                  value={wifiSSID}
                  onChangeText={setWifiSSID}
                  editable={!isConfiguring}
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>
                  Mot de passe WiFi
                </Text>
                <View style={styles.passwordInputWrapper}>
                  <TextInput
                    style={[
                      styles.passwordInput,
                      {
                        color: colors.textPrimary,
                        borderColor: colors.border,
                        backgroundColor: colors.background
                      }
                    ]}
                    placeholder="••••••••"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showPassword}
                    value={wifiPassword}
                    onChangeText={setWifiPassword}
                    editable={!isConfiguring}
                  />
                  <Pressable
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                  >
                    {showPassword ? (
                      <EyeOff size={18} color={colors.textMuted} />
                    ) : (
                      <Eye size={18} color={colors.textMuted} />
                    )}
                  </Pressable>
                </View>
              </View>

              {/* Security Alert */}
              <View
                style={[
                  styles.alert,
                  {
                    backgroundColor: colors.background,
                    borderColor: '#f59e0b'
                  }
                ]}
              >
                <AlertCircle size={18} color="#f59e0b" />
                <Text
                  style={[styles.alertText, { color: '#92400e' }]}
                  numberOfLines={3}
                >
                  Les informations WiFi sont envoyées de manière sécurisée au
                  hub via Bluetooth Low Energy.
                </Text>
              </View>
            </View>
          )}

          {/* Footer */}
          {!isConfiguring && (
            <View style={styles.footer}>
              <Pressable
                onPress={handleClose}
                style={[
                  styles.button,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border
                  }
                ]}
              >
                <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
                  Annuler
                </Text>
              </Pressable>
              <Pressable
                onPress={handleConfigure}
                disabled={!wifiSSID.trim() || !wifiPassword.trim()}
                style={[
                  styles.button,
                  styles.configureButton,
                  {
                    opacity:
                      !wifiSSID.trim() || !wifiPassword.trim() ? 0.6 : 1
                  }
                ]}
              >
                <Check size={18} color="white" />
                <Text style={styles.configureButtonText}>Configurer</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialog: {
    borderRadius: 16,
    borderWidth: 1,
    width: '85%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
  },
  content: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 12,
  },
  loadingContainer: {
    paddingVertical: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
  loadingSubtext: {
    fontSize: 12,
    marginTop: 4,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  alertText: {
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
  inputGroup: {
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  passwordInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    paddingRight: 40,
    fontSize: 14,
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    padding: 6,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  button: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  configureButton: {
    backgroundColor: '#10b981',
    borderWidth: 0,
    flexDirection: 'row',
    gap: 6,
  },
  configureButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
});

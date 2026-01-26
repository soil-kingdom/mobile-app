import {
   Text,
   View,
   StyleSheet,
   ScrollView,
   TouchableOpacity,
   ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';

interface SoilData {
   moisture: number;
   temperature: number;
   humidity: number;
   [key: string]: any;
}

export default function AccueilScreen() {
   const [data, setData] = useState<SoilData[] | null>(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      fetch('http://89.116.38.161:8000/data')
         .then(response => response.json())
         .then(json => {
            setData(json);
            setLoading(false);
         })
         .catch(err => {
            console.error(err);
            setError(err.message);
            setLoading(false);
         });
   }, []);

   return (
      <LinearGradient
         colors={['#97B49F', '#8AAF92', '#447251']}
         locations={[0, 0.41, 0.87]}
         style={styles.gradient}
      >
         <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
         >
            <View style={styles.header}>
               <Text style={styles.headerTitle}>API Data</Text>
            </View>

            <View style={styles.content}>
               {loading ? (
                  <ActivityIndicator size="large" color="#ffffff" />
               ) : error ? (
                  <Text style={{ color: 'red', fontSize: 16 }}>
                     Error: {error}
                  </Text>
               ) : (
                  <Text
                     style={{
                        color: 'white',
                        fontFamily: 'Courier',
                        fontSize: 12
                     }}
                  >
                     {JSON.stringify(data, null, 2)}
                  </Text>
               )}
            </View>
         </ScrollView>
      </LinearGradient>
   );
}

const styles = StyleSheet.create({
   gradient: {
      flex: 1
   },
   header: {
      paddingTop: 60,
      paddingBottom: 32,
      paddingHorizontal: 24
   },
   headerTitle: {
      fontSize: 32,
      fontWeight: 'bold',
      color: 'white',
      marginBottom: 4
   },
   headerSubtitle: {
      fontSize: 16,
      color: '#d1fae5'
   },
   scrollView: {
      flex: 1
   },
   content: {
      padding: 16,
      marginTop: -16
   },
   alert: {
      flexDirection: 'row',
      backgroundColor: '#fffbeb',
      borderWidth: 1,
      borderColor: '#fcd34d',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16
   },
   alertContent: {
      marginLeft: 12,
      flex: 1
   },
   alertTitle: {
      fontWeight: 'bold',
      color: '#92400e',
      marginBottom: 2
   },
   alertText: {
      color: '#92400e'
   },
   metricsGrid: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16
   },
   metricCard: {
      flex: 1,
      backgroundColor: 'white',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#d1fae5'
   },
   metricLabel: {
      fontSize: 12,
      color: '#78716c',
      opacity: 0.8,
      marginTop: 8,
      marginBottom: 4,
      textAlign: 'center'
   },
   metricValue: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#1c1917',
      marginBottom: 8
   },
   badge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6
   },
   badgeText: {
      fontSize: 11,
      fontWeight: '600'
   },
   tipsCard: {
      backgroundColor: '#97B49F',
      borderRadius: 12,
      padding: 20,
      marginBottom: 16,
      borderWidth: 0.8,
      borderColor: '#ffffff'
   },
   tipsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16
   },
   tipsIcon: {
      width: 40,
      height: 40,
      backgroundColor: '#059669',
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12
   },
   tipsTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#059669'
   },
   tipsList: {
      gap: 12
   },
   tipItem: {
      flexDirection: 'row',
      alignItems: 'flex-start'
   },
   tipBullet: {
      color: '#ffffff',
      fontSize: 16,
      marginRight: 8,
      marginTop: 2
   },
   tipText: {
      flex: 1,
      color: '#ffffff',
      lineHeight: 20
   },
   sensorsSection: {
      marginBottom: 16
   },
   sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#1c1917',
      marginBottom: 12
   },
   sensorsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8
   },
   sensorCard: {
      width: '48.5%',
      backgroundColor: 'white',
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: '#e7e5e4'
   },
   sensorHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 12
   },
   sensorAvatar: {
      width: 40,
      height: 40,
      backgroundColor: '#059669',
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8
   },
   sensorAvatarText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 16
   },
   sensorInfo: {
      flex: 1
   },
   sensorName: {
      fontSize: 14,
      fontWeight: '600',
      color: '#1c1917',
      marginBottom: 2
   },
   sensorPlantType: {
      fontSize: 12,
      color: '#78716c'
   },
   sensorStats: {
      fontSize: 13,
      color: '#57534e'
   },
   actionsGrid: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 8,
      marginBottom: 24
   }
});

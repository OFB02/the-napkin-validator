import { useState, useRef, useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import WelcomeScreen from './components/Wecome/welcome';
import CalculatorScreen from './components/Calculation/CalculatorScreen';
import SavedScreen from './components/Saved/SavedScreen';
import CalculationSelectScreen from './components/CalculationSelect/CalculationSelectScreen';
import MetricCalculatorScreen from './components/CalculationSelect/MetricCalculatorScreen';
import { CalculatorIcon, SavedIcon, MetricsIcon } from './components/Icons/TabIcons';
import { CalculationType } from './types/calculations';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';

type Screen = 'calculator' | 'saved' | 'calculation-select';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function AppContent() {
  const { t } = useLanguage();
  const [showWelcome, setShowWelcome] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<Screen>('calculator');
  const [selectedMetric, setSelectedMetric] = useState<CalculationType | null>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const metricSlideAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;

  useEffect(() => {
    const targetValue = 
      currentScreen === 'calculator' ? 0 : 
      currentScreen === 'calculation-select' ? -SCREEN_WIDTH : 
      -SCREEN_WIDTH * 2;
    
    Animated.spring(slideAnim, {
      toValue: targetValue,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }, [currentScreen]);

  useEffect(() => {
    if (selectedMetric) {
      // Slide in metric calculator from right
      Animated.spring(metricSlideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      // Slide out metric calculator to right
      Animated.spring(metricSlideAnim, {
        toValue: SCREEN_WIDTH,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    }
  }, [selectedMetric]);

  // Automatically close metric calculator when navigating away from metrics screen
  useEffect(() => {
    if (currentScreen !== 'calculation-select' && selectedMetric) {
      setSelectedMetric(null);
    }
  }, [currentScreen]);

  if (showWelcome) {
    return <WelcomeScreen onFinish={() => setShowWelcome(false)} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.screensContainer}>
        <Animated.View 
          style={[
            styles.screenWrapper,
            {
              transform: [{ translateX: slideAnim }]
            }
          ]}
        >
          <View style={styles.screen}>
            <CalculatorScreen />
          </View>
          <View style={styles.screen}>
            <CalculationSelectScreen
              onSelectMetric={(metricId) => {
                setSelectedMetric(metricId);
              }}
            />
          </View>
          <View style={styles.screen}>
            <SavedScreen />
          </View>
        </Animated.View>

        {/* Metric Calculator Overlay with slide animation */}
        {currentScreen === 'calculation-select' && (
          <Animated.View
            style={[
              styles.metricCalculatorOverlay,
              {
                transform: [{ translateX: metricSlideAnim }]
              }
            ]}
            pointerEvents={selectedMetric ? 'auto' : 'none'}
          >
            {selectedMetric && (
              <MetricCalculatorScreen
                metricType={selectedMetric}
                onBack={() => setSelectedMetric(null)}
              />
            )}
          </Animated.View>
        )}
      </View>
      
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, currentScreen === 'calculator' && styles.tabActive]}
          onPress={() => setCurrentScreen('calculator')}
          activeOpacity={0.7}
        >
          <CalculatorIcon focused={currentScreen === 'calculator'} />
          <Text style={[
            styles.tabText, 
            currentScreen === 'calculator' && styles.tabTextActiveCalculator
          ]}>
            {t('tab.valuation')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, currentScreen === 'calculation-select' && styles.tabActiveMetrics]}
          onPress={() => setCurrentScreen('calculation-select')}
          activeOpacity={0.7}
        >
          <MetricsIcon focused={currentScreen === 'calculation-select'} />
          <Text style={[
            styles.tabText, 
            currentScreen === 'calculation-select' && styles.tabTextActiveMetrics
          ]}>
            {t('tab.metrics')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, currentScreen === 'saved' && styles.tabActiveSaved]}
          onPress={() => setCurrentScreen('saved')}
          activeOpacity={0.7}
        >
          <SavedIcon focused={currentScreen === 'saved'} />
          <Text style={[
            styles.tabText, 
            currentScreen === 'saved' && styles.tabTextActiveSaved
          ]}>
            {t('tab.saved')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screensContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  screenWrapper: {
    flexDirection: 'row',
    width: SCREEN_WIDTH * 3,
    height: '100%',
  },
  screen: {
    width: SCREEN_WIDTH,
    flex: 1,
  },
  metricCalculatorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: SCREEN_WIDTH,
    backgroundColor: '#fafafa',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingBottom: 20,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    gap: 4,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  tabActiveMetrics: {
    borderBottomWidth: 2,
    borderBottomColor: '#8b5cf6',
  },
  tabActiveSaved: {
    borderBottomWidth: 2,
    borderBottomColor: '#10b981',
  },
  tabText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  tabTextActiveCalculator: {
    color: '#3b82f6',
  },
  tabTextActiveMetrics: {
    color: '#8b5cf6',
  },
  tabTextActiveSaved: {
    color: '#10b981',
  },
});

/**
 * @module ContextualAdaptationEngine
 * @description Adaptation Contextuelle - Signaux temps réel pour une optimisation dynamique
 * 
 * Fonctionnalités:
 * - Surveillance multi-signaux (load, latency, cost, carbon)
 * - Adaptation automatique des stratégies marketing
 * - Optimisation en temps réel basée sur le contexte
 * - Intelligence émotionnelle adaptative
 * - Ajustement dynamique du ton et du contenu
 * 
 * @version 2.0.0
 * @author WhatsMaster R&D - Contextual AI Lab
 */

import { EventEmitter } from 'events';

// ==================== TYPES ====================

export type SignalType = 'load' | 'latency' | 'cost' | 'carbon' | 'engagement' | 'sentiment' | 'conversion';
export type ContextState = 'optimal' | 'degraded' | 'critical' | 'opportunity';
export type AdaptationAction = 'scale_content' | 'reduce_frequency' | 'change_tone' | 'pause_campaign' | 'boost_budget';

export interface RealTimeSignal {
  type: SignalType;
  value: number;
  threshold: {
    warning: number;
    critical: number;
  };
  trend: 'increasing' | 'decreasing' | 'stable';
  velocity: number; // rate of change
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface ContextSnapshot {
  pluginId: string;
  timestamp: number;
  signals: Record<SignalType, RealTimeSignal>;
  overallState: ContextState;
  healthScore: number; // 0-100
  recommendations: AdaptationRecommendation[];
}

export interface AdaptationRecommendation {
  action: AdaptationAction;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  reason: string;
  expectedImpact: {
    metric: string;
    improvement: number; // percentage
    confidence: number;
  };
  expiresAt: number;
}

export interface EmotionalContext {
  userSegment: string;
  currentMood: 'excited' | 'neutral' | 'frustrated' | 'curious' | 'urgent';
  engagementLevel: number; // 0-1
  receptivityScore: number; // 0-1
  preferredTone: string;
  bestContactTime: string;
  emotionalTriggers: string[];
}

export interface MarketingContext {
  campaignId: string;
  channel: 'whatsapp' | 'email' | 'sms' | 'social';
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  dayOfWeek: number;
  isHoliday: boolean;
  seasonality: 'low' | 'normal' | 'high' | 'peak';
  competitorActivity: 'low' | 'medium' | 'high';
  marketSentiment: 'positive' | 'neutral' | 'negative';
}

export interface AdaptiveStrategy {
  contextId: string;
  originalStrategy: any;
  adaptedStrategy: any;
  adaptations: Array<{
    field: string;
    originalValue: any;
    newValue: any;
    reason: string;
    signalTrigger: SignalType;
  }>;
  effectivenessScore?: number;
  appliedAt: number;
}

// ==================== MOTEUR D'ADAPTATION ====================

export class ContextualAdaptationEngine extends EventEmitter {
  private signals: Map<string, Map<SignalType, RealTimeSignal>> = new Map();
  private contexts: Map<string, ContextSnapshot> = new Map();
  private emotionalProfiles: Map<string, EmotionalContext> = new Map();
  private marketingContexts: Map<string, MarketingContext> = new Map();
  private adaptiveStrategies: Map<string, AdaptiveStrategy[]> = new Map();
  
  // Thresholds configurables
  private thresholds = {
    load: { warning: 70, critical: 90 },
    latency: { warning: 500, critical: 1000 }, // ms
    cost: { warning: 80, critical: 95 }, // % budget
    carbon: { warning: 60, critical: 85 }, // gCO2 per request
    engagement: { warning: 30, critical: 15 }, // %
    sentiment: { warning: 0.3, critical: 0.1 }, // score -1 to 1
    conversion: { warning: 2, critical: 1 } // %
  };

  /**
   * Mettre à jour un signal en temps réel
   */
  updateSignal(pluginId: string, type: SignalType, value: number, metadata?: Record<string, any>): RealTimeSignal {
    const now = Date.now();
    
    // Récupérer l'historique des signaux
    const pluginSignals = this.signals.get(pluginId) || new Map();
    const previousSignal = pluginSignals.get(type);
    
    // Calculer la tendance et la vélocité
    let trend: RealTimeSignal['trend'] = 'stable';
    let velocity = 0;
    
    if (previousSignal) {
      velocity = value - previousSignal.value;
      if (velocity > 5) trend = 'increasing';
      else if (velocity < -5) trend = 'decreasing';
    }
    
    const threshold = this.thresholds[type as keyof typeof this.thresholds] || { warning: 50, critical: 80 };
    
    const signal: RealTimeSignal = {
      type,
      value,
      threshold: typeof threshold === 'number' ? { warning: threshold, critical: threshold * 1.2 } : threshold,
      trend,
      velocity,
      timestamp: now,
      metadata
    };
    
    pluginSignals.set(type, signal);
    this.signals.set(pluginId, pluginSignals);
    
    // Vérifier si un seuil est franchi
    this.checkThresholds(pluginId, type, signal);
    
    // Mettre à jour le snapshot de contexte
    this.updateContextSnapshot(pluginId);
    
    this.emit('signal:updated', { pluginId, type, value, trend });
    return signal;
  }

  /**
   * Obtenir le snapshot de contexte actuel
   */
  getContextSnapshot(pluginId: string): ContextSnapshot | null {
    return this.contexts.get(pluginId) || null;
  }

  /**
   * Définir le contexte émotionnel d'un segment utilisateur
   */
  setEmotionalContext(segmentId: string, context: Partial<EmotionalContext>): EmotionalContext {
    const existing = this.emotionalProfiles.get(segmentId);
    
    const emotionalContext: EmotionalContext = {
      userSegment: segmentId,
      currentMood: existing?.currentMood || 'neutral',
      engagementLevel: existing?.engagementLevel || 0.5,
      receptivityScore: existing?.receptivityScore || 0.5,
      preferredTone: existing?.preferredTone || 'balanced',
      bestContactTime: existing?.bestContactTime || 'afternoon',
      emotionalTriggers: existing?.emotionalTriggers || [],
      ...context
    };
    
    this.emotionalProfiles.set(segmentId, emotionalContext);
    this.emit('emotional:context_updated', { segmentId, emotionalContext });
    
    return emotionalContext;
  }

  /**
   * Définir le contexte marketing d'une campagne
   */
  setMarketingContext(campaignId: string, context: Partial<MarketingContext>): MarketingContext {
    const now = new Date();
    
    const marketingContext: MarketingContext = {
      campaignId,
      channel: 'whatsapp',
      timeOfDay: this.getTimeOfDay(now),
      dayOfWeek: now.getDay(),
      isHoliday: false,
      seasonality: 'normal',
      competitorActivity: 'medium',
      marketSentiment: 'neutral',
      ...context
    };
    
    this.marketingContexts.set(campaignId, marketingContext);
    this.emit('marketing:context_updated', { campaignId, marketingContext });
    
    return marketingContext;
  }

  /**
   * Adapter une stratégie marketing au contexte actuel
   */
  adaptStrategy(
    campaignId: string,
    originalStrategy: any,
    options?: { forceAdaptation?: boolean }
  ): AdaptiveStrategy {
    const contextId = `${campaignId}_${Date.now()}`;
    const marketingContext = this.marketingContexts.get(campaignId);
    const pluginContext = this.contexts.get(campaignId);
    
    const adaptations: AdaptiveStrategy['adaptations'] = [];
    const adaptedStrategy = { ...originalStrategy };
    
    // Adaptation basée sur le contexte temporel
    if (marketingContext) {
      // Adapter la fréquence selon le moment de la journée
      if (marketingContext.timeOfDay === 'night') {
        adaptations.push({
          field: 'frequency',
          originalValue: originalStrategy.frequency,
          newValue: Math.max(1, originalStrategy.frequency * 0.5),
          reason: 'Réduction nocturne pour éviter le spam',
          signalTrigger: 'load'
        });
        adaptedStrategy.frequency = Math.max(1, originalStrategy.frequency * 0.5);
      }
      
      // Adapter le ton selon le jour de la semaine
      if (marketingContext.dayOfWeek === 0 || marketingContext.dayOfWeek === 6) {
        adaptations.push({
          field: 'tone',
          originalValue: originalStrategy.tone,
          newValue: 'casual',
          reason: 'Ton décontracté pour le weekend',
          signalTrigger: 'engagement'
        });
        adaptedStrategy.tone = 'casual';
      }
      
      // Adapter selon la saisonnalité
      if (marketingContext.seasonality === 'peak') {
        adaptations.push({
          field: 'budget',
          originalValue: originalStrategy.budget,
          newValue: originalStrategy.budget * 1.5,
          reason: 'Augmentation budget pendant les pics saisonniers',
          signalTrigger: 'conversion'
        });
        adaptedStrategy.budget = originalStrategy.budget * 1.5;
      }
    }
    
    // Adaptation basée sur les signaux système
    if (pluginContext) {
      const loadSignal = pluginContext.signals.load;
      const costSignal = pluginContext.signals.cost;
      
      if (loadSignal && loadSignal.value > loadSignal.threshold.critical) {
        adaptations.push({
          field: 'enabled',
          originalValue: true,
          newValue: false,
          reason: 'Pause temporaire - charge critique',
          signalTrigger: 'load'
        });
        adaptedStrategy.enabled = false;
      }
      
      if (costSignal && costSignal.value > costSignal.threshold.warning) {
        adaptations.push({
          field: 'budget',
          originalValue: adaptedStrategy.budget,
          newValue: adaptedStrategy.budget * 0.7,
          reason: 'Réduction budget - alerte coût',
          signalTrigger: 'cost'
        });
        adaptedStrategy.budget = adaptedStrategy.budget * 0.7;
      }
    }
    
    // Adaptation basée sur le contexte émotionnel
    if (marketingContext?.channel) {
      const emotionalContext = this.emotionalProfiles.get(marketingContext.channel);
      
      if (emotionalContext && emotionalContext.receptivityScore < 0.3) {
        adaptations.push({
          field: 'message_style',
          originalValue: 'promotional',
          newValue: 'educational',
          reason: 'Changement de style - faible réceptivité',
          signalTrigger: 'engagement'
        });
        adaptedStrategy.message_style = 'educational';
      }
    }
    
    const strategy: AdaptiveStrategy = {
      contextId,
      originalStrategy,
      adaptedStrategy,
      adaptations,
      appliedAt: Date.now()
    };
    
    // Stocker l'historique
    const history = this.adaptiveStrategies.get(campaignId) || [];
    history.push(strategy);
    if (history.length > 100) history.shift();
    this.adaptiveStrategies.set(campaignId, history);
    
    if (adaptations.length > 0) {
      this.emit('strategy:adapted', { campaignId, adaptations, strategy });
    }
    
    return strategy;
  }

  /**
   * Recommander des actions basées sur le contexte
   */
  getRecommendations(pluginId: string): AdaptationRecommendation[] {
    const context = this.contexts.get(pluginId);
    if (!context) return [];
    
    const recommendations: AdaptationRecommendation[] = [];
    const now = Date.now();
    
    // Analyser chaque signal
    Object.values(context.signals).forEach(signal => {
      if (signal.value > signal.threshold.critical) {
        // État critique
        recommendations.push({
          action: signal.type === 'load' ? 'scale_content' : 'pause_campaign',
          priority: 'urgent',
          reason: `Seuil critique ${signal.type} dépassé (${signal.value})`,
          expectedImpact: {
            metric: signal.type,
            improvement: 50,
            confidence: 0.9
          },
          expiresAt: now + 300000 // 5 minutes
        });
      } else if (signal.value > signal.threshold.warning) {
        // État d'avertissement
        recommendations.push({
          action: signal.type === 'cost' ? 'reduce_frequency' : 'change_tone',
          priority: 'high',
          reason: `Seuil d'avertissement ${signal.type} (${signal.value})`,
          expectedImpact: {
            metric: signal.type,
            improvement: 25,
            confidence: 0.75
          },
          expiresAt: now + 900000 // 15 minutes
        });
      }
      
      // Opportunités basées sur la tendance
      if (signal.trend === 'decreasing' && signal.type === 'latency') {
        recommendations.push({
          action: 'boost_budget',
          priority: 'medium',
          reason: 'Latence en baisse - opportunité d\'augmentation',
          expectedImpact: {
            metric: 'conversion',
            improvement: 15,
            confidence: 0.6
          },
          expiresAt: now + 1800000 // 30 minutes
        });
      }
    });
    
    return recommendations;
  }

  /**
   * Calculer un score d'intelligence émotionnelle pour un message
   */
  calculateEmotionalIntelligenceScore(
    message: string,
    recipientContext: EmotionalContext
  ): number {
    let score = 100;
    
    // Pénaliser si le ton ne correspond pas
    const messageTone = this.analyzeMessageTone(message);
    if (messageTone !== recipientContext.preferredTone) {
      score -= 20;
    }
    
    // Pénaliser si envoyé en dehors des heures préférées
    const currentHour = new Date().getHours();
    const preferredTime = recipientContext.bestContactTime;
    
    if (preferredTime === 'morning' && (currentHour < 8 || currentHour > 12)) score -= 15;
    if (preferredTime === 'afternoon' && (currentHour < 13 || currentHour > 18)) score -= 15;
    if (preferredTime === 'evening' && (currentHour < 19 || currentHour > 22)) score -= 15;
    
    // Bonus si le message contient des déclencheurs émotionnels positifs
    recipientContext.emotionalTriggers.forEach(trigger => {
      if (message.toLowerCase().includes(trigger.toLowerCase())) {
        score += 10;
      }
    });
    
    // Ajuster selon l'humeur actuelle
    if (recipientContext.currentMood === 'frustrated' && message.length > 200) {
      score -= 25; // Messages longs = mauvaise idée quand frustré
    }
    
    if (recipientContext.currentMood === 'excited' && message.includes('🎉')) {
      score += 15; // Emojis appropriés
    }
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Optimiser le timing d'envoi basé sur le contexte
   */
  optimizeSendTime(
    recipientId: string,
    urgency: 'low' | 'medium' | 'high'
  ): { recommendedTime: Date; confidence: number } {
    const emotionalContext = this.emotionalProfiles.get(recipientId);
    
    if (!emotionalContext) {
      // Par défaut: heures de bureau
      return {
        recommendedTime: new Date(Date.now() + 3600000), // +1 heure
        confidence: 0.5
      };
    }
    
    const now = new Date();
    let targetHour: number;
    
    switch (emotionalContext.bestContactTime) {
      case 'morning': targetHour = 10; break;
      case 'afternoon': targetHour = 15; break;
      case 'evening': targetHour = 20; break;
      default: targetHour = 14;
    }
    
    const recommendedTime = new Date(now);
    recommendedTime.setHours(targetHour, 0, 0, 0);
    
    if (recommendedTime < now) {
      recommendedTime.setDate(recommendedTime.getDate() + 1);
    }
    
    // Urgence élevée = envoyer plus tôt
    if (urgency === 'high') {
      recommendedTime.setHours(recommendedTime.getHours() - 2);
    }
    
    const confidence = emotionalContext.receptivityScore * 0.8 + 0.2;
    
    return { recommendedTime, confidence };
  }

  // ==================== MÉTHODES PRIVÉES ====================

  private checkThresholds(pluginId: string, type: SignalType, signal: RealTimeSignal): void {
    if (signal.value > signal.threshold.critical) {
      this.emit('threshold:critical', { pluginId, type, value: signal.value });
    } else if (signal.value > signal.threshold.warning) {
      this.emit('threshold:warning', { pluginId, type, value: signal.value });
    }
  }

  private updateContextSnapshot(pluginId: string): void {
    const pluginSignals = this.signals.get(pluginId);
    if (!pluginSignals) return;
    
    const signalsObj = Object.fromEntries(pluginSignals) as Record<SignalType, RealTimeSignal>;
    
    // Calculer l'état global
    let healthScore = 100;
    let overallState: ContextState = 'optimal';
    
    Object.values(signalsObj).forEach(signal => {
      if (signal.value > signal.threshold.critical) {
        healthScore -= 30;
      } else if (signal.value > signal.threshold.warning) {
        healthScore -= 15;
      }
    });
    
    healthScore = Math.max(0, Math.min(100, healthScore));
    
    if (healthScore < 30) overallState = 'critical';
    else if (healthScore < 60) overallState = 'degraded';
    else if (healthScore > 90) overallState = 'opportunity';
    
    const snapshot: ContextSnapshot = {
      pluginId,
      timestamp: Date.now(),
      signals: signalsObj,
      overallState,
      healthScore,
      recommendations: this.getRecommendations(pluginId)
    };
    
    this.contexts.set(pluginId, snapshot);
    
    if (overallState !== 'optimal') {
      this.emit('context:state_changed', { pluginId, overallState, healthScore });
    }
  }

  private getTimeOfDay(date: Date): MarketingContext['timeOfDay'] {
    const hour = date.getHours();
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 18) return 'afternoon';
    if (hour >= 18 && hour < 22) return 'evening';
    return 'night';
  }

  private analyzeMessageTone(message: string): string {
    const lower = message.toLowerCase();
    
    if (lower.includes('merci') || lower.includes('super')) return 'friendly';
    if (lower.includes('urgent') || lower.includes('immédiat')) return 'urgent';
    if (lower.includes('cordialement') || lower.includes('respectueusement')) return 'professional';
    if (lower.includes('désolé') || lower.includes('comprenons')) return 'empathetic';
    
    return 'neutral';
  }
}

// Export singleton
export const contextualAdapter = new ContextualAdaptationEngine();

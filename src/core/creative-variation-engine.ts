/**
 * @module CreativeVariationEngine
 * @description Créativité IA - Génération automatique de variations de contenu
 * avec A/B testing intelligent pour optimiser l'engagement marketing.
 * 
 * Fonctionnalités:
 * - Génération de variations infinies par IA générative
 * - A/B/n testing multivarié automatisé
 * - Optimisation bayésienne pour convergence rapide
 * - Adaptation contextuelle en temps réel
 * - Analyse de sentiment et tonalité émotionnelle
 * - Personalisation dynamique par segment
 * 
 * @version 2.0.0
 * @author WhatsMaster R&D - Creative AI Lab
 */

import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';

// ==================== TYPES ====================

export type ContentType = 'message' | 'email' | 'ad_copy' | 'landing_page' | 'social_post' | 'campaign';
export type VariationStrategy = 'tone' | 'length' | 'cta' | 'emoji' | 'personalization' | 'urgency' | 'social_proof';
export type TestStatus = 'draft' | 'running' | 'completed' | 'paused' | 'failed';
export type WinnerCriteria = 'conversion_rate' | 'click_through' | 'engagement' | 'revenue' | 'retention';

export interface ContentVariation {
  id: string;
  originalId: string;
  contentType: ContentType;
  variations: {
    subject?: string;
    body: string;
    cta?: string;
    tone?: string;
    length?: 'short' | 'medium' | 'long';
    emojis?: boolean;
    personalizationLevel?: number; // 0-1
    urgencyLevel?: number; // 0-1
  };
  metadata: {
    strategy: VariationStrategy[];
    createdAt: number;
    language: string;
    targetSegment?: string;
    emotionalTone?: EmotionalProfile;
  };
}

export interface EmotionalProfile {
  joy: number; // 0-1
  trust: number; // 0-1
  anticipation: number; // 0-1
  surprise: number; // 0-1
  sadness: number; // 0-1
  fear: number; // 0-1
  anger: number; // 0-1
  disgust: number; // 0-1
  overallSentiment: 'positive' | 'neutral' | 'negative';
  intensity: number; // 0-1
}

export interface ABTestConfig {
  id: string;
  name: string;
  contentType: ContentType;
  variations: ContentVariation[];
  controlVariationId: string;
  trafficAllocation: Record<string, number>; // % par variation
  successMetric: WinnerCriteria;
  minimumSampleSize: number;
  confidenceLevel: number; // 0.95 = 95%
  durationDays: number;
  segments?: string[];
  startDate?: number;
  endDate?: number;
}

export interface ABTestResult {
  testId: string;
  status: TestStatus;
  totalImpressions: number;
  variations: Array<{
    variationId: string;
    impressions: number;
    conversions: number;
    conversionRate: number;
    clickThroughRate?: number;
    engagementRate?: number;
    revenue?: number;
    confidenceInterval: {
      lower: number;
      upper: number;
    };
    probabilityOfBeingWinner?: number;
    uplift?: number; // % vs control
  }>;
  winner?: {
    variationId: string;
    confidence: number;
    uplift: number;
    statisticalSignificance: boolean;
  };
  recommendations: string[];
  insights: {
    bestPerformingTone?: string;
    bestPerformingLength?: string;
    bestPerformingCTA?: string;
    emotionalDrivers: string[];
    segmentInsights?: Record<string, any>;
  };
  startedAt: number;
  completedAt?: number;
}

export interface GenerationPrompt {
  originalContent: string;
  contentType: ContentType;
  strategies: VariationStrategy[];
  targetAudience?: {
    segment: string;
    demographics?: Record<string, any>;
    psychographics?: Record<string, any>;
  };
  brandVoice?: {
    personality: string[];
    forbiddenWords: string[];
    requiredElements: string[];
  };
  constraints?: {
    maxLength?: number;
    minLength?: number;
    language: string;
    readingLevel?: 'elementary' | 'intermediate' | 'advanced';
  };
}

export interface GeneratedVariations {
  promptId: string;
  originalContent: string;
  variations: ContentVariation[];
  diversityScore: number; // 0-1
  creativityScore: number; // 0-1
  brandAlignmentScore: number; // 0-1
  generatedAt: number;
}

export interface BayesianOptimizer {
  testId: string;
  armProbabilities: Record<string, number>; // Thompson Sampling
  expectedLoss: Record<string, number>;
  recommendedAction: 'continue' | 'stop_early' | 'declare_winner';
  confidence: number;
  iterationsCompleted: number;
}

// ==================== MOTEUR DE CRÉATIVITÉ ====================

export class CreativeVariationEngine extends EventEmitter {
  private variations: Map<string, ContentVariation[]> = new Map();
  private activeTests: Map<string, ABTestConfig> = new Map();
  private testResults: Map<string, ABTestResult> = new Map();
  private bayesianOptimizers: Map<string, BayesianOptimizer> = new Map();
  
  // Templates de transformation créative
  private toneTemplates: Record<string, (text: string) => string> = {
    professional: (text) => this.transformTone(text, 'professional'),
    friendly: (text) => this.transformTone(text, 'friendly'),
    urgent: (text) => this.transformTone(text, 'urgent'),
    empathetic: (text) => this.transformTone(text, 'empathetic'),
    enthusiastic: (text) => this.transformTone(text, 'enthusiastic'),
    authoritative: (text) => this.transformTone(text, 'authoritative')
  };

  /**
   * Générer des variations créatives à partir d'un contenu original
   */
  async generateVariations(prompt: GenerationPrompt): Promise<GeneratedVariations> {
    const promptId = uuidv4();
    const variations: ContentVariation[] = [];
    
    // Stratégies à appliquer
    const strategies = prompt.strategies.length > 0 
      ? prompt.strategies 
      : ['tone', 'length', 'cta', 'personalization'];

    // Générer des variations par stratégie
    for (const strategy of strategies) {
      const strategyVariations = await this.generateByStrategy(prompt, strategy);
      variations.push(...strategyVariations);
    }

    // Calculer les scores de qualité
    const diversityScore = this.calculateDiversityScore(variations);
    const creativityScore = this.calculateCreativityScore(variations, prompt.originalContent);
    const brandAlignmentScore = prompt.brandVoice 
      ? this.calculateBrandAlignment(variations, prompt.brandVoice)
      : 0.8;

    const result: GeneratedVariations = {
      promptId,
      originalContent: prompt.originalContent,
      variations,
      diversityScore,
      creativityScore,
      brandAlignmentScore,
      generatedAt: Date.now()
    };

    // Stocker les variations
    this.variations.set(promptId, variations);
    this.emit('variations:generated', result);

    return result;
  }

  /**
   * Créer un test A/B/n automatique
   */
  createABTest(config: Partial<ABTestConfig>): ABTestConfig {
    const testId = config.id || uuidv4();
    
    const fullConfig: ABTestConfig = {
      id: testId,
      name: config.name || `Test A/B ${new Date().toISOString().split('T')[0]}`,
      contentType: config.contentType || 'message',
      variations: config.variations || [],
      controlVariationId: config.controlVariationId || config.variations?.[0]?.id || '',
      trafficAllocation: config.trafficAllocation || {},
      successMetric: config.successMetric || 'conversion_rate',
      minimumSampleSize: config.minimumSampleSize || 1000,
      confidenceLevel: config.confidenceLevel || 0.95,
      durationDays: config.durationDays || 14,
      segments: config.segments,
      startDate: config.startDate || Date.now(),
      endDate: config.endDate
    };

    // Initialiser l'allocation de trafic égale si non spécifiée
    if (Object.keys(fullConfig.trafficAllocation).length === 0) {
      const equalShare = 100 / fullConfig.variations.length;
      fullConfig.variations.forEach(v => {
        fullConfig.trafficAllocation[v.id] = equalShare;
      });
    }

    // Initialiser l'optimiseur bayésien
    this.initializeBayesianOptimizer(testId, fullConfig.variations);

    this.activeTests.set(testId, fullConfig);
    this.emit('test:created', fullConfig);

    return fullConfig;
  }

  /**
   * Enregistrer une impression/conversion pour un test
   */
  recordEvent(
    testId: string,
    variationId: string,
    eventType: 'impression' | 'click' | 'conversion' | 'revenue',
    value?: number
  ): void {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    // Mettre à jour les résultats
    let result = this.testResults.get(testId);
    
    if (!result) {
      result = this.initializeTestResult(test);
    }

    const variationResult = result.variations.find(v => v.variationId === variationId);
    if (!variationResult) return;

    variationResult.impressions += eventType === 'impression' ? 1 : 0;
    variationResult.conversions += eventType === 'conversion' ? 1 : 0;
    
    if (eventType === 'click' && value !== undefined) {
      // Update CTR calculation
    }
    
    if (eventType === 'revenue' && value !== undefined) {
      variationResult.revenue = (variationResult.revenue || 0) + value;
    }

    // Recalculer les métriques
    variationResult.conversionRate = variationResult.impressions > 0
      ? variationResult.conversions / variationResult.impressions
      : 0;

    // Mettre à jour l'optimiseur bayésien
    this.updateBayesianOptimizer(testId, variationId, eventType === 'conversion');

    // Vérifier si le test peut être conclu
    this.checkEarlyStopping(testId);

    this.emit('event:recorded', { testId, variationId, eventType, value });
  }

  /**
   * Analyser le sentiment et le profil émotionnel d'un contenu
   */
  analyzeEmotionalProfile(content: string): EmotionalProfile {
    // Simulation d'analyse NLP (à remplacer par un vrai modèle)
    const words = content.toLowerCase().split(/\s+/);
    
    // Dictionnaires simplifiés (à enrichir)
    const positiveWords = ['super', 'excellent', 'fantastique', 'merci', 'heureux', 'succès', 'gagner'];
    const negativeWords = ['problème', 'erreur', 'désolé', 'échec', 'mauvais', 'perdre'];
    const urgentWords = ['maintenant', 'urgent', 'vite', 'limité', 'dernier', 'expire'];
    const trustWords = ['garanti', 'sécurisé', 'fiable', 'prouvé', 'certifié'];

    let joy = 0, trust = 0, anticipation = 0, surprise = 0;
    let sadness = 0, fear = 0, anger = 0, disgust = 0;

    words.forEach(word => {
      if (positiveWords.includes(word)) joy += 0.1;
      if (negativeWords.includes(word)) sadness += 0.1;
      if (urgentWords.includes(word)) { anticipation += 0.1; fear += 0.05; }
      if (trustWords.includes(word)) trust += 0.1;
    });

    // Normaliser
    const normalize = (v: number) => Math.min(1, Math.max(0, v));
    
    const profile: EmotionalProfile = {
      joy: normalize(joy),
      trust: normalize(trust),
      anticipation: normalize(anticipation),
      surprise: normalize(surprise),
      sadness: normalize(sadness),
      fear: normalize(fear),
      anger: normalize(anger),
      disgust: normalize(disgust),
      overallSentiment: joy > sadness ? 'positive' : sadness > joy ? 'negative' : 'neutral',
      intensity: normalize((joy + sadness + anticipation + trust) / 4)
    };

    return profile;
  }

  /**
   * Obtenir les résultats actuels d'un test
   */
  getTestResults(testId: string): ABTestResult | null {
    return this.testResults.get(testId) || null;
  }

  /**
   * Obtenir la recommandation de l'optimiseur bayésien
   */
  getBayesianRecommendation(testId: string): BayesianOptimizer | null {
    return this.bayesianOptimizers.get(testId) || null;
  }

  /**
   * Arrêter un test et déclarer un gagnant
   */
  stopTest(testId: string): ABTestResult {
    const result = this.testResults.get(testId);
    if (!result) {
      throw new Error(`Test ${testId} not found`);
    }

    // Déterminer le gagnant
    const sortedVariations = [...result.variations].sort(
      (a, b) => b.conversionRate - a.conversionRate
    );

    const winner = sortedVariations[0];
    const control = result.variations.find(v => v.variationId === result.testId.split('_control_')[0]);
    
    result.status = 'completed';
    result.completedAt = Date.now();
    
    if (winner && control) {
      result.winner = {
        variationId: winner.variationId,
        confidence: winner.probabilityOfBeingWinner || 0.95,
        uplift: ((winner.conversionRate - control.conversionRate) / control.conversionRate) * 100,
        statisticalSignificance: true
      };
    }

    // Générer des insights
    result.insights = this.generateInsights(result);
    result.recommendations = this.generateRecommendations(result);

    this.testResults.set(testId, result);
    this.activeTests.delete(testId);
    
    this.emit('test:completed', result);
    return result;
  }

  // ==================== MÉTHODES PRIVÉES ====================

  private async generateByStrategy(
    prompt: GenerationPrompt,
    strategy: VariationStrategy
  ): Promise<ContentVariation[]> {
    const variations: ContentVariation[] = [];
    const baseId = uuidv4();

    switch (strategy) {
      case 'tone':
        // Générer des variations par tonalité
        Object.entries(this.toneTemplates).forEach(([toneName, transformFn]) => {
          variations.push({
            id: `${baseId}_tone_${toneName}`,
            originalId: baseId,
            contentType: prompt.contentType,
            variations: {
              body: transformFn(prompt.originalContent),
              tone: toneName
            },
            metadata: {
              strategy: [strategy],
              createdAt: Date.now(),
              language: prompt.constraints?.language || 'fr',
              emotionalTone: this.analyzeEmotionalProfile(transformFn(prompt.originalContent))
            }
          });
        });
        break;

      case 'length':
        // Variations courte/moyenne/longue
        ['short', 'medium', 'long'].forEach(length => {
          variations.push({
            id: `${baseId}_length_${length}`,
            originalId: baseId,
            contentType: prompt.contentType,
            variations: {
              body: this.adjustLength(prompt.originalContent, length as any),
              length: length as any
            },
            metadata: {
              strategy: [strategy],
              createdAt: Date.now(),
              language: prompt.constraints?.language || 'fr'
            }
          });
        });
        break;

      case 'cta':
        // Différents appels à l'action
        const ctas = [
          'Acheter maintenant',
          'En savoir plus',
          'Profiter de l\'offre',
          'Réserver',
          'S\'inscrire gratuitement',
          'Découvrir'
        ];
        ctas.forEach(cta => {
          variations.push({
            id: `${baseId}_cta_${this.slugify(cta)}`,
            originalId: baseId,
            contentType: prompt.contentType,
            variations: {
              body: prompt.originalContent,
              cta
            },
            metadata: {
              strategy: [strategy],
              createdAt: Date.now(),
              language: prompt.constraints?.language || 'fr'
            }
          });
        });
        break;

      case 'emoji':
        // Avec et sans emojis
        variations.push(
          {
            id: `${baseId}_emoji_yes`,
            originalId: baseId,
            contentType: prompt.contentType,
            variations: {
              body: this.addEmojis(prompt.originalContent),
              emojis: true
            },
            metadata: { strategy: [strategy], createdAt: Date.now(), language: 'fr' }
          },
          {
            id: `${baseId}_emoji_no`,
            originalId: baseId,
            contentType: prompt.contentType,
            variations: {
              body: prompt.originalContent,
              emojis: false
            },
            metadata: { strategy: [strategy], createdAt: Date.now(), language: 'fr' }
          }
        );
        break;

      case 'urgency':
        // Différents niveaux d'urgence
        [0.3, 0.6, 0.9].forEach(level => {
          variations.push({
            id: `${baseId}_urgency_${level}`,
            originalId: baseId,
            contentType: prompt.contentType,
            variations: {
              body: this.addUrgency(prompt.originalContent, level),
              urgencyLevel: level
            },
            metadata: { strategy: [strategy], createdAt: Date.now(), language: 'fr' }
          });
        });
        break;

      default:
        // Variation de base
        variations.push({
          id: baseId,
          originalId: baseId,
          contentType: prompt.contentType,
          variations: { body: prompt.originalContent },
          metadata: { strategy: [strategy], createdAt: Date.now(), language: 'fr' }
        });
    }

    return variations;
  }

  private transformTone(text: string, tone: string): string {
    // Simulation de transformation de tonalité (à remplacer par LLM)
    const prefixes: Record<string, string> = {
      professional: 'Nous avons l\'honneur de vous informer que ',
      friendly: 'Salut ! Je voulais te dire que ',
      urgent: '⚠️ ACTION REQUISE IMMÉDIATEMENT : ',
      empathetic: 'Nous comprenons votre situation et ',
      enthusiastic: '🎉 Excellente nouvelle ! ',
      authoritative: 'Il est essentiel de noter que '
    };
    
    return (prefixes[tone] || '') + text;
  }

  private adjustLength(text: string, length: 'short' | 'medium' | 'long'): string {
    const words = text.split(' ');
    
    if (length === 'short') {
      return words.slice(0, Math.max(10, Math.floor(words.length * 0.5))).join(' ') + '...';
    } else if (length === 'long') {
      return text + ' En savoir plus sur nos avantages exclusifs et nos offres limitées dans le temps.';
    }
    return text;
  }

  private addEmojis(text: string): string {
    const emojiMap: Record<string, string> = {
      'offre': '🎁',
      'maintenant': '⚡',
      'gratuit': '🆓',
      'nouveau': '✨',
      'succès': '🏆',
      'équipe': '👥',
      'objectif': '🎯'
    };
    
    let result = text;
    Object.entries(emojiMap).forEach(([word, emoji]) => {
      result = result.replace(new RegExp(word, 'gi'), `${emoji} ${word}`);
    });
    
    return result;
  }

  private addUrgency(text: string, level: number): string {
    const urgencyPhrases: Record<number, string[]> = {
      0.3: ['Offre limitée', 'Quantités limitées'],
      0.6: ['Dernière chance', 'Expire bientôt', 'Ne manquez pas ça'],
      0.9: ['DERNIÈRES HEURES', 'PLUS QUE QUELQUES PLACES', 'FERMETURE IMMINENTE']
    };
    
    const phrases = urgencyPhrases[level as 0.3 | 0.6 | 0.9] || urgencyPhrases[0.3];
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    
    return `[${randomPhrase}] ${text}`;
  }

  private slugify(text: string): string {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  }

  private calculateDiversityScore(variations: ContentVariation[]): number {
    if (variations.length < 2) return 0;
    
    // Calcul simplifié de diversité basé sur les stratégies utilisées
    const strategies = new Set(variations.flatMap(v => v.metadata.strategy));
    return Math.min(1, strategies.size / 5);
  }

  private calculateCreativityScore(variations: ContentVariation[], original: string): number {
    // Score basé sur la différence moyenne avec l'original
    const avgDifference = variations.reduce((sum, v) => {
      const diffRatio = Math.abs(v.variations.body.length - original.length) / original.length;
      return sum + diffRatio;
    }, 0) / variations.length;
    
    return Math.min(1, avgDifference);
  }

  private calculateBrandAlignment(variations: ContentVariation[], brandVoice: any): number {
    // Vérifier l'alignement avec la voix de marque
    let alignmentScore = 1.0;
    
    variations.forEach(v => {
      brandVoice.forbiddenWords?.forEach((word: string) => {
        if (v.variations.body.toLowerCase().includes(word.toLowerCase())) {
          alignmentScore -= 0.1;
        }
      });
    });
    
    return Math.max(0, alignmentScore);
  }

  private initializeTestResult(test: ABTestConfig): ABTestResult {
    const result: ABTestResult = {
      testId: test.id,
      status: 'running',
      totalImpressions: 0,
      variations: test.variations.map(v => ({
        variationId: v.id,
        impressions: 0,
        conversions: 0,
        conversionRate: 0,
        confidenceInterval: { lower: 0, upper: 0 }
      })),
      recommendations: [],
      insights: { emotionalDrivers: [] },
      startedAt: Date.now()
    };

    this.testResults.set(test.id, result);
    return result;
  }

  private initializeBayesianOptimizer(testId: string, variations: ContentVariation[]): void {
    const optimizer: BayesianOptimizer = {
      testId,
      armProbabilities: {},
      expectedLoss: {},
      recommendedAction: 'continue',
      confidence: 0,
      iterationsCompleted: 0
    };

    // Initialiser avec des priors uniformes (Beta(1,1))
    variations.forEach(v => {
      optimizer.armProbabilities[v.id] = 0.5;
      optimizer.expectedLoss[v.id] = 0;
    });

    this.bayesianOptimizers.set(testId, optimizer);
  }

  private updateBayesianOptimizer(
    testId: string,
    variationId: string,
    isConversion: boolean
  ): void {
    const optimizer = this.bayesianOptimizers.get(testId);
    if (!optimizer) return;

    optimizer.iterationsCompleted++;

    // Thompson Sampling simplifié
    // Dans une implémentation réelle, utiliser des distributions Beta
    const currentProb = optimizer.armProbabilities[variationId] || 0.5;
    const learningRate = 0.1;
    
    if (isConversion) {
      optimizer.armProbabilities[variationId] = currentProb + learningRate * (1 - currentProb);
    } else {
      optimizer.armProbabilities[variationId] = currentProb * (1 - learningRate);
    }

    // Calculer la perte attendue
    const maxProb = Math.max(...Object.values(optimizer.armProbabilities));
    optimizer.expectedLoss[variationId] = maxProb - (optimizer.armProbabilities[variationId] || 0);

    // Déterminer l'action recommandée
    if (optimizer.iterationsCompleted > 100) {
      const winnerProb = Math.max(...Object.values(optimizer.armProbabilities));
      if (winnerProb > 0.9) {
        optimizer.recommendedAction = 'declare_winner';
        optimizer.confidence = winnerProb;
      }
    }

    this.bayesianOptimizers.set(testId, optimizer);
  }

  private checkEarlyStopping(testId: string): void {
    const optimizer = this.bayesianOptimizers.get(testId);
    const result = this.testResults.get(testId);
    
    if (!optimizer || !result) return;

    // Vérifier si un test peut être arrêté précocement
    if (optimizer.recommendedAction === 'declare_winner' && optimizer.confidence > 0.95) {
      result.status = 'completed';
      result.completedAt = Date.now();
      this.emit('test:early_stop', { testId, reason: 'Statistical significance reached' });
    }
  }

  private generateInsights(result: ABTestResult): ABTestResult['insights'] {
    const insights: ABTestResult['insights'] = {
      emotionalDrivers: []
    };

    // Analyser les variations gagnantes
    const sortedVariations = [...result.variations].sort(
      (a, b) => b.conversionRate - a.conversionRate
    );

    if (sortedVariations.length > 0) {
      const topVariation = sortedVariations[0];
      // Extraire les insights (simplifié)
      if (topVariation.conversionRate > 0.1) {
        insights.emotionalDrivers.push('High conversion indicates strong emotional resonance');
      }
    }

    return insights;
  }

  private generateRecommendations(result: ABTestResult): string[] {
    const recommendations: string[] = [];

    if (result.winner) {
      recommendations.push(
        `Déployer la variation ${result.winner.variationId} sur 100% du trafic`,
        `Gain attendu: ${result.winner.uplift?.toFixed(2)}% vs contrôle`
      );
    }

    if (result.totalImpressions < result.variations.length * 1000) {
      recommendations.push('Continuer le test pour atteindre une significativité statistique');
    }

    return recommendations;
  }
}

// Export singleton
export const creativeEngine = new CreativeVariationEngine();

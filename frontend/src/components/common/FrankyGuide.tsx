import React from 'react';
import { useAppStore } from '../../store/appStore';
import { EngineeringStatusBadge, FrankyMascot, type FrankyExpression } from '../ui';

export const FrankyGuide: React.FC = () => {
  const { superMode, frankyMessage, workflowStage, simulateState } = useAppStore();

  if (!superMode) return null;

  const getContextMessage = () => {
    if (frankyMessage) return frankyMessage;
    switch (workflowStage) {
      case 'observe':
        return 'Reading coupled antenna currents across all 64 elements...';
      case 'diagnose':
        return 'Diagnosing RF impairment: phase skews and amplifier gain variations detected!';
      case 'calibrate':
        return 'Computing compensation weights: applying the neural physics core!';
      case 'restore':
        return 'Restoring array excitation: realigning phases across the aperture!';
      case 'verify':
      case 'completed':
        return 'SUPER! Calibration verified! Check the restored beam pattern!';
      default:
        return simulateState === 'idle'
          ? 'Welcome to the RF Workshop! Pick your parameters and click Run Calibration!'
          : 'RF laboratory ready for next experiment.';
    }
  };

  let expression: FrankyExpression = 'ready';
  if (simulateState === 'error') expression = 'error';
  else if (simulateState === 'computing') {
    expression = workflowStage === 'diagnose' ? 'analyzing' : 'computing';
  } else if (workflowStage === 'completed' || workflowStage === 'verify' || simulateState === 'success') {
    expression = 'complete';
  }

  return (
    <div className="franky-guide-banner" role="complementary" aria-label="Franky Virtual RF Engineer Guide">
      <div className="franky-avatar-container">
        <FrankyMascot expression={expression} size="md" placement="assistant" />
      </div>

      <div className="franky-speech-bubble">
        <div className="franky-speech-header">
          <span className="franky-name">Franky — Virtual RF Workshop Engineer</span>
          <EngineeringStatusBadge tone="info" label="SUPER MODE ACTIVE" />
        </div>
        <p className="franky-speech-text">{getContextMessage()}</p>
      </div>
    </div>
  );
};

import { View } from '@tarojs/components';
import './Dice.css';

interface DiceProps {
  value: number;
  isRolling: boolean;
}

export function Dice({ value, isRolling }: DiceProps) {
  // Ensure value is between 1 and 6, default to 1 if not
  const displayValue = Math.max(1, Math.min(6, value || 1));
  const dots = Array.from({ length: displayValue });

  return (
    <View className={`dice-container dice-${displayValue} ${isRolling ? 'rolling' : ''}`}>
      {dots.map((_, i) => (
        <View key={i} className="dot"></View>
      ))}
    </View>
  );
}

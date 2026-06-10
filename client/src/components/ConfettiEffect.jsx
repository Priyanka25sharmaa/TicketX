import { useEffect } from 'react';
import confetti from 'canvas-confetti';

const ConfettiEffect = ({ trigger }) => {
  useEffect(() => {
    if (trigger) {
      const colors = ['#8B5CF6', '#A855F7', '#ffffff'];
      confetti({
        particleCount: 200,
        spread: 120,
        origin: { y: 0.6 },
        colors: colors,
        disableForReducedMotion: true
      });
    }
  }, [trigger]);

  return null;
};

export default ConfettiEffect;

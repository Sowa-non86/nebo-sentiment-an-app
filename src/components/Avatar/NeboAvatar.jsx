import React, { useEffect, useState } from 'react';
import FaceCanvas from './AiCompanionFace/FaceCanvas';

const NeboAvatar = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const onStart = () => setIsSpeaking(true);
    const onEnd = () => setIsSpeaking(false);

    window.addEventListener('nebo:voice-start', onStart);
    window.addEventListener('nebo:voice-end', onEnd);

    return () => {
      window.removeEventListener('nebo:voice-start', onStart);
      window.removeEventListener('nebo:voice-end', onEnd);
    };
  }, []);

  return (
    <div className="w-full h-full">
      <FaceCanvas isSpeaking={isSpeaking} />
    </div>
  );
};

export default NeboAvatar;
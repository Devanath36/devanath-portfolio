import {VolumeX} from 'lucide-react';
import {useEffect, useState} from 'react';
import {portfolioAudio} from '../lib/audioEngine';

export function SoundToggle() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-sound-toggle="true"]')) return;

      const interactive = target.closest('a, button, [role="tab"], [role="button"]');
      if (!interactive) return;

      const isAccent = Boolean(
        target.closest('header nav a, [role="tab"], a[href="#contact"], button[type="submit"]')
      );
      portfolioAudio.playUiClick(isAccent ? 'accent' : 'soft');
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
    };
  }, [enabled]);

  useEffect(() => {
    return () => {
      if (portfolioAudio.isEnabled()) {
        portfolioAudio.setEnabled(false);
      }
    };
  }, []);

  const handleToggle = () => {
    const next = portfolioAudio.setEnabled(!enabled);
    setEnabled(next);
  };

  return (
    <button
      type="button"
      data-sound-toggle="true"
      onClick={handleToggle}
      aria-pressed={enabled}
      aria-label={
        enabled
          ? 'Mute ambient audio and click sounds'
          : 'Enable ambient audio and click sounds'
      }
      title={enabled ? 'Sound On — Click to mute' : 'Sound Off — Enable ambient & click audio'}
      className={`group relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 shrink-0 ${
        enabled
          ? 'border-[#E7B8A8]/55 bg-[#390D20]/80 text-[#F8EEE7] shadow-[0_0_20px_-4px_rgba(231,184,168,0.48)] hover:border-[#F8EEE7]/70'
          : 'border-[#B76E79]/30 bg-[#220813]/65 text-[#D4C3C9] hover:border-[#D9A0A7]/50 hover:bg-[#390D20]/65 hover:text-[#F8EEE7]'
      }`}
    >
      {enabled ? (
        <span className="flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
          <span className="sound-bar h-full w-[2px] rounded-full bg-gradient-to-t from-[#B76E79] to-[#F8EEE7]" />
          <span className="sound-bar sound-bar-mid h-full w-[2px] rounded-full bg-gradient-to-t from-[#D9A0A7] to-[#FFF6F0]" />
          <span className="sound-bar sound-bar-end h-full w-[2px] rounded-full bg-gradient-to-t from-[#B76E79] to-[#F8EEE7]" />
        </span>
      ) : (
        <VolumeX className="h-[15px] w-[15px] transition-transform duration-200 group-hover:scale-105" aria-hidden="true" />
      )}
    </button>
  );
}

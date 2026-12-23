import { useEffect, useRef, useState } from "react";

/** Toca os quadros uma vez, quando o palco aparece na tela, até alguém usar os controles. */
export function usePlayback(count: number, duration: number) {
  const last = count - 1;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!touched.current) setPlaying(true);
      },
      { threshold: 0.7 },
    );
    observer.observe(stageRef.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === last) setPlaying(false);
    }, duration);
    return () => clearTimeout(timer);
  }, [playing, index, last, duration]);

  const goTo = (step: number, play: boolean) => {
    touched.current = true;
    setIndex(step);
    setPlaying(play);
  };

  return { index, last, playing, stageRef, goTo };
}

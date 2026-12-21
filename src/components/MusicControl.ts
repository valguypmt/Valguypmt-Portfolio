import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { usePortfolio } from '../PortfolioContext';

const FADE_DURATION = 700;
const DEFAULT_MUSIC_VOLUME = 0.3;

type BackgroundMusicControls = {
    audioRef: RefObject<HTMLAudioElement | null>;
    volume: number;
    playing: boolean;
    unavailable: boolean;
    label: string;
    toggle: () => void;
    changeVolume: (value: string) => void;
};

export default function useBackgroundMusic(): BackgroundMusicControls {
    const { t } = usePortfolio();
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const enabledRef = useRef<boolean>(false);
    const requestIdRef = useRef<number>(0);
    const frameRef = useRef<number>(0);
    const targetVolumeRef = useRef<number>(DEFAULT_MUSIC_VOLUME);
    const [volume, setVolume] = useState(DEFAULT_MUSIC_VOLUME * 100);
    const [playing, setPlaying] = useState(false);
    const [unavailable, setUnavailable] = useState(false);

    const fadeTo = useCallback((targetVolume: number, onComplete?: () => void) => {
        const audio = audioRef.current;
        if (!audio) return;
        if (frameRef.current) cancelAnimationFrame(frameRef.current);

        const startingVolume = audio.volume;
        const startedAt = performance.now();
        const updateVolume = (timestamp: number) => {
            const progress = Math.min((timestamp - startedAt) / FADE_DURATION, 1);
            const easedProgress = progress * progress * (3 - 2 * progress);
            audio.volume = startingVolume + (targetVolume - startingVolume) * easedProgress;

            if (progress < 1) {
                frameRef.current = requestAnimationFrame(updateVolume);
                return;
            }

            frameRef.current = 0;
            audio.volume = targetVolume;
            onComplete?.();
        };
        frameRef.current = requestAnimationFrame(updateVolume);
    }, []);

    const reportFailure = useCallback((error: unknown) => {
        if (!enabledRef.current) return;
        enabledRef.current = false;
        requestIdRef.current += 1;
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
        const audio = audioRef.current;
        audio?.pause();
        if (audio) {
            audio.muted = true;
            audio.volume = 0;
        }
        setPlaying(false);
        setUnavailable(true);
        console.error('Could not play background music:', error);
    }, []);

    const start = useCallback(() => {
        const audio = audioRef.current;
        if (!audio?.canPlayType('audio/mpeg')) {
            setUnavailable(true);
            console.error('Background music format is not supported: audio/mpeg');
            return;
        }

        const requestId = ++requestIdRef.current;
        enabledRef.current = true;
        setUnavailable(false);
        setPlaying(true);
        audio.muted = false;

        if (!audio.paused) {
            fadeTo(targetVolumeRef.current);
            return;
        }

        audio.volume = 0;
        audio.play().then(() => {
            if (requestId === requestIdRef.current && enabledRef.current) {
                fadeTo(targetVolumeRef.current);
            }
        }).catch(error => {
            if (requestId === requestIdRef.current) reportFailure(error);
        });
    }, [fadeTo, reportFailure]);

    const stop = useCallback(() => {
        const requestId = ++requestIdRef.current;
        enabledRef.current = false;
        setPlaying(false);
        fadeTo(0, () => {
            const audio = audioRef.current;
            if (requestId === requestIdRef.current && !enabledRef.current && audio) {
                audio.pause();
                audio.muted = true;
            }
        });
    }, [fadeTo]);

    const toggle = useCallback(() => {
        if (enabledRef.current) stop();
        else start();
    }, [start, stop]);

    const changeVolume = useCallback((value: string) => {
        const nextVolume = Number(value);
        targetVolumeRef.current = nextVolume / 100;
        setVolume(nextVolume);

        const audio = audioRef.current;
        if (enabledRef.current && audio && !audio.paused) {
            if (frameRef.current) cancelAnimationFrame(frameRef.current);
            frameRef.current = 0;
            audio.volume = targetVolumeRef.current;
        }
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        const handleError = () => reportFailure(audio?.error || new Error('The audio file could not be loaded.'));
        audio?.addEventListener('error', handleError);
        return () => {
            audio?.removeEventListener('error', handleError);
            requestIdRef.current += 1;
            if (frameRef.current) cancelAnimationFrame(frameRef.current);
            audio?.pause();
        };
    }, [reportFailure]);

    return {
        audioRef,
        volume,
        playing,
        unavailable,
        label: t(unavailable ? 'header.music.unavailable' : playing ? 'header.music.mute' : 'header.music.play'),
        toggle,
        changeVolume
    };
}

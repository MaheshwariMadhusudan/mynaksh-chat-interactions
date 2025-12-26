import {useCallback, useMemo, useState} from 'react';

export type SessionRating = 1 | 2 | 3 | 4 | 5;

type UseEndSessionOptions = {
  onConfirm?: (rating: SessionRating, finalize: () => void) => void;
};

export const useEndSession = (options: UseEndSessionOptions = {}) => {
  const [isRatingVisible, setIsRatingVisible] = useState(false);
  const [rating, setRatingState] = useState<SessionRating | null>(null);

  const openRating = useCallback(() => {
    setIsRatingVisible(true);
  }, []);

  const closeRating = useCallback(() => {
    setIsRatingVisible(false);
  }, []);

  const setRating = useCallback((value: SessionRating) => {
    setRatingState(value);
  }, []);

  const submitRating = useCallback(() => {
    if (!rating) {
      return;
    }
    const finalize = () => {
      setRatingState(null);
      setIsRatingVisible(false);
    };
    if (options.onConfirm) {
      options.onConfirm(rating, finalize);
    } else {
      finalize();
    }
  }, [options, rating]);

  const api = useMemo(
    () => ({
      isRatingVisible,
      rating,
      openRating,
      closeRating,
      setRating,
      submitRating,
    }),
    [isRatingVisible, rating, openRating, closeRating, setRating, submitRating],
  );

  return api;
};

import { useEffect, useState } from 'react';

const cache = new Map<number, Set<string>>();

export function useWordDict(chosungLength: number) {
	const [wordSet, setWordSet] = useState<Set<string> | null>(
		cache.get(chosungLength) ?? null
	);
	const [loading, setLoading] = useState(!cache.has(chosungLength));

	useEffect(() => {
		if (cache.has(chosungLength)) {
			setWordSet(cache.get(chosungLength)!);
			setLoading(false);
			return;
		}
		setLoading(true);
		fetch(`/korean_words_l${chosungLength}.json`)
			.then(r => r.json())
			.then((data: Record<string, string[]>) => {
				const set = new Set(Object.values(data).flat());
				cache.set(chosungLength, set);
				setWordSet(set);
				setLoading(false);
			});
	}, [chosungLength]);

	return { wordSet, loading };
}

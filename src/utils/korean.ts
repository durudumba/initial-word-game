export const CHOSUNG_LIST = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

export const SSANG_MAP: Record<string, string> = {
	'ㄱ': 'ㄲ',
	'ㄷ': 'ㄸ',
	'ㅂ': 'ㅃ',
	'ㅅ': 'ㅆ',
	'ㅈ': 'ㅉ',
};

const SSANG_SET = new Set(Object.values(SSANG_MAP));
export const DISPLAY_CHOSUNG_LIST = CHOSUNG_LIST.filter(c => !SSANG_SET.has(c));

export type ValidationReason = 'duplicate' | 'wrong_chosung' | 'invalid_word';

export interface ValidationResult {
	valid: boolean;
	word: string;
	reason?: ValidationReason;
}

export function getChosung(char: string): string | null {
	const code = char.charCodeAt(0) - 0xAC00;
	if (code < 0 || code > 11171) {
		return null;
	}
	return CHOSUNG_LIST[Math.floor(code / 28 / 21)];
}

export function validateWord(
	word: string,
	usedWords: string[],
	targetChosung: string,
	wordSet: Set<string> | null,
): ValidationResult {
	if (!word) {
		return { valid: false, word, reason: 'invalid_word' };
	}
	if (usedWords.includes(word)) {
		return { valid: false, word, reason: 'duplicate' };
	}
	if (word.length !== targetChosung.length) {
		return { valid: false, word, reason: 'wrong_chosung' };
	}
	for (let i = 0; i < targetChosung.length; i++) {
		if (getChosung(word[i]) !== targetChosung[i]) {
			return { valid: false, word, reason: 'wrong_chosung' };
		}
	}
	if (wordSet !== null && !wordSet.has(word)) {
		return { valid: false, word, reason: 'invalid_word' };
	}
	return { valid: true, word };
}

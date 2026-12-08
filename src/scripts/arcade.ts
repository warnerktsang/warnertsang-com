// The arcade stays fully usable as ordinary links without JavaScript.
const grid = document.querySelector<HTMLElement>('.game-grid');
const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-game]'));
const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter]'));
const filterStatus = document.querySelector<HTMLElement>('#filter-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelector<HTMLElement>('.filter-bar')?.removeAttribute('hidden');
filters.forEach((filter) => {
	filter.addEventListener('click', () => {
		const selected = filter.dataset.filter;
		filters.forEach((button) => button.setAttribute('aria-pressed', String(button === filter)));
		cards.forEach((card) => {
			card.hidden = selected !== 'all' && card.dataset.category !== selected && card.dataset.status !== selected;
		});
		const count = cards.filter((card) => !card.hidden).length;
		if (filterStatus) filterStatus.textContent = `${count} ${count === 1 ? 'game' : 'games'} shown: ${filter.textContent}.`;
	});
});

function focusCard(card: HTMLElement | undefined) {
	if (!card) return;
	card.focus({ preventScroll: true });
	card.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}

function moveSelection(direction: string) {
	const visible = cards.filter((card) => !card.hidden);
	const current = visible.find((card) => card === document.activeElement);
	if (!current) return focusCard(visible[0]);
	const origin = current.getBoundingClientRect();
	const originX = origin.x + origin.width / 2;
	const originY = origin.y + origin.height / 2;
	const horizontal = direction === 'ArrowLeft' || direction === 'ArrowRight';
	const sign = direction === 'ArrowLeft' || direction === 'ArrowUp' ? -1 : 1;
	// Pick the nearest card in the requested direction, using rendered positions
	// rather than a fixed column count so filters and responsive grids both work.
	const candidates = visible.filter((card) => card !== current).map((card) => {
		const rect = card.getBoundingClientRect();
		const dx = rect.x + rect.width / 2 - originX;
		const dy = rect.y + rect.height / 2 - originY;
		return { card, forward: (horizontal ? dx : dy) * sign, cross: Math.abs(horizontal ? dy : dx) };
	}).filter(({ forward }) => forward > 5)
		.sort((a, b) => (a.forward + a.cross * 3) - (b.forward + b.cross * 3));
	focusCard(candidates[0]?.card);
}

document.addEventListener('keydown', (event) => {
	if (event.altKey || event.ctrlKey || event.metaKey) return;
	const active = document.activeElement;
	// A keyboard user can enter the filtered lineup directly, without tabbing
	// through every remaining category button first.
	if (active instanceof HTMLButtonElement && filters.includes(active) && event.key === 'ArrowDown') {
		event.preventDefault();
		focusCard(cards.find((card) => !card.hidden));
		return;
	}
	if (active !== document.body && active?.id !== 'games' && !grid?.contains(active)) return;
	if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
		event.preventDefault();
		moveSelection(event.key);
	} else if (event.key === 'Home' || event.key === 'End') {
		event.preventDefault();
		const visible = cards.filter((card) => !card.hidden);
		focusCard(event.key === 'Home' ? visible[0] : visible.at(-1));
	}
});

const fullscreen = document.querySelector<HTMLButtonElement>('.fullscreen-button');
if (document.fullscreenEnabled && fullscreen) {
	fullscreen.hidden = false;
	fullscreen.addEventListener('click', async () => {
		try {
			if (document.fullscreenElement) await document.exitFullscreen();
			else await document.documentElement.requestFullscreen();
		} catch {
			if (filterStatus) filterStatus.textContent = 'Fullscreen is unavailable in this browser.';
		}
	});
	document.addEventListener('fullscreenchange', () => {
		const label = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen';
		fullscreen.setAttribute('aria-label', label);
		const text = fullscreen.querySelector('span');
		if (text) text.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
	});
}

// Standard-mapping controllers: D-pad / left stick to select, A to open.
// Poll only while a controller is present; edge-trigger A to prevent repeats.
let frame = 0;
let previousConfirm = false;
let previousDirection = '';
let nextMoveAt = 0;
const controllerStatus = document.querySelector<HTMLElement>('.controller-status');

function pollGamepad(now: number) {
	frame = 0;
	const pads = Array.from(navigator.getGamepads?.() ?? []);
	const standardPads = pads.filter((item): item is Gamepad => !!item?.connected && item.mapping === 'standard');
	// Let any friend take the menu, even with an idle controller in slot one.
	const pad = standardPads.find((item) =>
		[0, 12, 13, 14, 15].some((index) => item.buttons[index]?.pressed)
		|| Math.abs(item.axes[0] ?? 0) > .55 || Math.abs(item.axes[1] ?? 0) > .55,
	) ?? standardPads[0];
	if (controllerStatus) controllerStatus.textContent = pad ? 'Gamepad connected · A to play' : 'Gamepad welcome';
	if (!pad) return;
	if (!document.hidden && document.hasFocus()) {
		const pressed = (index: number) => pad.buttons[index]?.pressed ?? false;
		const x = pad.axes[0] ?? 0;
		const y = pad.axes[1] ?? 0;
		const direction = pressed(14) || x < -.55 ? 'ArrowLeft'
			: pressed(15) || x > .55 ? 'ArrowRight'
				: pressed(12) || y < -.55 ? 'ArrowUp'
					: pressed(13) || y > .55 ? 'ArrowDown' : '';
		if (direction && (direction !== previousDirection || now >= nextMoveAt)) {
			moveSelection(direction);
			nextMoveAt = now + (direction === previousDirection ? 180 : 380);
		}
		previousDirection = direction;
		const confirm = pressed(0);
		if (confirm && !previousConfirm) {
			const active = document.activeElement;
			if (active instanceof HTMLElement && (cards.includes(active) || active instanceof HTMLButtonElement)) active.click();
			else focusCard(cards.find((card) => !card.hidden));
		}
		previousConfirm = confirm;
	}
	frame = requestAnimationFrame(pollGamepad);
}

function startGamepad() {
	if (!frame) frame = requestAnimationFrame(pollGamepad);
}
window.addEventListener('gamepadconnected', startGamepad);
window.addEventListener('gamepaddisconnected', () => { previousConfirm = false; previousDirection = ''; });
// Reconnect a controller that's already present after using browser Back.
window.addEventListener('pageshow', startGamepad);
startGamepad();

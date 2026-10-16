import { untrack } from 'svelte';

export interface ToastMessage {
	id: string;
	type: 'success' | 'error' | 'info';
	message: string;
}

class ToastManager {
	toasts = $state<ToastMessage[]>([]);

	add(message: string, type: 'success' | 'error' | 'info' = 'success', duration = 4000) {
		untrack(() => {
			const id = crypto.randomUUID();
			this.toasts = [...this.toasts, { id, type, message }];

			if (duration > 0) {
				setTimeout(() => {
					this.remove(id);
				}, duration);
			}
		});
	}

	success(message: string, duration = 4000) {
		this.add(message, 'success', duration);
	}

	error(message: string, duration = 5000) {
		this.add(message, 'error', duration);
	}

	info(message: string, duration = 4000) {
		this.add(message, 'info', duration);
	}

	remove(id: string) {
		untrack(() => {
			this.toasts = this.toasts.filter((t) => t.id !== id);
		});
	}
}

export const toast = new ToastManager();

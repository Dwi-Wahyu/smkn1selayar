<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types.js';
	import { loginSchema } from '#lib/schemas/auth.js';
	import {
		IconAlertTriangle,
		IconUser,
		IconEye,
		IconEyeOff,
		IconArrowLeft
	} from '@tabler/icons-svelte';
	import type { ValidationError } from 'yup';

	let { form }: { form: ActionData } = $props();

	let username = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let clientErrors = $state<Record<string, string>>({});
	let serverErrors = $state<Record<string, string>>({});
	let isSubmitting = $state(false);

	$effect(() => {
		if (form?.values?.username !== undefined) {
			username = form.values.username;
		}
		if (form?.errors) {
			serverErrors = { ...form.errors };
		}
	});

	let errors = $derived<Record<string, string | undefined>>({
		...serverErrors,
		...clientErrors
	});

	function validateField(field: 'username' | 'password') {
		if (serverErrors[field]) {
			const next = { ...serverErrors };
			delete next[field];
			serverErrors = next;
		}
		try {
			loginSchema.validateSyncAt(field, { username, password });
			if (clientErrors[field]) {
				const next = { ...clientErrors };
				delete next[field];
				clientErrors = next;
			}
		} catch (validationErr) {
			const err = validationErr as ValidationError;
			clientErrors = { ...clientErrors, [field]: err.message };
		}
	}
</script>

<svelte:head>
	<title>Masuk Admin - SMK Negeri 1 Selayar</title>
</svelte:head>

<div class="relative min-h-screen w-full bg-white text-slate-800 overflow-hidden flex flex-col justify-between selection:bg-blue-100 selection:text-blue-900">
	<!-- Top-Right Hero Image with Fade In & Soft Overlay -->
	<div
		class="pointer-events-none absolute top-0 right-0 w-full lg:w-7/12 h-[340px] sm:h-[420px] lg:h-full overflow-hidden z-0 border-0 outline-none"
		aria-hidden="true"
	>
		<!-- Real Image with pure opacity fade-in -->
		<img
			src="/hero-cropped.webp"
			alt="SMK Negeri 1 Selayar"
			class="animate-fade-in-image absolute top-0 right-0 w-full h-full object-cover object-top lg:object-right-top filter brightness-[0.97] contrast-[1.03] border-0 outline-none"
		/>

		<!-- Subtle Overlay Tint -->
		<div class="absolute inset-0 bg-blue-950/10 backdrop-blur-[0.5px]"></div>

		<!-- Left Edge Fade to White Background (Desktop) -->
		<div class="hidden lg:block absolute inset-y-0 -left-2 w-3/5 bg-gradient-to-r from-white via-white/80 to-transparent"></div>

		<!-- Bottom Fade to White Background -->
		<div class="absolute inset-x-0 -bottom-2 h-3/5 bg-gradient-to-t from-white via-white/85 to-transparent"></div>

		<!-- Top Subtle Vignette to White -->
		<div class="absolute inset-x-0 -top-2 h-28 bg-gradient-to-b from-white/60 via-white/20 to-transparent"></div>
	</div>

	<!-- Main Content: Left Column Form Vertically Centered -->
	<main class="relative z-10 w-full flex-1 flex items-center px-6 sm:px-12 md:px-16 lg:px-20 py-12 lg:py-16">
		<div class="w-full max-w-md animate-fade-in-form">
			<!-- Heading with colored dot (matches reference "Create new account.") -->
			<h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
				Masuk ke Akun<span class="text-blue-600">.</span>
			</h1>

			<!-- Subtitle -->
			<p class="mt-2 text-sm text-slate-500 leading-relaxed">
				Sistem Informasi Resmi SMK Negeri 1 Selayar. Silakan masukkan username atau email dan password Anda.
			</p>

			<!-- Server Error Alert -->
			{#if form?.message}
				<div class="mt-6 p-4 rounded-2xl bg-red-50/80 border border-red-200/80 flex items-start gap-3 shadow-xs">
					<IconAlertTriangle class="text-red-500 shrink-0 mt-0.5" size={20} stroke={2} />
					<div class="text-sm font-medium text-red-800 leading-snug">
						{form.message}
					</div>
				</div>
			{/if}

			<!-- Form -->
			<form
				method="post"
				class="mt-7 space-y-5"
				use:enhance={({ cancel }) => {
					clientErrors = {};
					serverErrors = {};
					try {
						loginSchema.validateSync({ username, password }, { abortEarly: false });
					} catch (validationErr) {
						cancel();
						const err = validationErr as ValidationError;
						const fieldErrors: Record<string, string> = {};
						if (err.inner && err.inner.length > 0) {
							for (const issue of err.inner) {
								if (issue.path && !fieldErrors[issue.path]) {
									fieldErrors[issue.path] = issue.message;
								}
							}
						} else if (err.path) {
							fieldErrors[err.path] = err.message;
						}
						clientErrors = fieldErrors;
						return;
					}

					isSubmitting = true;
					return async ({ update }) => {
						isSubmitting = false;
						await update();
					};
				}}
			>
				<!-- Username or Email Field (Completely borderless sleek style) -->
				<div class="w-full">
					<label
						for="username"
						class="block text-xs font-semibold uppercase tracking-wider mb-1.5 {errors.username ? 'text-red-600' : 'text-slate-600'}"
					>
						Username atau Email
					</label>
					<div
						class="relative flex items-center rounded-2xl transition-all duration-150 {errors.username
							? 'bg-red-50/60 ring-2 ring-red-400/50'
							: 'bg-slate-100/80 hover:bg-slate-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-600/30'}"
					>
						<input
							id="username"
							name="username"
							type="text"
							autocomplete="username"
							bind:value={username}
							oninput={() => validateField('username')}
							placeholder="admin@smkn1selayar.sch.id"
							class="w-full bg-transparent border-0 border-none outline-none ring-0 shadow-none px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-none focus:outline-none focus:ring-0"
						/>
						<div class="pr-4 pointer-events-none text-slate-400">
							<IconUser size={18} stroke={1.8} />
						</div>
					</div>
					{#if errors.username}
						<p class="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1.5">
							<span>{errors.username}</span>
						</p>
					{/if}
				</div>

				<!-- Password Field (Completely borderless sleek style) -->
				<div class="w-full">
					<div class="flex items-center justify-between mb-1.5">
						<label
							for="password"
							class="block text-xs font-semibold uppercase tracking-wider {errors.password ? 'text-red-600' : 'text-slate-600'}"
						>
							Password
						</label>
					</div>
					<div
						class="relative flex items-center rounded-2xl transition-all duration-150 {errors.password
							? 'bg-red-50/60 ring-2 ring-red-400/50'
							: 'bg-slate-100/80 hover:bg-slate-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-600/30'}"
					>
						<input
							id="password"
							name="password"
							type={showPassword ? 'text' : 'password'}
							autocomplete="current-password"
							bind:value={password}
							oninput={() => validateField('password')}
							placeholder="••••••••••••"
							class="w-full bg-transparent border-0 border-none outline-none ring-0 shadow-none px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-none focus:outline-none focus:ring-0"
						/>
						<button
							type="button"
							onclick={() => (showPassword = !showPassword)}
							class="pr-4 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors cursor-pointer"
							aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
						>
							{#if showPassword}
								<IconEyeOff size={18} stroke={1.8} />
							{:else}
								<IconEye size={18} stroke={1.8} />
							{/if}
						</button>
					</div>
					{#if errors.password}
						<p class="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1.5">
							<span>{errors.password}</span>
						</p>
					{/if}
				</div>

				<!-- Actions: Button pair inspired by reference (Change method | Create account) -->
				<div class="pt-2 flex flex-col sm:flex-row items-center gap-3">
					<a
						href="/"
						class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-100/90 hover:bg-slate-200/90 text-slate-700 text-sm font-semibold transition-all duration-150 cursor-pointer"
					>
						<IconArrowLeft size={16} stroke={2} />
						<span>Beranda</span>
					</a>

					<button
						type="submit"
						disabled={isSubmitting}
						class="flex-1 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 hover:shadow-blue-600/35 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
					>
						{#if isSubmitting}
							<svg class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
								<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
								<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
							</svg>
							<span>Memproses...</span>
						{:else}
							<span>Masuk ke Akun</span>
						{/if}
					</button>
				</div>
			</form>
		</div>
	</main>

	<!-- Footer Notice & Bottom-Right School Logo -->
	<footer class="relative z-10 w-full px-6 sm:px-12 md:px-16 lg:px-20 pb-6 pt-2 flex items-center justify-between text-xs text-slate-400">
		<p>© 2026 SMK Negeri 1 Selayar. Hak Cipta Dilindungi.</p>
	</footer>

	<!-- Bottom-Right School Logo (Matches reference logo placement) -->
	<div class="absolute bottom-6 right-6 sm:bottom-8 sm:right-10 z-20 pointer-events-none">
		<img
			src="/logo.webp"
			srcset="/logo-64w.webp 64w, /logo-96w.webp 96w, /logo-160w.webp 160w, /logo.webp 300w"
			sizes="(min-width: 768px) 64px, (min-width: 640px) 56px, 48px"
			alt="Logo SMKN 1 Selayar"
			class="h-12 sm:h-14 md:h-16 w-auto object-contain drop-shadow-md select-none transition-transform hover:scale-105"
		/>
	</div>
</div>

<style>
	@keyframes fadeInForm {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes fadeInImage {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	input[type='text'],
	input[type='password'] {
		border: 0 !important;
		border-width: 0 !important;
		border-color: transparent !important;
		outline: none !important;
		box-shadow: none !important;
	}

	input[type='text']:focus,
	input[type='password']:focus {
		border: 0 !important;
		border-width: 0 !important;
		border-color: transparent !important;
		outline: none !important;
		box-shadow: none !important;
	}

	.animate-fade-in-form {
		animation: fadeInForm 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	}

	.animate-fade-in-image {
		animation: fadeInImage 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
		will-change: opacity;
	}
</style>

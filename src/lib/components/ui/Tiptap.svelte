<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Editor } from '@tiptap/core';
	import StarterKit from '@tiptap/starter-kit';
	import BubbleMenu from '@tiptap/extension-bubble-menu';
	import {
		IconBold,
		IconItalic,
		IconStrikethrough,
		IconH1,
		IconH2,
		IconH3,
		IconList,
		IconListNumbers,
		IconBlockquote,
		IconCode,
		IconArrowBackUp,
		IconArrowForwardUp
	} from '@tabler/icons-svelte';

	interface Props {
		content?: string | null;
		placeholder?: string;
		class?: string;
		onchange?: (html: string) => void;
	}

	let {
		content = $bindable('<p>Mulai menulis konten di sini...</p>'),
		class: className = '',
		onchange
	}: Props = $props();

	let element = $state<HTMLDivElement>();
	let bubbleMenuElement = $state<HTMLDivElement>();
	let editor = $state<Editor | null>(null);

	onMount(() => {
		if (!element) return;

		const instance = new Editor({
			element,
			extensions: [
				StarterKit,
				...(bubbleMenuElement
					? [
							BubbleMenu.configure({
								element: bubbleMenuElement
							})
						]
					: [])
			],
			content: content || '',
			editorProps: {
				attributes: {
					class:
						'prose dark:prose-invert max-w-none min-h-[160px] p-4 focus:outline-none focus:ring-0 text-gray-800 dark:text-gray-200'
				}
			},
			onTransaction: () => {
				// Re-assign editor state so reactivity triggers for active button states
				editor = instance;
			},
			onUpdate: ({ editor: ed }) => {
				const html = ed.getHTML();
				content = html;
				if (onchange) {
					onchange(html);
				}
			}
		});

		editor = instance;
	});

	$effect(() => {
		if (!editor || content === undefined) return;
		const safeContent = content ?? '';
		const currentHTML = editor.getHTML();
		if (currentHTML !== safeContent) {
			const isEditorEmpty = editor.isEmpty;
			const isContentEmpty = !safeContent || safeContent === '<p></p>' || safeContent === '<p></p>\n';
			if (isEditorEmpty && isContentEmpty) {
				return;
			}
			editor.commands.setContent(safeContent, { emitUpdate: false });
		}
	});

	onDestroy(() => {
		editor?.destroy();
	});
</script>

<div class="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-xs {className}">
	<!-- Toolbar -->
	{#if editor}
		<div class="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80">
			<!-- Headings -->
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('heading', { level: 1 })
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Heading 1"
			>
				<IconH1 size={18} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('heading', { level: 2 })
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Heading 2"
			>
				<IconH2 size={18} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('heading', { level: 3 })
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Heading 3"
			>
				<IconH3 size={18} stroke={2} />
			</button>

			<div class="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1"></div>

			<!-- Bold, Italic, Strike -->
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleBold().run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('bold')
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Tebal (Bold)"
			>
				<IconBold size={18} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleItalic().run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('italic')
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Miring (Italic)"
			>
				<IconItalic size={18} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleStrike().run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('strike')
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Coret (Strikethrough)"
			>
				<IconStrikethrough size={18} stroke={2} />
			</button>

			<div class="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1"></div>

			<!-- Lists -->
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleBulletList().run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('bulletList')
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Bullet List"
			>
				<IconList size={18} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleOrderedList().run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('orderedList')
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Numbered List"
			>
				<IconListNumbers size={18} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleBlockquote().run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('blockquote')
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Blockquote"
			>
				<IconBlockquote size={18} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleCodeBlock().run()}
				class="p-1.5 rounded-lg text-sm font-semibold transition-colors {editor.isActive('codeBlock')
					? 'bg-blue-600 text-white'
					: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}"
				title="Code Block"
			>
				<IconCode size={18} stroke={2} />
			</button>

			<div class="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1"></div>

			<!-- Undo / Redo -->
			<button
				type="button"
				onclick={() => editor?.chain().focus().undo().run()}
				disabled={!editor.can().undo()}
				class="p-1.5 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
				title="Undo"
			>
				<IconArrowBackUp size={18} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().redo().run()}
				disabled={!editor.can().redo()}
				class="p-1.5 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
				title="Redo"
			>
				<IconArrowForwardUp size={18} stroke={2} />
			</button>
		</div>
	{/if}

	<!-- Bubble Menu (Pops up on selection) -->
	<div
		bind:this={bubbleMenuElement}
		class="hidden rounded-lg bg-gray-900 text-white shadow-lg p-1 gap-1 border border-gray-700"
	>
		{#if editor}
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleBold().run()}
				class="p-1 rounded hover:bg-gray-700 {editor.isActive('bold') ? 'text-blue-400' : 'text-white'}"
			>
				<IconBold size={16} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleItalic().run()}
				class="p-1 rounded hover:bg-gray-700 {editor.isActive('italic') ? 'text-blue-400' : 'text-white'}"
			>
				<IconItalic size={16} stroke={2} />
			</button>
			<button
				type="button"
				onclick={() => editor?.chain().focus().toggleStrike().run()}
				class="p-1 rounded hover:bg-gray-700 {editor.isActive('strike') ? 'text-blue-400' : 'text-white'}"
			>
				<IconStrikethrough size={16} stroke={2} />
			</button>
		{/if}
	</div>

	<!-- Editor Area -->
	<div bind:this={element} class="cursor-text"></div>
</div>

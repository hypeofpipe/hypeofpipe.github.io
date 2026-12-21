<script>
	import '../app.css';
	import { page } from '$app/state';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
</script>

{#if page.url.pathname.startsWith('/next')}
	<slot />
{:else}
	<div class="flex min-h-screen flex-col">
		<Header />
		<main class="flex-1 pt-16">
			<slot />
		</main>
		<Footer />
	</div>
{/if}

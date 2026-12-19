<script setup lang="ts">
import AppNav from '../components/AppNav.vue';
import AppHeader from '../components/AppHeader.vue';
</script>

<template>
    <div class="full-page">
        <AppHeader />
        <div class="page-container custom-scrollbar">
            <div class="page-content">
                <RouterView />
            </div>
        </div>
        <AppNav />
    </div>
</template>

<style scoped>
.full-page {
    position: relative;
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.page-container {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    overflow-y: auto;

    .page-content {
        /* Don't shrink to the viewport: grow with the page so the bottom padding sits after the content. */
        flex-shrink: 0;
        min-height: 100%;
        display: flex;
        flex-direction: column;
        /* The floating nav overlays the content: leave room to scroll the last row above it. */
        padding-bottom: calc(var(--nav-height) + 2 * var(--nav-offset) + env(safe-area-inset-bottom));
        box-sizing: border-box;
    }
}
</style>

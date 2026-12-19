<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref} from 'vue';
import {useRoute} from 'vue-router';
import dayjs from 'dayjs';
import {useUsersStore} from '../stores/users.store.ts';
import type {AppUserContract} from '../model/user.contract.ts';

const route = useRoute();
const usersStore = useUsersStore();

const todayLabel = computed(() => dayjs().format('dddd, D MMMM'));

function initials(displayName: string): string {
    return displayName
        .split(' ')
        .map(w => w[0])
        .join('')
        .toUpperCase();
}

const dropdownOpen = ref(false);

function toggleDropdown() {
    dropdownOpen.value = !dropdownOpen.value;
}

function selectUser(user: AppUserContract) {
    usersStore.setActiveUser(user);
    dropdownOpen.value = false;
}

function handleOutsideClick(event: MouseEvent) {
    if (!(event.target as HTMLElement).closest('.user-avatar-wrapper')) {
        dropdownOpen.value = false;
    }
}

onMounted(() => document.addEventListener('click', handleOutsideClick));
onUnmounted(() => document.removeEventListener('click', handleOutsideClick));
</script>

<template>
    <header class="header">
        <div class="header-titles">
            <span class="header-date eyebrow">{{ todayLabel }}</span>
            <h1 class="header-title">{{ route.meta.title }}</h1>
        </div>
        <div v-if="usersStore.activeUser" class="user-avatar-wrapper">
            <button class="user-avatar" @click.stop="toggleDropdown">
                {{ initials(usersStore.activeUser.display_name) }}
            </button>
            <div v-if="dropdownOpen" class="user-dropdown">
                <button
                    v-for="user in usersStore.allUsers"
                    :key="user.id"
                    class="user-dropdown-item"
                    :class="{'user-dropdown-item--active': user.id === usersStore.activeUser.id}"
                    @click="selectUser(user)"
                >
                    {{ user.display_name }}
                </button>
            </div>
        </div>
    </header>
</template>

<style scoped lang="scss">
.header {
    flex: none;
    position: relative;
    z-index: 40;
    height: var(--header-height);
    padding: 0 16px;
    padding-top: env(safe-area-inset-top);
    box-sizing: content-box;
    display: flex;
    align-items: center;
    gap: 12px;
}

.header-titles {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.header-title {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
    letter-spacing: -0.025em;
    line-height: 1.15;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.user-avatar-wrapper {
    position: relative;
    flex: none;
}

.user-avatar {
    @include reset-button;
    @include glass;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text);
}

.user-dropdown {
    @include glass(strong);
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    border-radius: var(--radius-md);
    min-width: 160px;
    padding: 4px;
    overflow: hidden;
    z-index: 100;
}

.user-dropdown-item {
    @include reset-button;
    display: block;
    width: 100%;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    text-align: left;
    font-size: 0.85rem;
    white-space: nowrap;

    &:hover {
        background: var(--glass-bg-hover);
    }
}

.user-dropdown-item--active {
    font-weight: 700;
    color: var(--accent);
}
</style>

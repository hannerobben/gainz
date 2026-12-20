<script setup lang="ts">
import { ref } from 'vue';
import { useAuth } from '../supabase/useAuth.ts';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../stores/auth.store.ts';

const authStore = useAuthStore();
const { authUser } = storeToRefs(authStore);

const { signIn, error: authError, loading } = useAuth();
const router = useRouter();

const baseUrl = import.meta.env.BASE_URL;

const email = ref('');
const password = ref('');

async function signInHandler() {
    await signIn(email.value, password.value);
    await authStore.getAuthUserAndAppUser();
    if (authUser.value) {
        router.push({ name: 'Tracking' });
    }
}
</script>

<template>
    <div class="wrapper">
        <div class="login-card">
            <img :src="`${baseUrl}gainz-icon-192.png`" alt="Gainz" class="logo" />
            <h1 class="brand">Gainz</h1>
            <div class="login-form">
                <InputText v-model="email" placeholder="Email" type="email" />
                <InputText type="password" v-model="password" placeholder="Password" />
                <Button @click="signInHandler" :loading="loading" label="Sign In" />
                <p v-if="authError" class="error">{{ authError.message }}</p>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
    padding: 16px;
    box-sizing: border-box;
}

.login-card {
    @include glass(strong);
    border-radius: var(--radius-lg);
    padding: 32px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
}

.logo {
    width: 80px;
    height: 80px;
    border-radius: var(--radius-lg);
}

.brand {
    margin: 0;
    font-size: 28px;
    font-weight: 600;
    letter-spacing: -0.025em;
}

.login-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 300px;
    max-width: 100%;
}

.error {
    text-align: center;
    color: var(--danger);
    margin: 0;
}
</style>

import {ref} from 'vue';
import {useToast} from 'primevue/usetoast';
import {useUsersStore} from '../stores/users.store.ts';

/**
 * Save/delete plumbing shared by the "log an entry" dialogs: busy flags, active-user check
 * and success/error toasts. Each dialog passes only its API call.
 */
export function useEntryActions(onDone: () => void) {
    const toast = useToast();
    const usersStore = useUsersStore();

    const saving = ref(false);
    const deleting = ref(false);

    async function runSave(action: (userId: string) => Promise<unknown>, successSummary: string) {
        const user = usersStore.activeUser;
        if (!user) {
            toast.add({
                severity: 'error',
                summary: 'No active user',
                detail: 'Select a user first.',
                life: 3000
            });
            return;
        }
        saving.value = true;
        try {
            await action(user.id);
            toast.add({severity: 'success', summary: successSummary, life: 3000});
            onDone();
        } catch (e) {
            toast.add({severity: 'error', summary: 'Save failed', detail: String(e), life: 4000});
        } finally {
            saving.value = false;
        }
    }

    async function runDelete(action: () => Promise<unknown>, successSummary: string) {
        deleting.value = true;
        try {
            await action();
            toast.add({severity: 'success', summary: successSummary, life: 3000});
            onDone();
        } catch (e) {
            toast.add({severity: 'error', summary: 'Delete failed', detail: String(e), life: 4000});
        } finally {
            deleting.value = false;
        }
    }

    return {saving, deleting, runSave, runDelete};
}

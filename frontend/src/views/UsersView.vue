<script setup>
import { onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useUsersStore } from '../stores/users';
import { useToast } from '../composables/useToast';
import AppBadge from '../components/AppBadge.vue';
import { ROLE_OPTIONS, formatDate, getErrorMessage } from '../utils/format';

const auth = useAuthStore();
const usersStore = useUsersStore();
const toast = useToast();

onMounted(async () => {
  try {
    await usersStore.fetchUsers();
  } catch (err) {
    toast.error(getErrorMessage(err));
  }
});

async function changeRole(user, role) {
  try {
    await usersStore.updateRole(user._id, role);
    toast.success(`${user.name} is now ${role}`);
  } catch (err) {
    toast.error(getErrorMessage(err));
    await usersStore.fetchUsers();
  }
}

async function remove(user) {
  if (!window.confirm(`Delete user "${user.name}"? Their tasks will become unassigned.`)) return;
  try {
    await usersStore.removeUser(user._id);
    toast.success('User deleted');
  } catch (err) {
    toast.error(getErrorMessage(err));
  }
}
</script>

<template>
  <div class="page-header">
    <div>
      <h1>User management</h1>
      <p class="muted">Admin only: change roles or remove accounts.</p>
    </div>
  </div>

  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Role</th>
          <th>Joined</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in usersStore.users" :key="u._id">
          <td class="title">
            {{ u.name }} <span v-if="u._id === auth.user._id" class="muted">(you)</span>
          </td>
          <td>{{ u.email }}</td>
          <td>
            <select
              v-if="u._id !== auth.user._id"
              class="status-select"
              :value="u.role"
              @change="changeRole(u, $event.target.value)"
            >
              <option v-for="r in ROLE_OPTIONS" :key="r" :value="r">{{ r }}</option>
            </select>
            <AppBadge v-else :text="u.role" :kind="u.role" />
          </td>
          <td>{{ formatDate(u.createdAt) }}</td>
          <td>
            <button v-if="u._id !== auth.user._id" class="btn btn-sm btn-danger" @click="remove(u)">Delete</button>
            <span v-else class="muted">—</span>
          </td>
        </tr>
        <tr v-if="!usersStore.users.length">
          <td colspan="5" class="empty">{{ usersStore.loading ? 'Loading...' : 'No users found.' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

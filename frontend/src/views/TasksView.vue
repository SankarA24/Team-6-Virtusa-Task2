<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useTasksStore } from '../stores/tasks';
import { useUsersStore } from '../stores/users';
import { useToast } from '../composables/useToast';
import AppBadge from '../components/AppBadge.vue';
import TaskForm from '../components/TaskForm.vue';
import {
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  formatDate,
  isOverdue,
  labelOf,
  getErrorMessage,
} from '../utils/format';

const auth = useAuthStore();
const tasksStore = useTasksStore();
const usersStore = useUsersStore();
const toast = useToast();

const filters = reactive({ status: '', priority: '', q: '' });
const showForm = ref(false);
const editing = ref(null);
const saving = ref(false);

// status/priority are filtered by the API, the text search happens in the browser
const visibleTasks = computed(() => {
  const q = filters.q.trim().toLowerCase();
  return q ? tasksStore.tasks.filter((t) => t.title.toLowerCase().includes(q)) : tasksStore.tasks;
});

// UI permission helpers (the API enforces the same rules)
const canManage = (task) =>
  auth.isAdmin || (auth.isManager && task.createdBy?._id === auth.user._id);
const canChangeStatus = (task) => canManage(task) || task.assignedTo?._id === auth.user._id;

async function load() {
  try {
    await tasksStore.fetchTasks({ status: filters.status, priority: filters.priority });
  } catch (err) {
    toast.error(getErrorMessage(err));
  }
}

onMounted(async () => {
  await load();
  if (auth.canManageTasks) {
    try {
      await usersStore.fetchUsers(); // needed for the "Assign to" dropdown
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }
});

watch(() => [filters.status, filters.priority], load);

function openCreate() {
  editing.value = null;
  showForm.value = true;
}

function openEdit(task) {
  editing.value = task;
  showForm.value = true;
}

async function save(payload) {
  saving.value = true;
  try {
    if (editing.value) {
      await tasksStore.updateTask(editing.value._id, payload);
      toast.success('Task updated');
    } else {
      await tasksStore.createTask(payload);
      toast.success('Task created');
    }
    showForm.value = false;
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    saving.value = false;
  }
}

async function changeStatus(task, status) {
  try {
    await tasksStore.updateTask(task._id, { status });
    toast.success('Status updated');
  } catch (err) {
    toast.error(getErrorMessage(err));
    await load(); // revert the dropdown to the real value
  }
}

async function remove(task) {
  if (!window.confirm(`Delete "${task.title}"?`)) return;
  try {
    await tasksStore.deleteTask(task._id);
    toast.success('Task deleted');
  } catch (err) {
    toast.error(getErrorMessage(err));
  }
}
</script>

<template>
  <div class="page-header">
    <div>
      <h1>Tasks</h1>
      <p class="muted">
        {{ auth.canManageTasks ? 'All tasks in the team' : 'Tasks assigned to you' }}
      </p>
    </div>
    <button v-if="auth.canManageTasks" class="btn btn-primary" @click="openCreate">+ New task</button>
  </div>

  <div class="toolbar">
    <input v-model="filters.q" placeholder="Search by title..." />
    <select v-model="filters.status">
      <option value="">All statuses</option>
      <option v-for="o in STATUS_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
    <select v-model="filters.priority">
      <option value="">All priorities</option>
      <option v-for="o in PRIORITY_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
  </div>

  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>Task</th>
          <th>Assignee</th>
          <th>Priority</th>
          <th>Due</th>
          <th>Status</th>
          <th v-if="auth.canManageTasks">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="task in visibleTasks" :key="task._id">
          <td>
            <div class="title">{{ task.title }}</div>
            <div v-if="task.description" class="desc">{{ task.description }}</div>
          </td>
          <td>{{ task.assignedTo?.name ?? 'Unassigned' }}</td>
          <td><AppBadge :text="labelOf(PRIORITY_OPTIONS, task.priority)" :kind="task.priority" /></td>
          <td :class="{ overdue: isOverdue(task) }">{{ formatDate(task.dueDate) }}</td>
          <td>
            <select
              v-if="canChangeStatus(task)"
              class="status-select"
              :value="task.status"
              @change="changeStatus(task, $event.target.value)"
            >
              <option v-for="o in STATUS_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
            <AppBadge v-else :text="labelOf(STATUS_OPTIONS, task.status)" :kind="task.status" />
          </td>
          <td v-if="auth.canManageTasks">
            <div v-if="canManage(task)" class="actions">
              <button class="btn btn-sm" @click="openEdit(task)">Edit</button>
              <button class="btn btn-sm btn-danger" @click="remove(task)">Delete</button>
            </div>
            <span v-else class="muted">—</span>
          </td>
        </tr>
        <tr v-if="!visibleTasks.length">
          <td :colspan="auth.canManageTasks ? 6 : 5" class="empty">
            {{ tasksStore.loading ? 'Loading...' : 'No tasks found.' }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <TaskForm
    v-if="showForm"
    :task="editing"
    :users="usersStore.users"
    :saving="saving"
    @save="save"
    @close="showForm = false"
  />
</template>

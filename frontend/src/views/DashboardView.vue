<script setup>
import { computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useTasksStore } from '../stores/tasks';
import { useToast } from '../composables/useToast';
import AppBadge from '../components/AppBadge.vue';
import { STATUS_OPTIONS, PRIORITY_OPTIONS, formatDate, isOverdue, labelOf, getErrorMessage } from '../utils/format';

const auth = useAuthStore();
const tasksStore = useTasksStore();
const toast = useToast();

const recent = computed(() => tasksStore.tasks.slice(0, 5));

const roleInfo = computed(
  () =>
    ({
      admin: 'As an admin you can manage all tasks and manage users and roles.',
      manager: 'As a manager you can create tasks, assign them, and edit the tasks you created.',
      user: 'As a user you can see the tasks assigned to you and update their status.',
    })[auth.role]
);

onMounted(async () => {
  try {
    await Promise.all([tasksStore.fetchStats(), tasksStore.fetchTasks()]);
  } catch (err) {
    toast.error(getErrorMessage(err));
  }
});
</script>

<template>
  <div class="page-header">
    <div>
      <h1>Welcome, {{ auth.user?.name }}</h1>
      <p class="muted">{{ roleInfo }}</p>
    </div>
    <RouterLink to="/tasks" class="btn btn-primary">Go to tasks</RouterLink>
  </div>

  <div class="stats-grid">
    <div class="card stat">
      <div class="value">{{ tasksStore.stats.total }}</div>
      <div class="label">Total</div>
    </div>
    <div class="card stat">
      <div class="value">{{ tasksStore.stats.todo }}</div>
      <div class="label">To do</div>
    </div>
    <div class="card stat">
      <div class="value">{{ tasksStore.stats.inProgress }}</div>
      <div class="label">In progress</div>
    </div>
    <div class="card stat success">
      <div class="value">{{ tasksStore.stats.done }}</div>
      <div class="label">Done</div>
    </div>
    <div class="card stat danger">
      <div class="value">{{ tasksStore.stats.overdue }}</div>
      <div class="label">Overdue</div>
    </div>
  </div>

  <h2>Recent tasks</h2>
  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>Title</th>
          <th>Assignee</th>
          <th>Priority</th>
          <th>Due</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="task in recent" :key="task._id">
          <td class="title">{{ task.title }}</td>
          <td>{{ task.assignedTo?.name ?? 'Unassigned' }}</td>
          <td><AppBadge :text="labelOf(PRIORITY_OPTIONS, task.priority)" :kind="task.priority" /></td>
          <td :class="{ overdue: isOverdue(task) }">{{ formatDate(task.dueDate) }}</td>
          <td><AppBadge :text="labelOf(STATUS_OPTIONS, task.status)" :kind="task.status" /></td>
        </tr>
        <tr v-if="!recent.length">
          <td colspan="5" class="empty">No tasks yet.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

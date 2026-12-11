<script setup>
import { reactive, watch } from 'vue';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../utils/format';

const props = defineProps({
  task: { type: Object, default: null }, // null => create mode
  users: { type: Array, default: () => [] },
  saving: { type: Boolean, default: false },
});
const emit = defineEmits(['save', 'close']);

const form = reactive({
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  assignedTo: '',
});

// Fill the form whenever a different task is passed in
watch(
  () => props.task,
  (task) => {
    Object.assign(form, {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'todo',
      priority: task?.priority ?? 'medium',
      dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : '',
      assignedTo: task?.assignedTo?._id ?? '',
    });
  },
  { immediate: true }
);

function submit() {
  emit('save', { ...form });
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <form class="card modal" @submit.prevent="submit">
      <h2>{{ task ? 'Edit task' : 'New task' }}</h2>

      <div class="form-group">
        <label for="title">Title *</label>
        <input id="title" v-model="form.title" required maxlength="120" />
      </div>

      <div class="form-group">
        <label for="description">Description</label>
        <textarea id="description" v-model="form.description" maxlength="1000"></textarea>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="status">Status</label>
          <select id="status" v-model="form.status">
            <option v-for="o in STATUS_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </div>
        <div class="form-group">
          <label for="priority">Priority</label>
          <select id="priority" v-model="form.priority">
            <option v-for="o in PRIORITY_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="dueDate">Due date</label>
          <input id="dueDate" v-model="form.dueDate" type="date" />
        </div>
        <div class="form-group">
          <label for="assignedTo">Assign to</label>
          <select id="assignedTo" v-model="form.assignedTo">
            <option value="">Unassigned</option>
            <option v-for="u in users" :key="u._id" :value="u._id">{{ u.name }} ({{ u.role }})</option>
          </select>
        </div>
      </div>

      <div class="modal-actions">
        <button type="button" class="btn" @click="emit('close')">Cancel</button>
        <button type="submit" class="btn btn-primary" :disabled="saving">
          {{ saving ? 'Saving...' : 'Save task' }}
        </button>
      </div>
    </form>
  </div>
</template>

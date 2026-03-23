import { useDeferredValue, useEffect, useMemo, useState, useTransition } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';

import { createTask, fetchClients, fetchTasks, updateTaskStatus } from './api.js';
import AddTaskForm from './components/AddTaskForm.jsx';
import ClientSidebar from './components/ClientSidebar.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStatsBar from './components/TaskStatsBar.jsx';
import { useDebouncedValue } from './hooks/useDebouncedValue.js';
import {
  PRIORITY_RANK,
  TASK_SORT_OPTIONS,
  TASK_STATUS_LABELS,
} from './shared/constants.js';
import { formatDate, isOverdue, todayKey } from './shared/date.js';

const DEFAULT_TASK_SORT = 'due_date_asc';
const TASK_SORT_STORAGE_KEY = 'compliance-tracker:task-sort';
const VALID_TASK_SORTS = TASK_SORT_OPTIONS.map((option) => option.value);

function FlashBanner({ notice }) {
  if (!notice) {
    return null;
  }

  return <div className={`flash-banner ${notice.type}`}>{notice.message}</div>;
}

function ClientMetrics({ client }) {
  return (
    <div className="metric-strip">
      <div className="metric-card">
        <span className="metric-label">Open tasks</span>
        <strong>{client.openTaskCount}</strong>
      </div>
      <div className="metric-card">
        <span className="metric-label">Overdue</span>
        <strong>{client.overdueTaskCount}</strong>
      </div>
      <div className="metric-card">
        <span className="metric-label">Next due</span>
        <strong>{client.nextDueDate ? formatDate(client.nextDueDate) : 'All clear'}</strong>
      </div>
    </div>
  );
}

function LoadingWorkspace() {
  return (
    <main className="workspace">
      <section className="surface workspace-header skeleton">
        <div className="skeleton-line skeleton-title" />
        <div className="skeleton-line skeleton-short" />
      </section>
    </main>
  );
}

function getStoredTaskSort() {
  if (typeof window === 'undefined') {
    return DEFAULT_TASK_SORT;
  }

  const storedValue = window.sessionStorage.getItem(TASK_SORT_STORAGE_KEY);
  return VALID_TASK_SORTS.includes(storedValue) ? storedValue : DEFAULT_TASK_SORT;
}

function sortTasks(tasks, sortBy) {
  const sortedTasks = [...tasks];

  switch (sortBy) {
    case 'due_date_desc':
      sortedTasks.sort(
        (left, right) =>
          right.dueDate.localeCompare(left.dueDate) || left.title.localeCompare(right.title),
      );
      break;
    case 'priority_desc':
      sortedTasks.sort(
        (left, right) =>
          PRIORITY_RANK[right.priority] - PRIORITY_RANK[left.priority] ||
          left.dueDate.localeCompare(right.dueDate) ||
          left.title.localeCompare(right.title),
      );
      break;
    case 'title_asc':
      sortedTasks.sort(
        (left, right) =>
          left.title.localeCompare(right.title) || left.dueDate.localeCompare(right.dueDate),
      );
      break;
    case 'due_date_asc':
    default:
      sortedTasks.sort(
        (left, right) =>
          left.dueDate.localeCompare(right.dueDate) || left.title.localeCompare(right.title),
      );
      break;
  }

  return sortedTasks;
}

function buildTaskStats(tasks) {
  return {
    total: tasks.length,
    pending: tasks.filter((task) => task.status === 'pending').length,
    overdue: tasks.filter((task) => task.isOverdue).length,
    completed: tasks.filter((task) => task.status === 'completed').length,
  };
}

function matchesServerSideView(task, statusFilter, categoryFilter) {
  if (statusFilter) {
    if (statusFilter === 'overdue') {
      if (!task.isOverdue) {
        return false;
      }
    } else if (task.status !== statusFilter) {
      return false;
    }
  }

  if (categoryFilter && task.category !== categoryFilter) {
    return false;
  }

  return true;
}

export default function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [clientSearch, setClientSearch] = useState('');
  const [taskSearch, setTaskSearch] = useState('');
  const [taskSort, setTaskSort] = useState(getStoredTaskSort);
  const [notice, setNotice] = useState(null);
  const deferredClientSearch = useDeferredValue(clientSearch);
  const debouncedTaskSearch = useDebouncedValue(taskSearch, 250);
  const [isNavigating, startTransition] = useTransition();
  const queryClient = useQueryClient();

  const parsedClientId = Number(searchParams.get('clientId'));
  const selectedClientId =
    Number.isFinite(parsedClientId) && parsedClientId > 0 ? parsedClientId : null;

  const statusFilter = searchParams.get('status') || '';
  const categoryFilter = searchParams.get('category') || '';

  const clientsQuery = useQuery({
    queryKey: ['clients'],
    queryFn: fetchClients,
  });

  const clients = clientsQuery.data || [];
  const selectedClient = clients.find((client) => client.id === selectedClientId) || null;

  useEffect(() => {
    if (clients.length === 0) {
      return;
    }

    const clientExists = clients.some((client) => client.id === selectedClientId);
    if (selectedClientId && clientExists) {
      return;
    }

    startTransition(() => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set('clientId', String(clients[0].id));
          return next;
        },
        { replace: true },
      );
    });
  }, [clients, selectedClientId, setSearchParams, startTransition]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(TASK_SORT_STORAGE_KEY, taskSort);
    }
  }, [taskSort]);

  useEffect(() => {
    setTaskSearch('');
  }, [selectedClientId]);

  const filteredClients = useMemo(() => {
    const needle = deferredClientSearch.trim().toLowerCase();

    if (!needle) {
      return clients;
    }

    return clients.filter((client) => client.companyName.toLowerCase().includes(needle));
  }, [clients, deferredClientSearch]);

  const tasksQuery = useQuery({
    queryKey: ['tasks', selectedClientId, statusFilter, categoryFilter],
    queryFn: () =>
      fetchTasks({
        clientId: selectedClientId,
        status: statusFilter,
        category: categoryFilter,
      }),
    enabled: Boolean(selectedClientId),
  });

  const taskResponse = tasksQuery.data || { data: [], meta: { total: 0 } };
  const serverFilteredTasks = taskResponse.data || [];

  const visibleTasks = useMemo(() => {
    const needle = debouncedTaskSearch.trim().toLowerCase();

    if (!needle) {
      return serverFilteredTasks;
    }

    return serverFilteredTasks.filter((task) => {
      const haystack = `${task.title} ${task.description}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [debouncedTaskSearch, serverFilteredTasks]);

  const sortedTasks = useMemo(() => sortTasks(visibleTasks, taskSort), [taskSort, visibleTasks]);
  const taskStats = useMemo(() => buildTaskStats(visibleTasks), [visibleTasks]);
  const visibleTaskCount = visibleTasks.length;

  const addTaskMutation = useMutation({
    mutationFn: ({ clientId, values }) => createTask(clientId, values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks', selectedClientId] }),
        queryClient.invalidateQueries({ queryKey: ['clients'] }),
      ]);

      setNotice({
        type: 'success',
        message: 'Task added and list refreshed.',
      });
    },
    onError: (error) => {
      setNotice({
        type: 'error',
        message: error.message,
      });
    },
  });

  const statusMutation = useMutation({
    mutationFn: updateTaskStatus,
    onMutate: async ({ taskId, status }) => {
      const queryKey = ['tasks', selectedClientId, statusFilter, categoryFilter];
      await queryClient.cancelQueries({ queryKey });

      const previousResponse = queryClient.getQueryData(queryKey);
      const comparedTo = todayKey();

      queryClient.setQueryData(queryKey, (current) => {
        if (!current) {
          return current;
        }

        const nextData = current.data
          .map((task) => {
            if (task.id !== taskId) {
              return task;
            }

            const overdue = isOverdue(task.dueDate, status, comparedTo);
            return {
              ...task,
              status,
              statusLabel: TASK_STATUS_LABELS[status],
              effectiveStatus: overdue ? 'overdue' : status,
              effectiveStatusLabel: overdue ? 'Overdue' : TASK_STATUS_LABELS[status],
              isOverdue: overdue,
            };
          })
          .filter((task) => matchesServerSideView(task, statusFilter, categoryFilter));

        return {
          ...current,
          data: nextData,
          meta: {
            ...current.meta,
            total: nextData.length,
          },
        };
      });

      return { previousResponse, queryKey };
    },
    onError: (error, _variables, context) => {
      if (context?.previousResponse) {
        queryClient.setQueryData(context.queryKey, context.previousResponse);
      }

      setNotice({
        type: 'error',
        message: error.message,
      });
    },
    onSuccess: () => {
      setNotice({
        type: 'success',
        message: 'Task status updated.',
      });
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks', selectedClientId] }),
        queryClient.invalidateQueries({ queryKey: ['clients'] }),
      ]);
    },
  });

  function updateParams(updates) {
    startTransition(() => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);

        for (const [key, value] of Object.entries(updates)) {
          if (value) {
            next.set(key, value);
          } else {
            next.delete(key);
          }
        }

        return next;
      });
    });
  }

  async function handleCreateTask(values) {
    if (!selectedClientId) {
      throw new Error('Choose a client before adding a task.');
    }

    return addTaskMutation.mutateAsync({
      clientId: selectedClientId,
      values,
    });
  }

  function handleSelectClient(clientId) {
    updateParams({ clientId: String(clientId) });
  }

  function handleChangeFilter(key, value) {
    updateParams({ [key]: value });
  }

  function handleClearFilters() {
    setTaskSearch('');
    updateParams({ status: '', category: '' });
  }

  function handleUpdateStatus(taskId, status) {
    statusMutation.mutate({ taskId, status });
  }

  return (
    <div className="app-shell">
      <ClientSidebar
        clients={filteredClients}
        selectedClientId={selectedClientId}
        onSelectClient={handleSelectClient}
        searchTerm={clientSearch}
        onSearchTermChange={setClientSearch}
        isLoading={clientsQuery.isLoading}
        isSyncing={clientsQuery.isFetching || isNavigating}
      />

      {clientsQuery.isLoading && !selectedClient ? <LoadingWorkspace /> : null}

      {!clientsQuery.isLoading ? (
        <main className="workspace">
          <FlashBanner notice={notice} />

          {clientsQuery.isError ? (
            <section className="surface empty-state">
              <p className="empty-title">Clients could not be loaded</p>
              <p className="empty-copy">{clientsQuery.error.message}</p>
            </section>
          ) : null}

          {!clientsQuery.isError && selectedClient ? (
            <>
              <section className="surface workspace-header">
                <div className="workspace-heading">
                  <div>
                    <p className="eyebrow">Client workspace</p>
                    <h2>{selectedClient.companyName}</h2>
                  </div>
                  <p className="workspace-copy">
                    {selectedClient.country} / {selectedClient.entityType}
                  </p>
                </div>

                <ClientMetrics client={selectedClient} />
              </section>

              <section className="workspace-grid">
                <section className="surface task-surface">
                  <TaskFilters
                    statusFilter={statusFilter}
                    categoryFilter={categoryFilter}
                    taskSearch={taskSearch}
                    taskSort={taskSort}
                    taskCount={visibleTaskCount}
                    onChangeFilter={handleChangeFilter}
                    onTaskSearchChange={setTaskSearch}
                    onTaskSortChange={setTaskSort}
                    onClearFilters={handleClearFilters}
                    isRefreshing={tasksQuery.isFetching && !tasksQuery.isLoading}
                  />

                  <TaskStatsBar stats={taskStats} />

                  <TaskList
                    tasks={sortedTasks}
                    isLoading={tasksQuery.isLoading}
                    error={tasksQuery.error}
                    onStatusChange={handleUpdateStatus}
                    activeTaskId={statusMutation.isPending ? statusMutation.variables?.taskId : null}
                    clientName={selectedClient.companyName}
                  />
                </section>

                <AddTaskForm
                  client={selectedClient}
                  onSubmit={handleCreateTask}
                  isSubmitting={addTaskMutation.isPending}
                />
              </section>
            </>
          ) : null}
        </main>
      ) : null}
    </div>
  );
}

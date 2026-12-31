import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import type AutomationDesigner from '@/components/AutomationDesigner/index.vue';
import type { FlowDesignIssue } from '@/components/AutomationDesigner/types/validation';
import { getDefinition, updateDefinition } from '@/api/automation/definition';
import type { AutoDefinitionForm } from '@/api/automation/definition/types';
import { listVersion, restoreVersion } from '@/api/automation/version';
import type { AutoVersionVo } from '@/api/automation/version/types';
import { translateMessage } from '@/utils/i18n';

export function useFlowDesignerPage() {
  const route = useRoute();
  const router = useRouter();
  const definitionId = ref<string | undefined>(route.params.definitionId ? String(route.params.definitionId) : undefined);
  const designerRef = ref<InstanceType<typeof AutomationDesigner>>();
  const saving = ref(false);
  const publishing = ref(false);
  const issueCount = ref(0);
  const issues = ref<FlowDesignIssue[]>([]);
  const issuesVisible = ref(false);
  const dirty = ref(false);
  const lastSavedAt = ref<Date>();
  const historyVisible = ref(false);
  const historyLoading = ref(false);
  const historyTotal = ref(0);
  const historyList = ref<AutoVersionVo[]>([]);
  const historyQuery = reactive({ pageNum: 1, pageSize: 10, definitionId: definitionId.value });
  const previewVisible = ref(false);
  const previewVersion = ref<AutoVersionVo>();

  const form = reactive<AutoDefinitionForm>({
    automationCode: undefined,
    automationName: undefined,
    triggerType: undefined,
    description: undefined
  });

  function syncDefinitionIdFromRoute() {
    const id = route.params.definitionId ? String(route.params.definitionId) : undefined;
    definitionId.value = id;
    historyQuery.definitionId = id;
  }

  async function loadDefinition() {
    if (!definitionId.value) return;
    try {
      const res = await getDefinition(definitionId.value);
      Object.assign(form, res.data);
    } catch {
      // keep designer usable even if metadata loading fails
    }
  }

  async function renameFlow() {
    try {
      const { value } = await ElMessageBox.prompt(translateMessage('automation.designer.renameFlowPrompt'), translateMessage('automation.auto.modifyName_29e63a'), {
        inputValue: form.automationName || '',
        confirmButtonText: translateMessage('common.action.confirm'),
        cancelButtonText: translateMessage('common.action.cancel'),
        inputValidator: (value) => (value?.trim() ? true : translateMessage('automation.auto.nameCannotBeEmpty_ca8984'))
      });
      const name = value?.trim();
      if (!name) return;
      form.automationName = name;
      if (definitionId.value) {
        await updateDefinition({ ...form, id: definitionId.value });
      }
      ElMessage.success(translateMessage('automation.designer.nameSaved'));
    } catch {
      // cancelled
    }
  }

  async function handleSave() {
    saving.value = true;
    try {
      await designerRef.value?.save();
    } finally {
      saving.value = false;
    }
  }

  async function handleValidate() {
    const result = await designerRef.value?.validate();
    if (result) handleIssues(result);
    issuesVisible.value = true;
  }

  function handleRun() {
    designerRef.value?.run();
  }

  async function handlePublish() {
    if (publishing.value) return;
    publishing.value = true;
    try {
      await designerRef.value?.publish();
    } finally {
      publishing.value = false;
    }
  }

  async function loadHistory() {
    if (!definitionId.value) return;
    historyLoading.value = true;
    try {
      const res = await listVersion({
        definitionId: definitionId.value,
        pageNum: historyQuery.pageNum,
        pageSize: historyQuery.pageSize
      } as any);
      historyList.value = (res as any).rows ?? [];
      historyTotal.value = (res as any).total ?? 0;
    } finally {
      historyLoading.value = false;
    }
  }

  async function openHistory() {
    historyVisible.value = true;
    historyQuery.pageNum = 1;
    await loadHistory();
  }

  async function changeHistoryPage(page: number) {
    historyQuery.pageNum = page;
    await loadHistory();
  }

  function previewHistoryVersion(version: AutoVersionVo) {
    previewVersion.value = version;
    previewVisible.value = true;
  }

  async function restoreHistoryVersion(version: AutoVersionVo) {
    try {
      await ElMessageBox.confirm(
        translateMessage('automation.designer.restoreHistoryConfirm', { version: version.version }),
        translateMessage('automation.designer.restoreHistoryTitle'),
        {
          confirmButtonText: translateMessage('automation.designer.restoreToDraft'),
          cancelButtonText: translateMessage('common.action.cancel'),
          type: 'warning'
        }
      );
      await restoreVersion(version.id);
      await designerRef.value?.reload();
      dirty.value = false;
      lastSavedAt.value = new Date();
      await Promise.all([loadDefinition(), loadHistory()]);
      ElMessage.success(translateMessage('automation.designer.restoreSuccess', { version: version.version }));
    } catch (error) {
      if (error === 'cancel' || error === 'close') return;
    }
  }

  function handleSaved() {
    dirty.value = false;
    lastSavedAt.value = new Date();
    if (historyVisible.value) loadHistory();
  }

  function handlePublished() {
    form.status = 'PUBLISHED';
    dirty.value = false;
    lastSavedAt.value = new Date();
    loadDefinition();
    if (historyVisible.value) loadHistory();
  }

  function handleIssues(value: FlowDesignIssue[]) {
    issues.value = value;
    issueCount.value = value.length;
  }

  function handleDirtyChange(value: boolean) {
    dirty.value = value;
  }

  async function goBack() {
    if (dirty.value) {
      try {
        await ElMessageBox.confirm(
          translateMessage('automation.designer.unsavedChangesCloseConfirm'),
          translateMessage('automation.designer.unsavedChanges'),
          {
            confirmButtonText: translateMessage('automation.designer.discardChanges'),
            cancelButtonText: translateMessage('automation.designer.continueEditing'),
            type: 'warning'
          }
        );
      } catch {
        return;
      }
    }
    await router.push({ path: '/automation/definition' });
  }

  function handleShortcut(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey)) return;
    if (event.key.toLowerCase() === 's') {
      event.preventDefault();
      handleSave();
    }
  }

  function handleBeforeUnload(event: BeforeUnloadEvent) {
    if (!dirty.value) return;
    event.preventDefault();
    event.returnValue = '';
  }

  onMounted(() => {
    syncDefinitionIdFromRoute();
    loadDefinition();
    window.addEventListener('keydown', handleShortcut);
    window.addEventListener('beforeunload', handleBeforeUnload);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleShortcut);
    window.removeEventListener('beforeunload', handleBeforeUnload);
  });

  watch(
    () => route.params.definitionId,
    () => {
      syncDefinitionIdFromRoute();
      loadDefinition();
    }
  );

  return {
    definitionId,
    designerRef,
    saving,
    publishing,
    issueCount,
    issues,
    issuesVisible,
    dirty,
    lastSavedAt,
    historyVisible,
    historyLoading,
    historyTotal,
    historyList,
    historyQuery,
    previewVisible,
    previewVersion,
    form,
    renameFlow,
    handleSave,
    handleValidate,
    handleRun,
    handlePublish,
    loadHistory,
    openHistory,
    changeHistoryPage,
    previewHistoryVersion,
    restoreHistoryVersion,
    handleSaved,
    handlePublished,
    handleIssues,
    handleDirtyChange,
    goBack
  };
}

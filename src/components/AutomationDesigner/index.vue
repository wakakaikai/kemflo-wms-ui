<template>
  <div class="designer-root" :class="{ 'is-readonly': readonly }" @contextmenu.prevent>
    <div class="designer-layout">
      <!-- 左侧物料栏（默认收起） -->
      <aside v-if="!readonly && showStencilPanel" class="stencil-panel">
        <div class="stencil-header">
          <span class="stencil-title">{{ $t('automation.auto.nodeMaterial_b4b3bc') }}</span>
          <button class="stencil-close" :title="$t('automation.auto.close_5d5815')" @click="showStencilPanel = false">
            <el-icon :size="14"><Close /></el-icon>
          </button>
        </div>
        <NodeToolbox @add-node="handleToolboxAdd" />
      </aside>

      <!-- 画布区域 -->
      <main class="canvas-panel">
        <button
          v-if="!readonly && externalToolbar"
          type="button"
          class="stencil-toggle"
          :class="{ active: showStencilPanel }"
          @click="showStencilPanel = !showStencilPanel"
        >
          <el-icon><Grid /></el-icon> {{ $t('automation.auto.node_e840cd') }} </button>
        <div v-if="!externalToolbar" class="toolbar">
          <div v-if="!readonly" class="toolbar-group">
            <el-button size="small" type="primary" plain @click="aiComposeDialogVisible = true">
              <el-icon><MagicStick /></el-icon>{{ $t('automation.auto.aiOrchestration_b7cf88') }} </el-button>
            <el-button size="small" type="primary" @click="handleSave">
              <el-icon><Check /></el-icon>{{ $t('common.action.save') }}
            </el-button>
            <el-button size="small" @click="handleValidate">
              <el-icon><Select /></el-icon>{{ $t('automation.auto.verification_20feec') }} </el-button>
            <el-button size="small" type="success" @click="handlePublish">
              <el-icon><Upload /></el-icon>{{ $t('common.action.publish') }}
            </el-button>
            <el-button size="small" type="warning" :loading="running" @click="handleRun">
              <el-icon><VideoPlay /></el-icon>{{ $t('automation.auto.execute_28febb') }} </el-button>
          </div>
          <div v-else class="toolbar-group">
            <el-tag type="warning" effect="plain" size="small">{{ $t('automation.auto.historicalVersionPreviewRead_b2b149') }}</el-tag>
          </div>
          <div class="toolbar-divider" />
          <div class="toolbar-group">
            <el-tooltip :content="$t('automation.auto.nodeMaterial_b4b3bc')" placement="bottom">
              <button class="tool-icon-btn" :class="{ active: showStencilPanel }" @click="showStencilPanel = !showStencilPanel">
                <el-icon><Grid /></el-icon>
              </button>
            </el-tooltip>
          </div>
          <div class="toolbar-divider" />
          <div class="toolbar-group">
            <el-tooltip :content="$t('automation.auto.exportJson_3b9ec1')" placement="bottom">
              <button class="tool-icon-btn" @click="handleExport">
                <el-icon><Download /></el-icon>
              </button>
            </el-tooltip>
            <el-upload v-if="!readonly" accept=".json" :show-file-list="false" :before-upload="handleImport">
              <el-tooltip :content="$t('automation.auto.importJson_d2045d')" placement="bottom">
                <button class="tool-icon-btn">
                  <el-icon><Upload /></el-icon>
                </button>
              </el-tooltip>
            </el-upload>
            <el-tooltip :content="showLogs ? $t('automation.auto.closeLog_0d8fd3') : $t('automation.auto.expandLog_a59a6c')" placement="bottom">
              <button class="tool-icon-btn" :class="{ active: showLogs }" @click="showLogs = !showLogs">
                <el-icon><Document /></el-icon>
              </button>
            </el-tooltip>
          </div>
        </div>

        <div
          ref="canvasAreaRef"
          class="canvas-area"
          @drop.prevent="onDrop"
          @dragenter.prevent
          @dragover.prevent="onDragOver"
          @contextmenu.prevent="onCanvasContextMenu"
        >
          <div ref="canvasRef" class="canvas-container" />
          <div v-if="showEmptyHint" class="canvas-empty-hint">
            <div class="empty-icon">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#c2c8d5" stroke-width="1.2">
                <rect x="3" y="3" width="18" height="18" rx="4" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </div>
            <p class="empty-title">{{ readonly ? $t('automation.auto.thereIsCurrentlyNo_4cb5ab') : $t('automation.auto.clickOnTheRight_d9fe49') }}</p>
            <p v-if="!readonly" class="empty-desc">{{ $t('automation.auto.horizontalArrangementSmoothCurve_6124f1') }}</p>
          </div>

          <!-- 左下角画布控制条（Jeecg 风格） -->
          <div class="canvas-controls-bar">
            <el-tooltip :content="$t('common.label.zoomOut')" placement="top">
              <button type="button" class="canvas-ctrl-btn" @click="handleZoomOut">
                <el-icon :size="16"><ZoomOut /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip :content="$t('common.label.zoomIn')" placement="top">
              <button type="button" class="canvas-ctrl-btn" @click="handleZoomIn">
                <el-icon :size="16"><ZoomIn /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip :content="$t('automation.auto.adaptToCanvas_3bc70c')" placement="top">
              <button type="button" class="canvas-ctrl-btn" @click="handleZoomToFit">
                <svg class="ctrl-icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.2">
                  <path d="M2.5 5.5V2.5H5.5" />
                  <path d="M10.5 2.5H13.5V5.5" />
                  <path d="M13.5 10.5V13.5H10.5" />
                  <path d="M5.5 13.5H2.5V10.5" />
                  <circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none" />
                </svg>
              </button>
            </el-tooltip>
            <div v-if="!readonly" class="canvas-ctrl-divider" />
            <template v-if="!readonly">
              <el-tooltip :content="$t('automation.auto.undoCtrlZ_a9ad21')" placement="top">
                <button type="button" class="canvas-ctrl-btn" :disabled="!canUndo" @click="handleUndo">
                  <el-icon :size="16"><RefreshLeft /></el-icon>
                </button>
              </el-tooltip>
              <el-tooltip :content="$t('automation.auto.redoCtrlShiftZ_61123d')" placement="top">
                <button type="button" class="canvas-ctrl-btn" :disabled="!canRedo" @click="handleRedo">
                  <el-icon :size="16"><RefreshRight /></el-icon>
                </button>
              </el-tooltip>
            </template>
          </div>
        </div>

        <div ref="minimapRef" v-if="!externalToolbar" class="designer-minimap" />

        <!-- 底部日志 -->
        <transition name="slide-up">
          <div v-show="showLogs" class="bottom-panel">
            <BottomPanel :logs="logs" />
          </div>
        </transition>
      </main>
    </div>

    <!-- 节点选择弹窗 -->
    <NodePicker
      v-if="!readonly"
      :visible="pickerVisible"
      @select="handlePickerSelect"
      @close="pickerVisible = false"
    />

    <!-- 节点设置抽屉 -->
    <NodeSettingsDrawer
      v-if="!readonly"
      :visible="settingsDrawerVisible"
      :node="settingsNode"
      @close="closeSettingsDrawer"
      @save="closeSettingsDrawer"
      @update-config="handleUpdateConfig"
    />

    <el-dialog v-model="runDialogVisible" :title="$t('automation.auto.executionProcess_05c981')" width="520px" destroy-on-close append-to-body>
      <el-form label-width="90px">
        <el-form-item :label="$t('automation.designer.inputVariables')">
          <el-input
            v-model="runVariablesText"
            type="textarea"
            :rows="8"
            :placeholder="$t('automation.auto.jsonObjectForExample_a717c6')"
          />
        </el-form-item>
        <el-form-item v-if="runningInstanceId" :label="$t('common.fields.instanceId')">
          <span>{{ runningInstanceId }}</span>
          <el-tag class="ml-2" size="small">{{ runningInstanceStatus }}</el-tag>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="runDialogVisible = false">{{ $t('common.action.close') }}</el-button>
        <el-button type="primary" :loading="running" @click="confirmRun">{{ $t('automation.designer.startExecution') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="aiComposeDialogVisible" :title="$t('common.label.aiWorkflow')" width="640px" destroy-on-close append-to-body>
      <div class="ai-compose">
        <div class="ai-template-row">
          <button
            v-for="item in aiComposeTemplates"
            :key="item.title"
            type="button"
            class="ai-template-btn"
            @click="applyAiComposeTemplate(item.prompt)"
          >
            {{ item.title }}
          </button>
        </div>
        <el-input
          v-model="aiComposePrompt"
          type="textarea"
          :rows="7"
          maxlength="500"
          show-word-limit
          :placeholder="$t('automation.auto.forExampleWhenA_c62575')"
        />
      </div>
      <template #footer>
        <el-button @click="aiComposeDialogVisible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :loading="aiComposing" @click="handleAiCompose">{{ $t('automation.designer.generateDraft') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from 'vue';
import { Graph, Node, Edge, MiniMap } from '@antv/x6';
import {
  Check, Select, Upload, RefreshLeft, RefreshRight,
  ZoomOut, ZoomIn, Download, Document, Close, VideoPlay, Grid, MagicStick,
} from '@element-plus/icons-vue';
import { useGraph, resizeGraph, addNodeToGraph, exportDesignJson, importDesignJson, applyNodeRuntimeStatus, clearNodeRuntimeStatus, applyFlowEdgeStyle, alignNodeRight, CARD_WIDTH, CARD_HEIGHT, syncBranchPorts } from './graph/useGraph';
import { getDefaultSourcePort, getDefaultTargetPort } from './nodes/registerNodes';
import { getNodeConfig } from './types';
import { collectFlowIssues, mapServerValidationIssues, type FlowDesignIssue } from './types/validation';
import BottomPanel from './panels/bottomPanel.vue';
import NodePicker from './panels/NodePicker.vue';
import NodeSettingsDrawer from './panels/NodeSettingsDrawer.vue';
import NodeToolbox from './panels/nodeToolbox.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { on as eventOn } from './events';
import { getDefinitionDesign, saveDefinitionDesign, publishDefinition, validateDefinitionDesign } from '@/api/automation/definition';
import { getDesignJson } from '@/api/automation/version';
import { startInstance, getInstanceNodes } from '@/api/automation/instance';

const props = defineProps<{
  definitionId?: string | number;
  versionId?: string | number;
  automationName?: string;
  readonly?: boolean;
  externalToolbar?: boolean;
}>();

const emit = defineEmits<{
  saved: [data: any];
  published: [];
  issues: [issues: FlowDesignIssue[]];
  'dirty-change': [dirty: boolean];
}>();

const readonly = computed(() => !!props.readonly);
const externalToolbar = computed(() => !!props.externalToolbar);

const canvasAreaRef = ref<HTMLDivElement>();
const canvasRef = ref<HTMLDivElement>();
const minimapRef = ref<HTMLDivElement>();
const logs = ref<Array<{ level: string; message: string; time: string }>>([]);
const selectedNode = ref<any>(null);
const canUndo = ref(false);
const canRedo = ref(false);
const showEmptyHint = ref(true);
const showLogs = ref(false);
const showStencilPanel = ref(!props.readonly);
const zoomPercent = ref(100);
const dirty = ref(false);

const pickerVisible = ref(false);
interface PickerSource {
  sourceNode?: any;
  sourceEdge?: any;
  x?: number;
  y?: number;
}
const pickerSource = ref<PickerSource>({});

const settingsDrawerVisible = ref(false);
const settingsNode = ref<any>(null);

const running = ref(false);
const runDialogVisible = ref(false);
const runVariablesText = ref('{\n  "orderId": "SO-10086",\n  "amount": 15000\n}');
const runningInstanceId = ref<string | number | ''>('');
const runningInstanceStatus = ref('');
const aiComposeDialogVisible = ref(false);
const aiComposing = ref(false);
const aiComposePrompt = ref('');
const aiComposeTemplates = [
  {
    title: translateMessage('automation.auto.intelligentCustomerService_ad6b3a'),
    prompt: '客户提问先检索知识库，再调用大模型生成答案，必要时调用MCP工单工具，最后返回回复',
  },
  {
    title: translateMessage('automation.auto.equipmentAbnormality_475fa9'),
    prompt: '设备属性触发后判断温度阈值，调用大模型分析异常原因，发送HTTP告警并输出处理建议',
  },
  {
    title: translateMessage('automation.auto.orderReview_ebfe59'),
    prompt: 'Webhook接收订单数据，知识库检索业务规则，大模型判断风险，风险高时发起审批，否则直接回复结果',
  },
];
let pollTimer: ReturnType<typeof setInterval> | null = null;
let issueRefreshTimer: ReturnType<typeof setTimeout> | null = null;
let hydrating = false;
const eventDisposers: Array<() => void> = [];

let graph: Graph | null = null;
let resizeObserver: ResizeObserver | null = null;
let designLoadedForId: string | undefined;

function resolveDefinitionId() {
  if (props.definitionId === undefined || props.definitionId === null || props.definitionId === '') {
    return undefined;
  }
  return String(props.definitionId);
}

function addLog(level: string, message: string) {
  const time = new Date().toLocaleTimeString();
  logs.value.push({ level, message, time });
  if (logs.value.length > 200) logs.value.shift();
}

function setDirty(value: boolean) {
  if (readonly.value || dirty.value === value) return;
  dirty.value = value;
  emit('dirty-change', value);
}

function markDirty() {
  if (hydrating) return;
  setDirty(true);
  if (issueRefreshTimer) clearTimeout(issueRefreshTimer);
  issueRefreshTimer = setTimeout(() => {
    if (graph) emit('issues', collectFlowIssues(graph));
  }, 120);
}

function openSettingsDrawer(node: Node) {
  settingsNode.value = node;
  settingsDrawerVisible.value = true;
  selectedNode.value = node;
}

function closeSettingsDrawer() {
  settingsDrawerVisible.value = false;
  settingsNode.value = null;
}

function updateZoomLabel() {
  if (!graph) return;
  zoomPercent.value = Math.round(graph.zoom() * 100);
}

function syncCanvasSize() {
  if (!graph || !canvasAreaRef.value) return;
  const { clientWidth, clientHeight } = canvasAreaRef.value;
  resizeGraph(graph, clientWidth, clientHeight);
}

onMounted(async () => {
  await nextTick();
  if (!canvasRef.value || !canvasAreaRef.value) return;

  // 先按外层容器尺寸初始化，避免 0x0
  const { clientWidth, clientHeight } = canvasAreaRef.value;
  if (clientWidth > 0) canvasRef.value.style.width = `${clientWidth}px`;
  if (clientHeight > 0) canvasRef.value.style.height = `${clientHeight}px`;

  graph = useGraph(canvasRef.value, { readonly: readonly.value });
  syncCanvasSize();

  if (minimapRef.value && !externalToolbar.value) {
    graph.use(new MiniMap({
      container: minimapRef.value,
      width: 160,
      height: 100,
      padding: 8,
    }));
  }

  // 观察外层稳定容器（属性面板展开/收起、日志开关都会触发）
  resizeObserver = new ResizeObserver(() => {
    syncCanvasSize();
  });
  resizeObserver.observe(canvasAreaRef.value);

  graph.on('node:selected', ({ node }) => { selectedNode.value = node; });
  graph.on('node:unselected', () => { selectedNode.value = null; });
  graph.on('blank:click', () => {
    selectedNode.value = null;
    closeSettingsDrawer();
  });

  if (!readonly.value) {
    graph.on('history:change', () => {
      if (graph) {
        canUndo.value = graph.canUndo();
        canRedo.value = graph.canRedo();
        markDirty();
      }
    });
  }

  graph.on('scale', () => updateZoomLabel());

  graph.on('cell:added', ({ cell }) => {
    markDirty();
    showEmptyHint.value = false;
    if (cell.isNode()) addLog('info', `${translateMessage('automation.auto.addNode_fba815')} ${(cell.getData() as any)?.label || cell.id}`);
    else if (cell.isEdge()) addLog('info', translateMessage('automation.auto.addConnection_3b70c8'));
  });
  graph.on('cell:removed', () => {
    markDirty();
    if (graph && graph.getCells().length === 0) showEmptyHint.value = true;
  });

  if (!readonly.value) {
    graph.bindKey(['del', 'backspace'], () => {
      const cells = graph?.getSelectedCells();
      if (cells && cells.length > 0) {
        cells.forEach(cell => cell.remove());
        addLog('info', `${translateMessage('common.action.delete')} ${cells.length} ${translateMessage('automation.auto.elements_b8a768')}`);
      }
    });

    eventDisposers.push(eventOn('node:plus-click', (data: PickerSource) => {
      pickerSource.value = data;
      pickerVisible.value = true;
    }));

    eventDisposers.push(eventOn('node:settings', (data: { node: Node }) => {
      if (!graph || !data.node) return;
      graph.select(data.node);
      openSettingsDrawer(data.node);
    }));

    eventDisposers.push(eventOn('node:rename', async (data: { node: Node }) => {
      if (!graph || !data.node) return;
      const nd = data.node.getData() || {};
      const current = nd.label || '';
      try {
        const { value } = await ElMessageBox.prompt(translateMessage('automation.auto.pleaseEnterTheNode_e5ed35'), translateMessage('automation.auto.modifyName_29e63a'), {
          confirmButtonText: translateMessage('common.action.confirm'),
          cancelButtonText: translateMessage('common.action.cancel'),
          inputValue: current,
          inputValidator: (v) => (!!v?.trim() ? true : translateMessage('automation.auto.nameCannotBeEmpty_ca8984')),
        });
        if (!value?.trim()) return;
        data.node.setData({ ...nd, label: value.trim() });
        markDirty();
        addLog('info', `${translateMessage('automation.auto.renamed_d29475')} ${value.trim()}`);
      } catch {
        /* cancelled */
      }
    }));

    eventDisposers.push(eventOn('node:edit-meta', (data: { node: Node; focus?: string }) => {
      if (!graph || !data.node) return;
      graph.select(data.node);
      openSettingsDrawer(data.node);
      addLog('info', `${translateMessage('automation.auto.editNode_1b2080')} ${(data.node.getData() as any)?.label || data.node.id}`);
    }));

    eventDisposers.push(eventOn('node:delete', (data: { node: Node }) => {
      data.node?.remove();
      addLog('info', translateMessage('automation.auto.deleteNode_ff37dc'));
    }));

    eventDisposers.push(eventOn('node:copy', (data: { node: Node }) => {
      if (!graph || !data.node) return;
      const pos = data.node.getPosition();
      const nodeData = data.node.getData() || {};
      const type = nodeData.nodeType;
      if (!type) return;
      addNodeToGraph(graph, type, pos.x + 40, pos.y + 40);
      addLog('info', translateMessage('automation.auto.copyNode_26ac0c'));
    }));
  }

  // 端口悬停显隐（参考 agentFlow）
  graph.on('node:mouseenter', ({ node }: { node: Node }) => {
    node.getPorts().forEach(p => {
      if (p.id) node.setPortProp(p.id, 'attrs/circle/style/visibility', 'visible');
    });
  });
  graph.on('node:mouseleave', ({ node }: { node: Node }) => {
    const edges = graph!.getConnectedEdges(node);
    node.getPorts().forEach(p => {
      if (!p.id) return;
      const connected = edges.some(e => e.getSourcePortId() === p.id || e.getTargetPortId() === p.id);
      node.setPortProp(p.id, 'attrs/circle/style/visibility', connected ? 'visible' : 'hidden');
      const color = connected ? '#5F95FF' : '#C2C8D5';
      node.setPortProp(p.id, 'attrs/circle/fill', color);
      node.setPortProp(p.id, 'attrs/circle/stroke', color);
    });
  });

  graph.on('edge:added', ({ edge }: { edge: Edge }) => {
    markDirty();
    applyFlowEdgeStyle(edge);
    [edge.getSourceCellId(), edge.getTargetCellId()].forEach((cid, i) => {
      const portId = i === 0 ? edge.getSourcePortId() : edge.getTargetPortId();
      if (!cid || !portId) return;
      const cell = graph!.getCellById(cid);
      if (cell?.isNode()) {
        (cell as Node).setPortProp(portId, 'attrs/circle/style/visibility', 'visible');
        (cell as Node).setPortProp(portId, 'attrs/circle/fill', '#5F95FF');
        (cell as Node).setPortProp(portId, 'attrs/circle/stroke', '#5F95FF');
      }
    });
  });
  graph.on('edge:removed', ({ edge }: { edge: Edge }) => {
    markDirty();
    [edge.getSourceCellId(), edge.getTargetCellId()].forEach((cid, i) => {
      const portId = i === 0 ? edge.getSourcePortId() : edge.getTargetPortId();
      if (!cid || !portId) return;
      const cell = graph!.getCellById(cid);
      if (cell?.isNode() && graph) {
        const node = cell as Node;
        const stillConnected = graph.getConnectedEdges(node).some(e =>
          (e.getSourcePortId() === portId || e.getTargetPortId() === portId) && e.id !== edge.id
        );
        if (!stillConnected) {
          node.setPortProp(portId, 'attrs/circle/fill', '#C2C8D5');
          node.setPortProp(portId, 'attrs/circle/stroke', '#C2C8D5');
          node.setPortProp(portId, 'attrs/circle/style/visibility', 'hidden');
        }
      }
    });
  });

  addLog('success', translateMessage('automation.auto.canvasInitializationCompleted_d091e9'));

  const versionId = resolveVersionId();
  if (versionId) {
    await loadVersionDesign(versionId);
  } else {
    const id = resolveDefinitionId();
    if (id) {
      await loadDefinition(id);
    }
  }
});

watch(
  () => [props.definitionId, props.versionId],
  async () => {
    if (!graph) return;
    const versionId = resolveVersionId();
    if (versionId) {
      if (designLoadedForId === `v:${versionId}`) return;
      await loadVersionDesign(versionId);
      return;
    }
    const id = resolveDefinitionId();
    if (!id || designLoadedForId === id) return;
    await loadDefinition(id);
  }
);

onUnmounted(() => {
  stopPoll();
  if (issueRefreshTimer) clearTimeout(issueRefreshTimer);
  resizeObserver?.disconnect();
  eventDisposers.splice(0).forEach((dispose) => dispose());
  graph?.dispose();
  graph = null;
  designLoadedForId = undefined;
});

function resolveVersionId() {
  if (props.versionId === undefined || props.versionId === null || props.versionId === '') {
    return undefined;
  }
  return String(props.versionId);
}

function applyDesignJson(designJson?: string | null) {
  hydrating = true;
  if (!designJson) {
    addLog('info', translateMessage('automation.auto.thereAreNoSaved_fac70c'));
    if (graph && !readonly.value) {
      const canvasHeight = canvasAreaRef.value?.clientHeight || 600;
      addNodeToGraph(graph, 'MANUAL_TRIGGER', 120, Math.max(120, canvasHeight / 2 - CARD_HEIGHT / 2));
      showEmptyHint.value = false;
      addLog('success', translateMessage('automation.auto.theStartNodeHas_877978'));
    }
    graph?.cleanHistory();
    hydrating = false;
    setDirty(!readonly.value);
    if (graph) emit('issues', collectFlowIssues(graph));
    return;
  }
  const data = typeof designJson === 'string' ? JSON.parse(designJson) : designJson;
  if (graph) {
    importDesignJson(graph, data);
    showEmptyHint.value = false;
    nextTick(() => {
      graph?.zoomToFit({ maxScale: 1, padding: 40 });
      graph?.cleanHistory();
      updateZoomLabel();
      hydrating = false;
      setDirty(false);
      if (graph) emit('issues', collectFlowIssues(graph));
    });
  }
  addLog('success', translateMessage('automation.auto.processDesignLoaded_6971ea'));
}

async function loadDefinition(id: string) {
  try {
    const res = await getDefinitionDesign(id);
    designLoadedForId = id;
    applyDesignJson(res.data?.designJson);
  } catch {
    addLog('error', translateMessage('automation.auto.loadingProcessDesignFailed_8a21ec'));
  }
}

async function loadVersionDesign(id: string) {
  try {
    const res = await getDesignJson(id);
    designLoadedForId = `v:${id}`;
    applyDesignJson(res.data?.designJson);
  } catch {
    addLog('error', translateMessage('automation.auto.failedToLoadHistorical_6562c2'));
  }
}

function onDrop(e: DragEvent) {
  if (readonly.value) return;
  handleDrop(e);
}

function onDragOver(e: DragEvent) {
  if (readonly.value || !e.dataTransfer) return;
  e.dataTransfer.dropEffect = 'copy';
}

function onCanvasContextMenu(e: MouseEvent) {
  if (readonly.value) return;
  handleCanvasContextMenu(e);
}

function handleAddNode(type: string, x: number, y: number) {
  if (!graph) return;
  try {
    addNodeToGraph(graph, type, x, y);
    addLog('success', `${translateMessage('automation.auto.addNode_fba815')} ${getNodeConfig(type)?.label || type}`);
  } catch (e: any) {
    addLog('error', `${translateMessage('automation.auto.failedToAddNode_37ca47')} ${e.message}`);
  }
}

function handleToolboxAdd(type: string, x: number, y: number) {
  handleAddNode(type, x, y);
}

function handleDrop(e: DragEvent) {
  if (!graph) return;
  const type = e.dataTransfer?.getData('application/x6-node-type') || e.dataTransfer?.getData('text/plain');
  if (!type) return;
  if (!getNodeConfig(type)) {
    addLog('error', `${translateMessage('automation.auto.unsupportedNodeTypes_31e4d3')} ${type}`);
    return;
  }
  // clientToLocal 会同时处理画布平移和缩放；限制坐标避免节点落在可视区域之外。
  const local = graph.clientToLocal(e.clientX, e.clientY);
  const x = Math.max(16, local.x - CARD_WIDTH / 2);
  const y = Math.max(16, local.y - CARD_HEIGHT / 2);
  handleAddNode(type, x, y);
}

function handlePickerSelect(type: string) {
  if (!graph) return;
  const src = pickerSource.value;
  const rawX = src.x ?? 300;
  const rawY = src.y ?? 100;

  if (src.sourceEdge) {
    const edge = src.sourceEdge;
    const sourceNode = edge.getSourceNode();
    const targetNode = edge.getTargetNode();
    const sourcePort = edge.getSourcePortId();
    const targetPort = edge.getTargetPortId();
    edge.remove();

    const newNode = addNodeToGraph(graph, type, rawX - CARD_WIDTH / 2, rawY - CARD_HEIGHT / 2);
    if (sourceNode) {
      alignNodeRight(sourceNode, newNode, 80);
    }
    const sourceType = sourceNode?.getData()?.nodeType || '';
    const e1 = graph.addEdge({
      source: { cell: sourceNode!.id, port: sourcePort || getDefaultSourcePort(sourceType) },
      target: { cell: newNode.id, port: 'left' },
      shape: 'automation-edge',
    });
    applyFlowEdgeStyle(e1);
    if (targetNode) {
      alignNodeRight(newNode, targetNode, 80);
      const targetType = targetNode.getData()?.nodeType || '';
      const e2 = graph.addEdge({
        source: { cell: newNode.id, port: getDefaultSourcePort(type) },
        target: { cell: targetNode.id, port: targetPort || getDefaultTargetPort(targetType) },
        shape: 'automation-edge',
      });
      applyFlowEdgeStyle(e2);
    }
    addLog('success', translateMessage('automation.auto.insertNodeIntoWire_f2af63'));
  } else if (src.sourceNode) {
    const sourceNode = src.sourceNode;
    const sourceType = sourceNode.getData()?.nodeType || '';
    const newNode = addNodeToGraph(graph, type, rawX, rawY - CARD_HEIGHT / 2);
    alignNodeRight(sourceNode, newNode, 80);

    // 分支节点：第二路分支向下排列
    if (type === 'CONDITION' || type === 'SWITCH') {
      const outs = graph.getOutgoingEdges(sourceNode) || [];
      if (outs.length >= 1) {
        const pos = newNode.getPosition();
        newNode.setPosition({ x: pos.x, y: pos.y + (outs.length > 1 ? 0 : 120) });
      }
    }

    const e = graph.addEdge({
      source: { cell: sourceNode.id, port: getDefaultSourcePort(sourceType) },
      target: { cell: newNode.id, port: 'left' },
      shape: 'automation-edge',
    });
    applyFlowEdgeStyle(e);
    addLog('success', `${translateMessage('automation.auto.addNode_fba815')} ${getNodeConfig(type)?.label || type}`);
  } else {
    handleAddNode(type, rawX - CARD_WIDTH / 2, rawY - CARD_HEIGHT / 2);
  }
}

function handleCanvasContextMenu(e: MouseEvent) {
  if (!graph) return;
  const local = graph.clientToLocal(e.clientX, e.clientY);
  pickerSource.value = { x: local.x, y: local.y };
  pickerVisible.value = true;
}

async function handleSave() {
  if (!graph) return;
  const id = resolveDefinitionId();
  if (!id) {
    ElMessage.warning(translateMessage('automation.designer.saveBasicWorkflowSettingsFirst'));
    return;
  }
  const designData = exportDesignJson(graph);
  try {
    await saveDefinitionDesign(id, JSON.stringify(designData));
    designLoadedForId = id;
    graph.cleanHistory();
    setDirty(false);
    emit('saved', designData);
    addLog('success', translateMessage('automation.designer.designSaved'));
    ElMessage.success(translateMessage('automation.designer.designSaved'));
  } catch {
    addLog('error', translateMessage('automation.auto.designSaveFailed_125a7f'));
  }
}

async function handleValidate(): Promise<FlowDesignIssue[]> {
  if (!graph) return [];
  const id = resolveDefinitionId();
  const designData = exportDesignJson(graph);
  const issues = collectFlowIssues(graph);
  emit('issues', issues);
  const blockingIssues = issues.filter((issue) => issue.level === 'error');
  if (blockingIssues.length > 0) {
    showLogs.value = true;
    blockingIssues.forEach((issue) => addLog('error', issue.title));
    ElMessage.warning(`${translateMessage('automation.auto.discover_523e40')} ${issues.length} ${translateMessage('automation.auto.processProblem_2f1a93')}`);
    return issues;
  }
  if (!id) {
    addLog('success', translateMessage('automation.auto.theFrontEndVerification_7dfbe8'));
    ElMessage.success(translateMessage('automation.designer.validationPassed'));
    return issues;
  }
  try {
    const response = await validateDefinitionDesign(id, JSON.stringify(designData));
    const serverIssues = mapServerValidationIssues(response.data);
    const mergedIssues = [...issues, ...serverIssues];
    emit('issues', mergedIssues);
    if (!response.data.valid) {
      showLogs.value = true;
      serverIssues.filter((issue) => issue.level === 'error').forEach((issue) => addLog('error', issue.title));
      ElMessage.warning(`${translateMessage('automation.auto.serverDiscovery_c5ce3a')} ${response.data.errors.length} ${translateMessage('automation.auto.errors_b39ad2')}`);
      return mergedIssues;
    }
    serverIssues.filter((issue) => issue.level === 'warning').forEach((issue) => addLog('info', issue.title));
    addLog('success', translateMessage('automation.auto.serverSideCompilationAnd_ac5d96'));
    ElMessage.success(mergedIssues.length ? `${translateMessage('automation.auto.verificationPassedExists_602f10')} ${mergedIssues.length} ${translateMessage('automation.auto.tips_a6fab6')}` : translateMessage('automation.designer.validationPassed'));
    return mergedIssues;
  } catch (e: any) {
    showLogs.value = true;
    const msg = e?.message || e?.msg || '校验失败';
    addLog('error', msg);
    issues.push({
      id: 'server-validation',
      level: 'error',
      title: translateMessage('automation.auto.serverSideCompilationVerification_f4a804'),
      description: msg,
    });
    emit('issues', issues);
    ElMessage.warning(translateMessage('automation.designer.validationFailedSeeLogs'));
  }
  return issues;
}

async function reloadDesign() {
  const id = resolveDefinitionId();
  if (!id) return;
  designLoadedForId = undefined;
  await loadDefinition(id);
}

async function handlePublish() {
  const id = resolveDefinitionId();
  if (!id) {
    ElMessage.warning(translateMessage('automation.designer.saveWorkflowDefinitionFirst'));
    return;
  }
  if (!graph) return;
  try {
    const issues = await handleValidate();
    if (issues.some((issue) => issue.level === 'error')) return;
    await ElMessageBox.confirm(translateMessage('automation.designer.publishingCreatesAnExecutableVersionContinue'), translateMessage('common.action.publishFlow'), {
      confirmButtonText: translateMessage('common.action.publish'),
      cancelButtonText: translateMessage('common.action.cancel'),
      type: 'warning',
    });
    const designData = exportDesignJson(graph);
    await saveDefinitionDesign(id, JSON.stringify(designData));
    await publishDefinition(id);
    designLoadedForId = id;
    graph.cleanHistory();
    setDirty(false);
    addLog('success', translateMessage('automation.auto.processPublishedLiteflowEl_d7bb6e'));
    ElMessage.success(translateMessage('common.message.published'));
    emit('published');
  } catch (e: any) {
    if (e === 'cancel' || e === 'close') return;
    addLog('error', e?.message || e?.msg || translateMessage('automation.auto.publishingFailed_7e7f5d'));
  }
}

function handleRun() {
  const id = resolveDefinitionId();
  if (!id) {
    ElMessage.warning(translateMessage('automation.designer.saveWorkflowDefinitionFirst'));
    return;
  }
  runDialogVisible.value = true;
}

type AiComposeStep = {
  type: string;
  label?: string;
  config?: Record<string, any>;
};

function applyAiComposeTemplate(prompt: string) {
  aiComposePrompt.value = prompt;
}

function hasPromptKeyword(text: string, words: string[]) {
  return words.some((word) => text.includes(word.toLowerCase()));
}

function buildAiComposeSteps(prompt: string): AiComposeStep[] {
  const text = prompt.toLowerCase();
  const steps: AiComposeStep[] = [];
  const hasWebhook = hasPromptKeyword(text, ['webhook', '接口', 'api', '回调']);
  const hasCron = hasPromptKeyword(text, ['定时', 'cron', '每天', '每小时', '周期']);
  const hasDevice = hasPromptKeyword(text, ['设备', '点位', '温度', 'plc', '传感器']);
  const hasData = hasPromptKeyword(text, ['数据', '表', '记录', '订单', '工单']);
  const hasCondition = hasPromptKeyword(text, ['判断', '条件', '如果', '分支', '风险', '阈值']);
  const hasKnowledge = hasPromptKeyword(text, ['知识库', '知识', 'rag', '检索', '规则', '文档']);
  const hasMcp = hasPromptKeyword(text, ['mcp', '工具', '插件']);
  const hasHttp = hasPromptKeyword(text, ['http', '告警', '通知', '回调', '第三方']);
  const hasApproval = hasPromptKeyword(text, ['审批', '审核', '人工']);
  const hasMemory = hasPromptKeyword(text, ['记忆', '上下文', '会话', '多轮']);
  const trigger: AiComposeStep = hasDevice
    ? {
      type: 'DEVICE_PROPERTY_TRIGGER',
      label: translateMessage('automation.auto.deviceEventTrigger_a17034'),
      config: { productCode: '${productCode}', pointCode: '${pointCode}', operator: '>', threshold: 0 },
    }
    : hasCron
      ? {
        type: 'CRON_TRIGGER',
        label: translateMessage('automation.common.scheduledTrigger'),
        config: { cronExpression: '0 0/5 * * * ?', timeZone: 'Asia/Shanghai' },
      }
      : hasWebhook
        ? {
          type: 'WEBHOOK_TRIGGER',
          label: translateMessage('automation.auto.webhookTrigger_fdc39e'),
          config: { path: '/webhook/ai-flow' },
        }
        : hasData
          ? {
            type: 'DATA_TRIGGER',
            label: translateMessage('automation.instance.dataTrigger'),
            config: { worksheetId: '${worksheetId}', eventType: 'INSERT' },
          }
          : {
            type: 'MANUAL_TRIGGER',
            label: translateMessage('automation.instance.manualTrigger'),
            config: { description: translateMessage('automation.auto.manuallyStartTheAi_91f528') },
          };
  steps.push(trigger);

  if (hasCondition) {
    steps.push({
      type: 'CONDITION',
      label: hasDevice ? translateMessage('automation.auto.thresholdJudgment_af8d1a') : translateMessage('automation.nodeExecution.condition'),
      config: { expression: hasDevice ? '${value} > ${threshold}' : '${riskLevel} == "HIGH"', alias: '', description: translateMessage('automation.auto.continueExecutionAfterConditions_6be69d') },
    });
  }
  if (hasKnowledge) {
    steps.push({
      type: 'AI_KNOWLEDGE_RETRIEVE',
      label: translateMessage('automation.auto.searchKnowledgeBase_888fe8'),
      config: { knowledgeIds: [], queryExpression: '${input}', topK: 4, similarity: 0.76, outputVar: 'knowledgeContext' },
    });
  }
  steps.push({
    type: 'AI_PROMPT_TEMPLATE',
    label: translateMessage('automation.auto.organizationPromptWords_8b3375'),
    config: {
      systemPrompt: '你是企业流程自动化助手，请基于业务上下文输出结构化结果。',
      userPrompt: hasKnowledge
        ? '业务输入：${input}\n知识库上下文：${knowledgeContext}\n请给出处理结论。'
        : '业务输入：${input}\n请给出处理结论。',
      variables: [{ field: 'input', description: translateMessage('automation.auto.processInput_eab5a8'), required: true }],
      outputVar: 'prompt',
    },
  });
  steps.push({
    type: 'AI_LLM_CHAT',
    label: translateMessage('automation.auto.largeModelGeneration_648e92'),
    config: { modelId: '', modelName: '', promptVar: 'prompt', temperature: 0.7, maxTokens: 2048, stream: false, outputVar: 'aiResponse' },
  });
  if (hasMcp) {
    steps.push({
      type: 'AI_MCP_TOOL',
      label: translateMessage('automation.auto.callMcpTool_1355e1'),
      config: { mcpId: '', toolName: '', arguments: { input: '${aiResponse.content}' }, outputVar: 'toolResult' },
    });
  }
  if (hasApproval) {
    steps.push({
      type: 'APPROVAL_START',
      label: translateMessage('automation.auto.initiateManualApproval_0839e5'),
      config: { flowCode: '', businessKey: '${businessKey}', variables: { aiResult: '${aiResponse.content}' } },
    });
    steps.push({
      type: 'APPROVAL_WAIT',
      label: translateMessage('automation.auto.waitingForApprovalResult_c69003'),
      config: { approvalInstanceId: '${approvalInstanceId}', timeout: 604800 },
    });
  }
  if (hasHttp) {
    steps.push({
      type: 'HTTP_CALL',
      label: hasDevice ? translateMessage('automation.auto.sendAbnormalAlarm_4fe188') : translateMessage('automation.auto.sendResultNotification_bdd392'),
      config: {
        method: 'POST',
        url: '',
        contentType: 'application/json',
        headers: {},
        queryParams: {},
        bodyType: 'json',
        body: '{\n  "content": "${aiResponse.content}"\n}',
        timeoutMs: 30000,
        successCodes: '200,201,204',
        responseType: 'json',
        outputVar: 'notifyResult',
      },
    });
  }
  if (hasMemory) {
    steps.push({
      type: 'AI_MEMORY',
      label: translateMessage('automation.auto.writeContext_bbdec7'),
      config: { memoryKey: '${sessionId}', writeMode: 'APPEND', contentExpression: '${aiResponse.content}', outputVar: 'memory' },
    });
  }
  steps.push({
    type: 'AI_RESPONSE',
    label: translateMessage('automation.auto.returnAiResults_85e9fd'),
    config: { responseTemplate: '${aiResponse.content}', includeSources: hasKnowledge, outputVar: 'response' },
  });
  steps.push({ type: 'END', label: translateMessage('automation.auto.endOfProcess_f34562'), config: {} });
  return steps;
}

async function handleAiCompose() {
  if (!graph) return;
  const prompt = aiComposePrompt.value.trim();
  if (!prompt) {
    ElMessage.warning(translateMessage('automation.designer.describeWorkflowRequirements'));
    return;
  }
  if (graph.getCells().length > 0) {
    try {
      await ElMessageBox.confirm(translateMessage('automation.designer.generatingADraftReplacesTheCurrentCanvasContinue'), translateMessage('common.label.aiWorkflow'), {
        confirmButtonText: translateMessage('common.action.continueAction'),
        cancelButtonText: translateMessage('common.action.cancel'),
        type: 'warning',
      });
    } catch {
      return;
    }
  }

  aiComposing.value = true;
  try {
    const steps = buildAiComposeSteps(prompt);
    graph.clearCells();
    const startX = 120;
    const startY = 220;
    const gap = 100;
    const nodes = steps.map((step, index) => {
      const x = startX + index * (CARD_WIDTH + gap);
      const y = startY;
      const node = addNodeToGraph(graph!, step.type, x, y);
      const data = node.getData() || {};
      node.setData({
        ...data,
        label: step.label || data.label,
        config: { ...(data.config || {}), ...(step.config || {}) },
      });
      return node;
    });
    nodes.forEach((node, index) => {
      if (index === 0) return;
      alignNodeRight(nodes[index - 1], node, gap);
      const prevType = nodes[index - 1].getData()?.nodeType || '';
      const edge = graph!.addEdge({
        shape: 'automation-edge',
        source: { cell: nodes[index - 1].id, port: getDefaultSourcePort(prevType) },
        target: { cell: node.id, port: 'left' },
      });
      applyFlowEdgeStyle(edge);
    });
    graph.zoomToFit({ maxScale: 1, padding: 40 });
    updateZoomLabel();
    showEmptyHint.value = false;
    aiComposeDialogVisible.value = false;
    addLog('success', `${translateMessage('automation.auto.aiProcessDraftHas_958803')}${steps.length} ${translateMessage('automation.auto.nodes_df2dd9')}`);
    ElMessage.success(translateMessage('automation.designer.aiWorkflowDraftGenerated'));
  } finally {
    aiComposing.value = false;
  }
}

async function confirmRun() {
  const id = resolveDefinitionId();
  if (!id || !graph) return;
  let variables: Record<string, any> = {};
  try {
    variables = runVariablesText.value?.trim() ? JSON.parse(runVariablesText.value) : {};
  } catch {
    ElMessage.error(translateMessage('automation.designer.inputVariablesMustFormAValidJsonObject'));
    return;
  }
  running.value = true;
  try {
    // 执行前保存并确保已发布版本存在；若发布失败仍尝试用已有版本
    const designData = exportDesignJson(graph);
    await saveDefinitionDesign(id, JSON.stringify(designData));
    try {
      await publishDefinition(id);
    } catch {
      // 可能已有发布版本
    }
    clearNodeRuntimeStatus(graph);
    const res = await startInstance({ definitionId: id, variables, triggerType: 'MANUAL_TRIGGER' });
    const instanceId = (res as any).data ?? res;
    runningInstanceId.value = instanceId;
    runningInstanceStatus.value = 'RUNNING';
    addLog('success', `${translateMessage('automation.auto.instanceLaunched_5238fc')} ${instanceId}`);
    ElMessage.success(translateMessage('automation.designer.executionStarted'));
    startPoll(instanceId);
  } catch (e: any) {
    addLog('error', e?.message || e?.msg || translateMessage('automation.designer.executionFailed'));
    ElMessage.error(translateMessage('automation.designer.executionFailed'));
  } finally {
    running.value = false;
  }
}

function startPoll(instanceId: string | number) {
  stopPoll();
  const tick = async () => {
    if (!graph) return;
    try {
      const res = await getInstanceNodes(instanceId);
      const trace = res.data;
      runningInstanceStatus.value = trace?.status || '';
      clearNodeRuntimeStatus(graph);
      (trace?.nodes || []).forEach((n) => {
        applyNodeRuntimeStatus(graph!, n.nodeId, n.status);
      });
      if (trace?.status && !['CREATED', 'RUNNING', 'WAITING'].includes(trace.status)) {
        stopPoll();
        addLog(trace.status === 'SUCCESS' ? 'success' : 'error', `${translateMessage('automation.auto.endOfInstance_76fead')} ${trace.status}`);
        if (trace.errorMessage) addLog('error', trace.errorMessage);
      }
    } catch {
      // ignore transient
    }
  };
  tick();
  pollTimer = setInterval(tick, 1000);
}

function stopPoll() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

function handleUndo() { graph?.undo(); }
function handleRedo() { graph?.redo(); }
function handleZoomOut() { graph?.zoom(-0.1); updateZoomLabel(); }
function handleZoomIn() { graph?.zoom(0.1); updateZoomLabel(); }
function handleZoomReset() {
  if (!graph) return;
  graph.zoomTo(1);
  updateZoomLabel();
}
function handleZoomToFit() { graph?.zoomToFit({ maxScale: 1, padding: 40 }); updateZoomLabel(); }

function handleExport() {
  if (!graph) return;
  const data = exportDesignJson(graph);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `flow-design-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  addLog('success', translateMessage('automation.auto.designExported_bda889'));
}

function handleImport(file: File): boolean {
  if (!graph) return false;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      importDesignJson(graph!, JSON.parse(e.target?.result as string));
      showEmptyHint.value = false;
      addLog('success', translateMessage('automation.auto.designImported_1644e2'));
    } catch {
      addLog('error', translateMessage('automation.auto.importFileFormatError_c62d46'));
    }
  };
  reader.readAsText(file);
  return false;
}

function handleUpdateConfig(config: Record<string, any>) {
  const node = settingsNode.value || selectedNode.value;
  if (!node || !graph) return;
  const data = node.getData() || {};
  data.config = { ...data.config, ...config };
  if (config.name) data.label = config.name;
  node.setData(data);
  syncBranchPorts(node);
  markDirty();
  addLog('info', `${translateMessage('automation.auto.updateNodeConfiguration_3e1a99')} ${data.label || node.id}`);
}

function focusNode(nodeId: string) {
  if (!graph) return;
  const cell = graph.getCellById(nodeId);
  if (!cell?.isNode()) return;
  graph.cleanSelection();
  graph.select(cell);
  graph.centerCell(cell);
  openSettingsDrawer(cell as Node);
}

defineExpose({
  save: handleSave,
  validate: handleValidate,
  publish: handlePublish,
  run: handleRun,
  exportJson: handleExport,
  zoomToFit: handleZoomToFit,
  zoomReset: handleZoomReset,
  focusNode,
  reload: reloadDesign,
  isDirty: () => dirty.value,
});
</script>

<style scoped>
.designer-root {
  height: 100%;
  position: relative;
  overflow: hidden;
  background: #f5f6f7;
}
.designer-root.is-readonly .canvas-panel {
  border-left: none;
}
.designer-layout {
  display: flex;
  height: 100%;
  overflow: hidden;
}

/* ---- Stencil ---- */
.stencil-panel {
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #dfe3e8;
  background: #fff;
  z-index: 5;
}
.stencil-header {
  height: 44px;
  display: flex;
  align-items: center;
  padding: 0 12px 0 16px;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
  gap: 8px;
}
.stencil-title {
  font-size: 14px;
  font-weight: 600;
  color: #141414;
  flex: 1;
}
.stencil-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #8c8c8c;
  cursor: pointer;
}
.stencil-close:hover {
  background: #f5f5f5;
  color: #141414;
}

/* ---- Canvas ---- */
.canvas-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  min-width: 0;
  background: #f5f6f7;
}
.stencil-toggle {
  position: absolute;
  top: 14px;
  left: 16px;
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  background: #fff;
  color: #4e5969;
  font-size: 13px;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}
.stencil-toggle:hover,
.stencil-toggle.active {
  color: #1677ff;
  border-color: #91caff;
  background: #f0f7ff;
}
.toolbar {
  position: absolute;
  top: 10px;
  right: 62px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0;
  border: none;
  background: transparent;
  flex-shrink: 0;
}
.toolbar-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.toolbar :deep(.el-button) {
  height: 32px;
  border-radius: 4px;
  padding: 0 14px;
  font-size: 13px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.toolbar-divider {
  display: none;
}
.toolbar-spacer {
  flex: 1;
}
.tool-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  color: #4e5969;
  cursor: pointer;
  transition: all 0.15s;
}
.tool-icon-btn:hover:not(:disabled) {
  background: #f0f5ff;
  color: #5f95ff;
}
.tool-icon-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.tool-icon-btn.active {
  background: #f0f5ff;
  color: #5f95ff;
}
.zoom-label {
  font-size: 12px;
  color: #8c8c8c;
  min-width: 40px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.canvas-area {
  flex: 1;
  overflow: hidden;
  position: relative;
  min-height: 0;
  min-width: 0;
}
.canvas-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.designer-minimap {
  position: absolute;
  right: 12px;
  bottom: 12px;
  width: 160px;
  height: 100px;
  border: 1px solid #e5e6e8;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  z-index: 10;
  overflow: hidden;
  pointer-events: auto;
}
.canvas-empty-hint {
  position: absolute;
  top: 45%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
  z-index: 5;
}
.empty-title {
  font-size: 14px;
  font-weight: 500;
  color: #8c8c8c;
  margin: 0;
}
.empty-desc {
  font-size: 12px;
  color: #c2c8d5;
  margin: 0;
}

/* ---- Canvas controls (Jeecg style) ---- */
.canvas-controls-bar {
  position: absolute;
  bottom: 16px;
  left: 20px;
  z-index: 12;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 2px;
  padding: 4px 6px;
  background: #fff;
  border: 1px solid #e8eaed;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.08);
}
.canvas-ctrl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #595959;
  cursor: pointer;
  padding: 0;
  transition: background 0.15s, color 0.15s;
}
.canvas-ctrl-btn:hover:not(:disabled) {
  background: #f5f5f5;
  color: #262626;
}
.canvas-ctrl-btn:disabled {
  color: #d9d9d9;
  cursor: not-allowed;
}
.canvas-ctrl-btn .ctrl-icon {
  display: block;
}
.canvas-ctrl-divider {
  width: 1px;
  height: 20px;
  background: #e8eaed;
  margin: 0 4px;
  flex: 0 0 auto;
}

/* ---- Bottom logs ---- */
.bottom-panel {
  height: 140px;
  flex-shrink: 0;
  border-top: 1px solid #e8eaed;
  background: #fff;
  overflow: hidden;
  z-index: 8;
}
.slide-up-enter-active,
.slide-up-leave-active {
  transition: height 0.2s ease, opacity 0.2s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  height: 0;
  opacity: 0;
}

.ai-compose {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ai-template-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ai-template-btn {
  height: 30px;
  padding: 0 12px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  background: #fff;
  color: #4e5969;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}
.ai-template-btn:hover {
  border-color: #2f6fed;
  color: #2f6fed;
  background: #f4f8ff;
}
</style>

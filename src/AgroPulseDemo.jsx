import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  LayoutDashboard, Boxes, Zap, Bot, Bell, ChevronLeft, ChevronRight,
  RotateCcw, Sun, BatteryCharging, Thermometer, Wind, Droplets,
  Flame, TrendingDown, X, Radio, CloudSnow, Lock, Mail, Leaf, LogOut,
  Loader2, Snowflake,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip,
} from "recharts";

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */
const C = {
  bg: "#0A100D",
  surface: "#111B16",
  surface2: "#16221C",
  surface3: "#1C2A23",
  border: "rgba(255,255,255,0.08)",
  text: "#EAF3EE",
  dim: "#7E9A8C",
  dim2: "#587266",
  primary: "#1FBE86",
  primaryGlow: "#57F0B4",
  amber: "#F0A83B",
  coral: "#E4574A",
  ice: "#58C4E6",
};

const FONT_DISPLAY = "'Space Grotesk', 'Inter', sans-serif";
const FONT_BODY = "'Inter', sans-serif";
const FONT_MONO = "'IBM Plex Mono', monospace";

/* ------------------------------------------------------------------ */
/* i18n — English is the primary language                              */
/* ------------------------------------------------------------------ */
const TRANSLATIONS = {
  en: {
    // Login
    loginTitle: "Cluster Operator",
    loginCluster: "Agro Cluster “Green Valley”",
    loginMeta: "Plot 12A · 142 sensors · Zone E",
    email: "Email",
    password: "Password",
    loginBtn: "Enter Cluster",
    loginHint: "demo operator access · read-only mode",
    loginSteps: [
      "Verifying credentials…",
      "Connecting to IoT gateway…",
      "Syncing 142 sensors…",
      "Loading cluster state…",
    ],
    langSwitch: "RU",

    // Presenter panel
    demoTitle: "AgroPulse · Jury Demo",
    stageLabel: "Stage",
    of: "of",
    next: "Next",
    logout: "Log out",
    reset: "Reset scenario",

    // Pipeline
    pipeline: [
      { key: "sensors", label: "Sensors" },
      { key: "data", label: "Data" },
      { key: "analytics", label: "Analytics" },
      { key: "prediction", label: "Forecast" },
      { key: "decision", label: "AI\nDecision" },
      { key: "control", label: "Equipment\nControl" },
      { key: "optimization", label: "Optimization" },
    ],

    // Stages (closed-loop narrative)
    stages: [
      {
        caption: "Cluster running in normal mode",
        narration: "12 greenhouses + 4 cold stores in balance. Solar covers base load. Closed-loop heat pumps transfer energy between heating and cooling sides.",
      },
      {
        caption: "Thermal storage charging from excess heat",
        narration: "Heat rejected by cold stores is captured and stored. Thermal accumulator is charging for later use on the greenhouse side.",
      },
      {
        caption: "Forecast received: −5 °C in 6 hours",
        narration: "AI matches the weather forecast with thermal inertia of greenhouses and cold stores.",
      },
      {
        caption: "AI predicts rising heat demand in Greenhouse #07",
        narration: "Temperature in Greenhouse #07 starts drifting from target while cold-store cooling load is expected to drop.",
      },
      {
        caption: "AI issues recommendation and raises alert",
        narration: "Threshold exceeded. System proposes to discharge thermal storage instead of increasing heat-pump power.",
      },
      {
        caption: "Thermal storage discharges — heat pump power stays flat",
        narration: "Stored heat is redirected to Greenhouse #07. Cooling side needs less power → overall electricity demand does not rise.",
      },
      {
        caption: "Temperature restored, extra electricity avoided",
        narration: "Target climate held by balancing both sides of the closed loop. No extra heat-pump power, no gas peak.",
      },
    ],

    // Tabs
    tabs: {
      dashboard: "Overview",
      objects: "Objects",
      energy: "Energy",
      ai: "AI",
      alerts: "Alerts",
    },

    // Status
    status: { normal: "Normal", warning: "Attention", critical: "Critical" },

    // Dashboard
    clusterTitle: "Agro Cluster",
    clusterMeta: "12 greenhouses · 4 cold stores · 18 pumps · 6 thermal storages",
    weatherBanner: "Forecast: −5 °C drop within 6 hours",
    solarGen: "Solar generation",
    consumption: "Consumption",
    thermalStorage: "Thermal storage",
    activeAlerts: "Active alerts",
    requireAttention: "require attention",
    preventedOverspend: "PREVENTED OVERSPEND",
    aiSummaryLabel: "AI Summary",
    openGh07: "Open Greenhouse #07 →",

    // Objects
    greenhousesTitle: "Greenhouses",
    coldStoresTitle: "Cold Stores",
    crops: {
      tomatoes: "Tomatoes",
      cucumbers: "Cucumbers",
      peppers: "Peppers",
      strawberries: "Strawberries",
    },

    // Greenhouse detail
    factVsTarget: "Actual vs Target",
    temperature: "Temperature",
    humidity: "Humidity",
    equipment: "Equipment",
    heatPump: "Heat Pump #4",
    heatPumpStatus: {
      normal: "On · steady",
      active: "On · steady (no power increase)",
    },
    ventilation: "Ventilation",
    thermalStorageRow: "Thermal storage",
    thermalDir: {
      charging: "Charging",
      hold: "Standby",
      discharging: "Discharging → GH",
    },

    // Energy
    energyTitle: "Generation → Storage → Consumption",
    sources: "Sources",
    sun: "Solar",
    grid: "Grid",
    thermalLabel: "Thermal storage",
    discharging: "▼ discharging",
    charging: "▲ charging",
    standby: "standby",
    totalConsumption: "kW total",
    closedLoopNote: "Closed loop: heat rejected by cold stores is reused for greenhouses via thermal storage.",

    // AI
    aiTitle: "AI Control Center",
    situation: "Situation",
    prediction: "Forecast",
    recommendedAction: "Recommended action",
    expectedResult: "Expected result",
    estimatedSaving: "Estimated saving",
    statusLabels: {
      proposed: "proposed",
      inProgress: "in progress",
      completed: "completed",
    },
    noRecommendations: "No active recommendations — all objects within targets.",
    askAi: "Ask AI",
    aiPlaceholder: "Type a question…",
    aiSend: "Send",
    aiThinking: "Analyzing cluster data…",
    chatPrompts: [
      {
        q: "What is happening right now?",
        a: (s) =>
          s >= 6
            ? "Episode in Greenhouse #07 resolved. Temperature restored to 22.8 °C (target 23 °C). Heat-pump power stayed constant; thermal storage covered the peak. Cold-store side load decreased in parallel."
            : s >= 4
            ? "Greenhouse #07 is cooling faster than normal due to the incoming cold front. AI recommends discharging thermal storage instead of raising heat-pump power. Cold stores simultaneously need less cooling power."
            : "All objects operating normally. Closed-loop balance between heating and cooling sides is stable.",
      },
      {
        q: "Why is Greenhouse #07 cooling?",
        a: (s) =>
          s >= 3
            ? "Weather forecast shows a −5 °C drop in the next 6 hours. Greenhouse #07 has lower thermal inertia than the cluster average, so it reacts first. At the same time the cold-store cooling demand is expected to fall."
            : "No deviation recorded in Greenhouse #07 at the moment.",
      },
      {
        q: "How much energy did we save?",
        a: (s) =>
          s >= 6
            ? "By discharging thermal storage and leveraging the reduced cooling load on the cold-store side, the system avoided ≈42 kWh of extra electricity that would have been required if heat-pump power had been increased."
            : "Saving calculation will appear after the current episode finishes — recommendation is still being executed.",
      },
    ],

    // Alerts
    alertsTitle: "Alerts",
    severity: {
      high: "attention",
      resolved: "resolved",
      information: "info",
    },
    alertMessages: {
      maintenance: "Scheduled maintenance of Cold Store Unit #2 planned for tomorrow.",
      gh07: (temp) =>
        `Greenhouse #07: temperature falling faster than normal (${temp.toFixed(1)} °C, target 23 °C). Further drop expected.`,
    },

    // Footer
    demoFooter: "Demo mode · data simulated for the AgroPulse specification scenario",

    // Control center texts
    cc: {
      situation: (temp) =>
        `Temperature in Greenhouse #07 is dropping faster than normal: ${temp.toFixed(1)} °C vs target 23 °C.`,
      prediction:
        "Without intervention, overnight temperature will fall below the acceptable limit while external temperature drops.",
      action:
        "Discharge thermal storage into Greenhouse #07. Do not increase heat-pump power. Cold-store side simultaneously requires less cooling capacity.",
      expected:
        "Target climate restored by balancing both sides of the closed loop — no extra electricity for the heat pump.",
      saving: "≈42 kWh",
    },

    // AI summaries
    aiSummaries: {
      resolved:
        "Episode in Greenhouse #07 closed: temperature restored by thermal-storage discharge. Heat-pump power remained unchanged. ≈42 kWh of extra electricity avoided.",
      warning:
        "Greenhouse #07 temperature declining. Recommendation: discharge thermal storage instead of raising heat-pump power. Cold-store cooling load is decreasing in parallel.",
      forecast:
        "Cold-front forecast received. AI is tracking thermal inertia on both heating and cooling sides of the closed loop.",
      normal:
        "All objects within targets. Closed-loop heat/cold balance is stable.",
    },
  },

  ru: {
    // Login
    loginTitle: "Оператор кластера",
    loginCluster: "Агрокластер «Зелёная Долина»",
    loginMeta: "Участок 12А · 142 датчика · зона E",
    email: "Email",
    password: "Пароль",
    loginBtn: "Войти в кластер",
    loginHint: "демо-доступ оператора · режим только для чтения",
    loginSteps: [
      "Проверка учётных данных…",
      "Подключение к шлюзу IoT…",
      "Синхронизация 142 датчиков…",
      "Загрузка состояния кластера…",
    ],
    langSwitch: "EN",

    // Presenter panel
    demoTitle: "AgroPulse · Демо для жюри",
    stageLabel: "Этап",
    of: "/",
    next: "Далее",
    logout: "Выйти",
    reset: "Сбросить сценарий",

    // Pipeline
    pipeline: [
      { key: "sensors", label: "Датчики" },
      { key: "data", label: "Данные" },
      { key: "analytics", label: "Аналитика" },
      { key: "prediction", label: "Прогноз" },
      { key: "decision", label: "Решение\nAI" },
      { key: "control", label: "Управление\nоборудованием" },
      { key: "optimization", label: "Оптимизация" },
    ],

    // Stages
    stages: [
      {
        caption: "Кластер работает в штатном режиме",
        narration: "12 теплиц + 4 холодных склада в балансе. Солнечная генерация покрывает базовую нагрузку. Замкнутые тепловые насосы переносят энергию между сторонами нагрева и охлаждения.",
      },
      {
        caption: "Термонакопитель заряжается избыточным теплом",
        narration: "Тепло, отводимое от холодных складов, улавливается и запасается. Термоаккумулятор заряжается для последующего использования на стороне теплиц.",
      },
      {
        caption: "Пришёл прогноз: похолодание −5 °C через 6 часов",
        narration: "AI сопоставляет метеопрогноз с тепловой инерцией теплиц и холодных складов.",
      },
      {
        caption: "AI прогнозирует рост тепловой нагрузки в Теплице №07",
        narration: "Температура в Теплице №07 начинает отклоняться от целевой, при этом нагрузка на охлаждение складов ожидается сниженной.",
      },
      {
        caption: "AI формирует рекомендацию и поднимает алерт",
        narration: "Порог превышен. Система предлагает разрядить термонакопитель вместо увеличения мощности теплового насоса.",
      },
      {
        caption: "Термонакопитель разряжается — мощность насоса не растёт",
        narration: "Запасённое тепло направляется в Теплицу №07. Сторона охлаждения требует меньше мощности → общее потребление электричества не растёт.",
      },
      {
        caption: "Температура восстановлена, лишнее электричество не потрачено",
        narration: "Целевой микроклимат удержан балансом обеих сторон замкнутого контура. Без роста мощности насоса и без пика газа.",
      },
    ],

    // Tabs
    tabs: {
      dashboard: "Обзор",
      objects: "Объекты",
      energy: "Энергия",
      ai: "AI",
      alerts: "Алерты",
    },

    // Status
    status: { normal: "Норма", warning: "Внимание", critical: "Критично" },

    // Dashboard
    clusterTitle: "Агрокластер",
    clusterMeta: "12 теплиц · 4 холод. склада · 18 насосов · 6 накопителей",
    weatherBanner: "Прогноз: похолодание −5 °C в течение 6 часов",
    solarGen: "Солнечная генерация",
    consumption: "Потребление",
    thermalStorage: "Термонакопитель",
    activeAlerts: "Активные алерты",
    requireAttention: "требуют внимания",
    preventedOverspend: "ПРЕДОТВРАЩЁННЫЙ ПЕРЕРАСХОД",
    aiSummaryLabel: "Сводка AI",
    openGh07: "Открыть Теплицу №07 →",

    // Objects
    greenhousesTitle: "Теплицы",
    coldStoresTitle: "Холодные склады",
    crops: {
      tomatoes: "Томаты",
      cucumbers: "Огурцы",
      peppers: "Перец",
      strawberries: "Клубника",
    },

    // Greenhouse detail
    factVsTarget: "Факт vs Цель",
    temperature: "Температура",
    humidity: "Влажность",
    equipment: "Оборудование",
    heatPump: "Тепловой насос №4",
    heatPumpStatus: {
      normal: "Вкл · стабильно",
      active: "Вкл · стабильно (мощность не увеличена)",
    },
    ventilation: "Вентиляция",
    thermalStorageRow: "Термонакопитель",
    thermalDir: {
      charging: "Зарядка",
      hold: "Резерв",
      discharging: "Разрядка → теплица",
    },

    // Energy
    energyTitle: "Генерация → Накопление → Потребление",
    sources: "Источники",
    sun: "Солнце",
    grid: "Сеть",
    thermalLabel: "Термонакопитель",
    discharging: "▼ разрядка",
    charging: "▲ зарядка",
    standby: "резерв",
    totalConsumption: "кВт всего",
    closedLoopNote: "Замкнутый контур: тепло, отводимое от холодных складов, повторно используется для теплиц через термонакопитель.",

    // AI
    aiTitle: "AI Control Center",
    situation: "Ситуация",
    prediction: "Прогноз",
    recommendedAction: "Рекомендуемое действие",
    expectedResult: "Ожидаемый результат",
    estimatedSaving: "Оценка экономии",
    statusLabels: {
      proposed: "предложено",
      inProgress: "выполняется",
      completed: "выполнено",
    },
    noRecommendations: "Нет активных рекомендаций — все объекты в норме.",
    askAi: "Спросить AI",
    aiPlaceholder: "Введите вопрос…",
    aiSend: "Отправить",
    aiThinking: "Анализ данных кластера…",
    chatPrompts: [
      {
        q: "Что сейчас происходит?",
        a: (s) =>
          s >= 6
            ? "Эпизод в Теплице №07 закрыт. Температура восстановлена до 22.8 °C (цель 23 °C). Мощность теплового насоса осталась прежней; пик закрыл термонакопитель. Параллельно снизилась нагрузка на сторону охлаждения."
            : s >= 4
            ? "В Теплице №07 температура снижается быстрее нормы на фоне похолодания. AI рекомендует разрядить термонакопитель вместо увеличения мощности насоса. Одновременно холодным складам требуется меньше мощности на охлаждение."
            : "Все объекты работают в штатном режиме. Баланс замкнутого контура нагрев/охлаждение стабилен.",
      },
      {
        q: "Почему теплица №07 охлаждается?",
        a: (s) =>
          s >= 3
            ? "Прогноз показывает похолодание на 5 °C в течение 6 часов. Тепловая инерция Теплицы №07 ниже средней по кластеру, поэтому она реагирует первой. Одновременно ожидается снижение нагрузки на охлаждение складов."
            : "На текущий момент отклонений в Теплице №07 не зафиксировано.",
      },
      {
        q: "Сколько энергии мы сэкономили?",
        a: (s) =>
          s >= 6
            ? "За счёт разрядки термонакопителя и снижения нагрузки на сторону охлаждения система избежала ≈42 кВт·ч дополнительного электричества, которое потребовалось бы при увеличении мощности теплового насоса."
            : "Расчёт экономии появится после завершения текущего эпизода — рекомендация ещё выполняется.",
      },
    ],

    // Alerts
    alertsTitle: "Алерты",
    severity: {
      high: "внимание",
      resolved: "устранено",
      information: "информация",
    },
    alertMessages: {
      maintenance: "Плановое обслуживание Холодильной установки №2 запланировано на завтра.",
      gh07: (temp) =>
        `Теплица №07: температура снижается быстрее нормы (${temp.toFixed(1)} °C, цель 23 °C). Прогнозируется дальнейшее похолодание.`,
    },

    // Footer
    demoFooter: "Демо-режим · данные симулированы для презентации сценария из спецификации AgroPulse",

    // Control center
    cc: {
      situation: (temp) =>
        `Температура в Теплице №07 снижается быстрее нормы: ${temp.toFixed(1)} °C при целевых 23 °C.`,
      prediction:
        "Без вмешательства к ночи температура опустится ниже допустимого предела на фоне похолодания снаружи.",
      action:
        "Разрядить термонакопитель в Теплицу №07. Не увеличивать мощность теплового насоса. Сторона холодных складов одновременно требует меньшей мощности на охлаждение.",
      expected:
        "Целевой микроклимат восстановится балансом обеих сторон замкнутого контура — без дополнительного электричества на насос.",
      saving: "≈42 кВт·ч",
    },

    // AI summaries
    aiSummaries: {
      resolved:
        "Эпизод в Теплице №07 закрыт: температура восстановлена разрядкой термонакопителя. Мощность теплового насоса не менялась. Предотвращено ≈42 кВт·ч лишнего электричества.",
      warning:
        "В Теплице №07 наблюдается снижение температуры. Рекомендация: разрядить термонакопитель вместо увеличения мощности насоса. Параллельно снижается нагрузка на охлаждение складов.",
      forecast:
        "Получен прогноз похолодания. AI отслеживает тепловую инерцию обеих сторон замкнутого контура нагрев/охлаждение.",
      normal:
        "Все объекты в норме. Баланс замкнутого контура тепло/холод стабилен.",
    },
  },
};

/* ------------------------------------------------------------------ */
/* Scenario data                                                       */
/* ------------------------------------------------------------------ */
const TEMP_TRACE = [23.0, 22.9, 22.7, 22.3, 21.8, 21.1, 20.6, 20.9, 21.6, 22.2, 22.6, 22.8];
const TARGET_TEMP = 23.0;
const REVEAL_BY_STAGE = [1, 2, 4, 6, 8, 10, 12];
const MAX_STAGE = 6;

const BASE_GREENHOUSES = [
  { id: "gh01", nameKey: "gh01", cropKey: "tomatoes", temp: 22.6, humidity: 64, status: "normal" },
  { id: "gh02", nameKey: "gh02", cropKey: "cucumbers", temp: 23.1, humidity: 67, status: "normal" },
  { id: "gh03", nameKey: "gh03", cropKey: "peppers", temp: 22.9, humidity: 61, status: "normal" },
  { id: "gh04", nameKey: "gh04", cropKey: "tomatoes", temp: 23.3, humidity: 66, status: "normal" },
  { id: "gh05", nameKey: "gh05", cropKey: "strawberries", temp: 21.9, humidity: 70, status: "normal" },
  { id: "gh06", nameKey: "gh06", cropKey: "cucumbers", temp: 22.4, humidity: 63, status: "normal" },
  { id: "gh07", nameKey: "gh07", cropKey: "tomatoes", temp: 23.0, humidity: 68, status: "normal" },
  { id: "gh08", nameKey: "gh08", cropKey: "peppers", temp: 22.7, humidity: 65, status: "normal" },
  { id: "gh09", nameKey: "gh09", cropKey: "strawberries", temp: 23.2, humidity: 69, status: "normal" },
  { id: "gh10", nameKey: "gh10", cropKey: "tomatoes", temp: 22.5, humidity: 62, status: "normal" },
  { id: "gh11", nameKey: "gh11", cropKey: "cucumbers", temp: 23.0, humidity: 64, status: "normal" },
  { id: "gh12", nameKey: "gh12", cropKey: "peppers", temp: 22.8, humidity: 66, status: "normal" },
];

const GH_NAMES = {
  en: {
    gh01: "Greenhouse #01", gh02: "Greenhouse #02", gh03: "Greenhouse #03",
    gh04: "Greenhouse #04", gh05: "Greenhouse #05", gh06: "Greenhouse #06",
    gh07: "Greenhouse #07", gh08: "Greenhouse #08", gh09: "Greenhouse #09",
    gh10: "Greenhouse #10", gh11: "Greenhouse #11", gh12: "Greenhouse #12",
  },
  ru: {
    gh01: "Теплица №01", gh02: "Теплица №02", gh03: "Теплица №03",
    gh04: "Теплица №04", gh05: "Теплица №05", gh06: "Теплица №06",
    gh07: "Теплица №07", gh08: "Теплица №08", gh09: "Теплица №09",
    gh10: "Теплица №10", gh11: "Теплица №11", gh12: "Теплица №12",
  },
};

/* ------------------------------------------------------------------ */
/* Derived scene state                                                 */
/* ------------------------------------------------------------------ */
function useScene(stage, t) {
  return useMemo(() => {
    const gh07Temp = TEMP_TRACE[Math.min(REVEAL_BY_STAGE[stage] - 1, TEMP_TRACE.length - 1)];
    const gh07Status = stage >= 4 && stage < 6 ? "warning" : "normal";

    // Heat pump power stays essentially flat — key efficiency point
    const heatPumpKw = [38, 38, 39, 40, 40, 40, 39][stage];
    const solarKw = [128, 142, 151, 149, 146, 158, 171][stage];
    const gridKw = [54, 49, 52, 55, 52, 48, 44][stage]; // slightly lower because we avoid extra pump power
    const consumptionKw = solarKw + gridKw;
    const thermalPct = [62, 71, 74, 76, 74, 58, 45][stage];
    const thermalDirection = stage <= 2 ? "charging" : stage <= 4 ? "hold" : "discharging";

    // Cold-store side load drops when outdoor temp falls
    const coldStoreLoadPct = [78, 76, 74, 68, 62, 55, 52][stage];

    const greenhouses = BASE_GREENHOUSES.map((g) =>
      g.id === "gh07" ? { ...g, temp: gh07Temp, status: gh07Status } : g
    );

    const alerts = [
      {
        id: "a-info-1",
        severity: "information",
        message: t.alertMessages.maintenance,
        time: stage >= 6 ? (t === TRANSLATIONS.en ? "3 h ago" : "3 ч назад") : (t === TRANSLATIONS.en ? "3 h ago" : "3 ч назад"),
      },
    ];
    if (stage >= 4) {
      alerts.unshift({
        id: "a-gh07",
        severity: stage >= 6 ? "resolved" : "high",
        message: t.alertMessages.gh07(gh07Temp),
        time: stage >= 6 ? (t === TRANSLATIONS.en ? "resolved" : "устранено") : (t === TRANSLATIONS.en ? "just now" : "только что"),
      });
    }

    const aiSummary =
      stage >= 6
        ? t.aiSummaries.resolved
        : stage >= 4
        ? t.aiSummaries.warning
        : stage >= 2
        ? t.aiSummaries.forecast
        : t.aiSummaries.normal;

    const controlCenter =
      stage >= 4
        ? {
            situation: t.cc.situation(gh07Temp),
            prediction: t.cc.prediction,
            action: t.cc.action,
            expected: t.cc.expected,
            saving: t.cc.saving,
            status:
              stage >= 6
                ? t.statusLabels.completed
                : stage >= 5
                ? t.statusLabels.inProgress
                : t.statusLabels.proposed,
          }
        : null;

    return {
      gh07Temp,
      gh07Status,
      solarKw,
      gridKw,
      consumptionKw,
      thermalPct,
      thermalDirection,
      heatPumpKw,
      coldStoreLoadPct,
      greenhouses,
      alerts,
      aiSummary,
      controlCenter,
      weatherBanner: stage >= 2 && stage < 6,
      revealCount: REVEAL_BY_STAGE[stage],
      overallStatus: stage >= 4 && stage < 6 ? "warning" : "normal",
      savedKwh: stage >= 6 ? 42 : null,
    };
  }, [stage, t]);
}

/* ------------------------------------------------------------------ */
/* Small reusable blocks                                               */
/* ------------------------------------------------------------------ */
function StatusPill({ status, t }) {
  const map = {
    normal: { c: C.primary, label: t.status.normal },
    warning: { c: C.amber, label: t.status.warning },
    critical: { c: C.coral, label: t.status.critical },
  };
  const s = map[status] || map.normal;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 999,
        fontSize: 11,
        fontFamily: FONT_MONO,
        letterSpacing: 0.4,
        textTransform: "uppercase",
        background: `${s.c}22`,
        color: s.c,
        border: `1px solid ${s.c}55`,
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: 99, background: s.c }} />
      {s.label}
    </span>
  );
}

function Card({ children, style }) {
  return (
    <div
      style={{
        background: C.surface2,
        border: `1px solid ${C.border}`,
        borderRadius: 14,
        padding: 14,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function MetricCard({ icon, label, value, unit, accent }) {
  return (
    <Card style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: C.dim, fontSize: 11 }}>
        {icon}
        <span style={{ fontFamily: FONT_BODY }}>{label}</span>
      </div>
      <div style={{ marginTop: 8, display: "flex", alignItems: "baseline", gap: 4 }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: accent || C.text }}>{value}</span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.dim }}>{unit}</span>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Login screen                                                        */
/* ------------------------------------------------------------------ */
function LoginScreen({ onSuccess, lang, setLang, t }) {
  const [phase, setPhase] = useState("idle");
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (phase !== "authing") return;
    if (stepIdx >= t.loginSteps.length) {
      const timer = setTimeout(onSuccess, 350);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setStepIdx((i) => i + 1), 480);
    return () => clearTimeout(timer);
  }, [phase, stepIdx, onSuccess, t.loginSteps.length]);

  const login = () => {
    setPhase("authing");
    setStepIdx(0);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "40px 22px 28px",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: `${C.primary}22`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Leaf size={18} color={C.primary} />
            </div>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 18, color: C.text }}>AgroPulse</span>
          </div>
          <button
            onClick={() => setLang(lang === "en" ? "ru" : "en")}
            style={{
              background: C.surface2,
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              padding: "6px 12px",
              color: C.text,
              fontFamily: FONT_MONO,
              fontSize: 12,
              cursor: "pointer",
              letterSpacing: 0.5,
            }}
          >
            {t.langSwitch}
          </button>
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: FONT_MONO,
            fontSize: 10.5,
            color: C.dim2,
            textTransform: "uppercase",
            letterSpacing: 0.6,
          }}
        >
          {t.loginTitle}
        </div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, color: C.text, marginTop: 2 }}>
          {t.loginCluster}
        </div>
        <div style={{ fontSize: 11.5, color: C.dim, marginTop: 4, fontFamily: FONT_BODY }}>
          {t.loginMeta}
        </div>
      </div>

      {phase === "idle" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label style={fieldLabel}>{t.email}</label>
          <div style={fieldWrap}>
            <Mail size={14} color={C.dim} />
            <input readOnly value="operator@agropulse.demo" style={fieldInput} />
          </div>
          <label style={fieldLabel}>{t.password}</label>
          <div style={fieldWrap}>
            <Lock size={14} color={C.dim} />
            <input readOnly value="••••••••" style={fieldInput} />
          </div>
          <button onClick={login} style={primaryBtn}>
            {t.loginBtn}
          </button>
          <div
            style={{
              fontSize: 10.5,
              color: C.dim2,
              textAlign: "center",
              fontFamily: FONT_MONO,
              marginTop: 2,
            }}
          >
            {t.loginHint}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingBottom: 20 }}>
          {t.loginSteps.map((label, i) => {
            const state = i < stepIdx ? "done" : i === stepIdx ? "active" : "future";
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {state === "done" ? (
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 99,
                      background: C.primary,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      color: "#052A1E",
                    }}
                  >
                    ✓
                  </span>
                ) : state === "active" ? (
                  <Loader2 size={16} color={C.ice} className="spin" />
                ) : (
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 99,
                      border: `1px solid ${C.border}`,
                    }}
                  />
                )}
                <span
                  style={{
                    fontSize: 12.5,
                    fontFamily: FONT_MONO,
                    color: state === "future" ? C.dim2 : C.text,
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const fieldLabel = {
  fontSize: 10.5,
  color: C.dim,
  fontFamily: FONT_MONO,
  textTransform: "uppercase",
  letterSpacing: 0.4,
};
const fieldWrap = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  background: C.surface2,
  border: `1px solid ${C.border}`,
  borderRadius: 10,
  padding: "10px 12px",
};
const fieldInput = {
  background: "transparent",
  border: "none",
  outline: "none",
  color: C.text,
  fontFamily: FONT_MONO,
  fontSize: 12.5,
  width: "100%",
};
const primaryBtn = {
  marginTop: 6,
  padding: "12px 0",
  borderRadius: 10,
  background: C.primary,
  border: "none",
  color: "#052A1E",
  fontFamily: FONT_BODY,
  fontWeight: 600,
  fontSize: 13.5,
  cursor: "pointer",
};

/* ------------------------------------------------------------------ */
/* Screens                                                             */
/* ------------------------------------------------------------------ */
function DashboardScreen({ scene, goToGh07, t }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 19, color: C.text }}>{t.clusterTitle}</span>
          <StatusPill status={scene.overallStatus} t={t} />
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.dim, marginTop: 4 }}>
          {t.clusterMeta}
        </div>
      </div>

      {scene.weatherBanner && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: 12,
            background: `${C.ice}18`,
            border: `1px solid ${C.ice}44`,
          }}
        >
          <CloudSnow size={18} color={C.ice} />
          <span style={{ fontSize: 12.5, color: C.text, fontFamily: FONT_BODY }}>{t.weatherBanner}</span>
        </div>
      )}

      <div style={{ display: "flex", gap: 10 }}>
        <MetricCard
          icon={<Sun size={14} />}
          label={t.solarGen}
          value={scene.solarKw}
          unit="kW"
          accent={C.primaryGlow}
        />
        <MetricCard icon={<Zap size={14} />} label={t.consumption} value={scene.consumptionKw} unit="kW" />
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <MetricCard
          icon={<BatteryCharging size={14} />}
          label={t.thermalStorage}
          value={scene.thermalPct}
          unit="%"
          accent={C.ice}
        />
        <MetricCard
          icon={<Bell size={14} />}
          label={t.activeAlerts}
          value={scene.alerts.filter((a) => a.severity !== "resolved").length}
          unit={scene.alerts.some((a) => a.severity === "high") ? t.requireAttention : ""}
          accent={scene.alerts.some((a) => a.severity === "high") ? C.amber : C.text}
        />
      </div>

      {scene.savedKwh && (
        <Card style={{ background: `${C.primary}14`, border: `1px solid ${C.primary}44` }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: C.primaryGlow,
              fontFamily: FONT_MONO,
              fontSize: 11,
            }}
          >
            <TrendingDown size={14} />
            {t.preventedOverspend}
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, color: C.text, marginTop: 4 }}>
            {scene.savedKwh} kWh
          </div>
        </Card>
      )}

      <Card>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            color: C.dim,
            fontSize: 11,
            fontFamily: FONT_MONO,
            textTransform: "uppercase",
          }}
        >
          <Bot size={13} /> {t.aiSummaryLabel}
        </div>
        <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.45, color: C.text, fontFamily: FONT_BODY }}>
          {scene.aiSummary}
        </div>
        {scene.overallStatus === "warning" && (
          <button onClick={goToGh07} style={btnGhost}>
            {t.openGh07}
          </button>
        )}
      </Card>
    </div>
  );
}

function ObjectsScreen({ scene, onSelect, t, lang }) {
  return (
    <div>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, color: C.text, marginBottom: 10 }}>
        {t.greenhousesTitle}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {scene.greenhouses.map((g) => (
          <div
            key={g.id}
            onClick={() => onSelect(g.id)}
            style={{
              cursor: "pointer",
              background: C.surface2,
              borderRadius: 12,
              padding: 10,
              border: g.status === "warning" ? `1px solid ${C.amber}77` : `1px solid ${C.border}`,
              boxShadow:
                g.status === "warning" ? `0 0 0 1px ${C.amber}33, 0 0 14px ${C.amber}22` : "none",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12.5, color: C.text, fontFamily: FONT_BODY }}>
                {GH_NAMES[lang][g.nameKey]}
              </span>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 99,
                  background: g.status === "warning" ? C.amber : C.primary,
                }}
              />
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                color: g.status === "warning" ? C.amber : C.text,
                marginTop: 4,
              }}
            >
              {g.temp.toFixed(1)}°C
            </div>
            <div style={{ fontSize: 10.5, color: C.dim, marginTop: 2 }}>{t.crops[g.cropKey]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GreenhouseDetail({ scene, onClose, t, lang }) {
  const chartData = TEMP_TRACE.map((v, i) => ({
    hour: i,
    actual: i < scene.revealCount ? v : null,
    target: TARGET_TEMP,
  }));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: C.bg,
        borderRadius: 34,
        padding: 18,
        overflowY: "auto",
        zIndex: 20,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontSize: 18, color: C.text }}>
          {GH_NAMES[lang].gh07}
        </span>
        <button onClick={onClose} style={iconBtn}>
          <X size={16} color={C.dim} />
        </button>
      </div>
      <div style={{ marginTop: 6 }}>
        <StatusPill status={scene.gh07Status} t={t} />
      </div>

      <div
        style={{
          marginTop: 16,
          fontSize: 11,
          color: C.dim,
          fontFamily: FONT_MONO,
          textTransform: "uppercase",
        }}
      >
        {t.factVsTarget}
      </div>
      <div style={{ height: 140, marginTop: 6 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke={C.border} vertical={false} />
            <XAxis dataKey="hour" hide />
            <YAxis domain={[20, 24]} tick={{ fill: C.dim, fontSize: 9 }} width={30} />
            <Tooltip
              contentStyle={{
                background: C.surface3,
                border: `1px solid ${C.border}`,
                borderRadius: 8,
                fontSize: 11,
              }}
              labelFormatter={() => ""}
            />
            <Line
              type="monotone"
              dataKey="target"
              stroke={C.dim2}
              strokeDasharray="4 4"
              dot={false}
              strokeWidth={1.5}
            />
            <Line
              type="monotone"
              dataKey="actual"
              stroke={C.amber}
              dot={false}
              strokeWidth={2.5}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <MetricCard
          icon={<Thermometer size={14} />}
          label={t.temperature}
          value={scene.gh07Temp.toFixed(1)}
          unit="°C / 23°C"
          accent={scene.gh07Status === "warning" ? C.amber : C.text}
        />
        <MetricCard icon={<Droplets size={14} />} label={t.humidity} value="68" unit="% / 65%" />
      </div>

      <div style={{ marginTop: 14 }}>
        <div
          style={{
            fontSize: 11,
            color: C.dim,
            fontFamily: FONT_MONO,
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          {t.equipment}
        </div>
        <Card>
          <Row
            icon={<Flame size={14} color={C.primary} />}
            label={t.heatPump}
            value={
              scene.gh07Status === "warning" || scene.gh07Temp < 22
                ? t.heatPumpStatus.active
                : t.heatPumpStatus.normal
            }
          />
          <Row icon={<Wind size={14} color={C.ice} />} label={t.ventilation} value="28%" />
          <Row
            icon={<BatteryCharging size={14} color={C.ice} />}
            label={t.thermalStorageRow}
            value={t.thermalDir[scene.thermalDirection]}
          />
        </Card>
      </div>
    </div>
  );
}

function Row({ icon, label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "6px 0",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 12.5,
          color: C.text,
          fontFamily: FONT_BODY,
        }}
      >
        {icon} {label}
      </div>
      <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: C.dim }}>{value}</span>
    </div>
  );
}

function EnergyScreen({ scene, t }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, color: C.text }}>{t.energyTitle}</div>

      <Card>
        <div style={{ fontSize: 11, color: C.dim, fontFamily: FONT_MONO, textTransform: "uppercase" }}>
          {t.sources}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <MetricCard
            icon={<Sun size={14} />}
            label={t.sun}
            value={scene.solarKw}
            unit="kW"
            accent={C.primaryGlow}
          />
          <MetricCard icon={<Zap size={14} />} label={t.grid} value={scene.gridKw} unit="kW" />
        </div>
      </Card>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11, color: C.dim, fontFamily: FONT_MONO, textTransform: "uppercase" }}>
            {t.thermalLabel}
          </span>
          <span
            style={{
              fontSize: 10.5,
              color: scene.thermalDirection === "discharging" ? C.amber : C.ice,
              fontFamily: FONT_MONO,
            }}
          >
            {scene.thermalDirection === "discharging"
              ? t.discharging
              : scene.thermalDirection === "charging"
              ? t.charging
              : t.standby}
          </span>
        </div>
        <div
          style={{
            marginTop: 10,
            height: 10,
            borderRadius: 6,
            background: C.surface3,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${scene.thermalPct}%`,
              height: "100%",
              borderRadius: 6,
              background: `linear-gradient(90deg, ${C.ice}, ${C.primary})`,
              transition: "width 0.6s ease",
            }}
          />
        </div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, color: C.text, marginTop: 8 }}>
          {scene.thermalPct}%
        </div>
      </Card>

      <Card>
        <div style={{ fontSize: 11, color: C.dim, fontFamily: FONT_MONO, textTransform: "uppercase" }}>
          {t.consumption}
        </div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, color: C.text, marginTop: 6 }}>
          {scene.consumptionKw}{" "}
          <span style={{ fontFamily: FONT_MONO, fontSize: 13, color: C.dim }}>{t.totalConsumption}</span>
        </div>
        <div
          style={{
            marginTop: 10,
            fontSize: 12,
            color: C.dim,
            lineHeight: 1.4,
            fontFamily: FONT_BODY,
          }}
        >
          {t.closedLoopNote}
        </div>
      </Card>

      {/* Closed-loop balance indicator */}
      <Card>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Flame size={14} color={C.primary} />
            <span style={{ fontSize: 12, color: C.text }}>Heat Pump #4</span>
          </div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 13, color: C.primaryGlow }}>
            {scene.heatPumpKw} kW
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Snowflake size={14} color={C.ice} />
            <span style={{ fontSize: 12, color: C.text }}>Cold-store load</span>
          </div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 13, color: C.ice }}>
            {scene.coldStoreLoadPct}%
          </span>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Local AI engine — context-aware answers without external API        */
/* ------------------------------------------------------------------ */
function localAIReply(question, scene, stage, lang) {
  const q = (question || "").toLowerCase().trim();
  const isRu = lang === "ru";

  const has = (...words) => words.some((w) => q.includes(w));

  // --- Status / what is happening ---
  if (has("что происходит", "what is happening", "что сейчас", "status", "состояние", "ситуация", "situation", "happening", "сейчас")) {
    if (stage >= 6) {
      return isRu
        ? `Эпизод закрыт. Теплица №07: ${scene.gh07Temp.toFixed(1)} °C (цель 23 °C). Мощность теплового насоса №4 — ${scene.heatPumpKw} кВт (не повышалась). Термонакопитель разрядился до ${scene.thermalPct}%. Нагрузка холодных складов снизилась до ${scene.coldStoreLoadPct}%. Экономия ≈42 кВт·ч.`
        : `Episode closed. Greenhouse #07 at ${scene.gh07Temp.toFixed(1)} °C (target 23 °C). Heat Pump #4 power held at ${scene.heatPumpKw} kW. Thermal storage discharged to ${scene.thermalPct}%. Cold-store load fell to ${scene.coldStoreLoadPct}%. Saved ≈42 kWh.`;
    }
    if (stage >= 4) {
      return isRu
        ? `Внимание: Теплица №07 охлаждается — ${scene.gh07Temp.toFixed(1)} °C при цели 23 °C. Рекомендация AI: разрядить термонакопитель (${scene.thermalPct}%), не увеличивая мощность насоса (${scene.heatPumpKw} кВт). Нагрузка холодных складов уже снижается (${scene.coldStoreLoadPct}%).`
        : `Attention: Greenhouse #07 cooling — ${scene.gh07Temp.toFixed(1)} °C vs target 23 °C. AI recommendation: discharge thermal storage (${scene.thermalPct}%) without raising heat-pump power (${scene.heatPumpKw} kW). Cold-store load already declining (${scene.coldStoreLoadPct}%).`;
    }
    if (stage >= 2) {
      return isRu
        ? `Получен прогноз похолодания −5 °C. Кластер в норме. Солнечная генерация ${scene.solarKw} кВт, термонакопитель ${scene.thermalPct}% (${scene.thermalDirection === "charging" ? "заряжается" : "резерв"}). AI отслеживает инерцию обеих сторон контура.`
        : `Cold-front forecast (−5 °C) received. Cluster normal. Solar ${scene.solarKw} kW, thermal storage ${scene.thermalPct}% (${scene.thermalDirection}). AI is tracking inertia on both sides of the loop.`;
    }
    return isRu
      ? `Все 12 теплиц и 4 холодных склада в норме. Замкнутый контур сбалансирован. Солнце ${scene.solarKw} кВт, потребление ${scene.consumptionKw} кВт, накопитель ${scene.thermalPct}%.`
      : `All 12 greenhouses and 4 cold stores normal. Closed-loop balanced. Solar ${scene.solarKw} kW, consumption ${scene.consumptionKw} kW, storage ${scene.thermalPct}%.`;
  }

  // --- Why cooling / greenhouse 07 ---
  if (has("почему", "why", "охлажд", "cooling", "падает", "снижается", "07", "теплиц", "greenhouse", "отклон")) {
    if (stage >= 3) {
      return isRu
        ? `Прогноз −5 °C за 6 часов. У Теплицы №07 тепловая инерция ниже средней по кластеру — она реагирует первой. Сейчас ${scene.gh07Temp.toFixed(1)} °C. Параллельно холодным складам требуется меньше мощности на охлаждение (${scene.coldStoreLoadPct}%), что позволяет перенаправить запасённое тепло без роста мощности насоса.`
        : `Forecast: −5 °C in 6 h. Greenhouse #07 has lower thermal inertia than cluster average, so it reacts first. Current ${scene.gh07Temp.toFixed(1)} °C. Meanwhile cold stores need less cooling power (${scene.coldStoreLoadPct}%), letting us redirect stored heat without raising pump power.`;
    }
    return isRu
      ? `Отклонений в Теплице №07 пока нет. Температура ${scene.gh07Temp.toFixed(1)} °C, цель 23 °C.`
      : `No deviation in Greenhouse #07 yet. Temperature ${scene.gh07Temp.toFixed(1)} °C, target 23 °C.`;
  }

  // --- Energy / savings ---
  if (has("энерг", "energy", "сэконом", "save", "saving", "квт", "kwh", "электричеств", "electric", "перерасход", "overspend", "сколько")) {
    if (stage >= 6) {
      return isRu
        ? `Предотвращено ≈42 кВт·ч. За счёт разрядки термонакопителя и снижения нагрузки холодных складов до ${scene.coldStoreLoadPct}% мощность теплового насоса осталась ${scene.heatPumpKw} кВт. Без AI пришлось бы поднимать насос и брать дополнительную мощность из сети.`
        : `Prevented ≈42 kWh. By discharging thermal storage and reducing cold-store load to ${scene.coldStoreLoadPct}%, heat-pump power stayed at ${scene.heatPumpKw} kW. Without AI we would have had to raise pump power and draw extra grid electricity.`;
    }
    return isRu
      ? `Расчёт экономии появится после завершения эпизода. Сейчас: насос ${scene.heatPumpKw} кВт, накопитель ${scene.thermalPct}%, склады ${scene.coldStoreLoadPct}%, потребление ${scene.consumptionKw} кВт.`
      : `Saving figure appears after the episode finishes. Now: pump ${scene.heatPumpKw} kW, storage ${scene.thermalPct}%, cold stores ${scene.coldStoreLoadPct}%, consumption ${scene.consumptionKw} kW.`;
  }

  // --- Thermal storage ---
  if (has("накопит", "storage", "thermal", "аккум", "батар", "battery", "резерв", "разряд", "заряд", "discharge", "charge")) {
    const dirRu = { charging: "заряжается", hold: "в резерве", discharging: "разряжается → теплица" };
    const dirEn = { charging: "charging", hold: "standby", discharging: "discharging → greenhouse" };
    return isRu
      ? `Термонакопитель: ${scene.thermalPct}% — ${dirRu[scene.thermalDirection]}. Это ключевой буфер замкнутого контура: тепло от холодных складов запасается здесь и при необходимости отдаётся теплицам без увеличения мощности насоса.`
      : `Thermal storage: ${scene.thermalPct}% — ${dirEn[scene.thermalDirection]}. Key buffer of the closed loop: heat rejected by cold stores is banked here and released to greenhouses when needed, without raising pump power.`;
  }

  // --- Heat pump ---
  if (has("насос", "pump", "мощност", "power", "heat pump")) {
    return isRu
      ? `Тепловой насос №4 работает на ${scene.heatPumpKw} кВт. Стратегия AI: не увеличивать мощность при пике. Вместо этого используется термонакопитель и снижение нагрузки на сторону охлаждения.`
      : `Heat Pump #4 is running at ${scene.heatPumpKw} kW. AI strategy: do not raise power during the peak. Use thermal storage discharge and the falling cooling load instead.`;
  }

  // --- Cold stores ---
  if (has("холод", "cold", "склад", "store", "refrigerat", "охлажд")) {
    return isRu
      ? `Нагрузка холодных складов сейчас ${scene.coldStoreLoadPct}%. При похолодании снаружи им нужно меньше мощности — это «вторая сторона» замкнутого контура, которую AI использует для баланса.`
      : `Cold-store load is ${scene.coldStoreLoadPct}%. As outdoor temperature drops they need less power — this is the other side of the closed loop that AI uses for balancing.`;
  }

  // --- Solar / generation ---
  if (has("солнц", "solar", "генерац", "generation", "сеть", "grid")) {
    return isRu
      ? `Солнечная генерация: ${scene.solarKw} кВт. Сеть: ${scene.gridKw} кВт. Суммарное потребление: ${scene.consumptionKw} кВт. Благодаря балансу контура пиковая нагрузка на сеть не растёт.`
      : `Solar generation: ${scene.solarKw} kW. Grid: ${scene.gridKw} kW. Total consumption: ${scene.consumptionKw} kW. Closed-loop balancing keeps peak grid demand flat.`;
  }

  // --- Recommendation / action ---
  if (has("рекоменд", "recommend", "действие", "action", "что делать", "what should", "совет", "advice")) {
    if (scene.controlCenter) {
      return isRu
        ? `Текущая рекомендация: ${scene.controlCenter.action} Ожидаемый результат: ${scene.controlCenter.expected} Статус: ${scene.controlCenter.status}.`
        : `Current recommendation: ${scene.controlCenter.action} Expected: ${scene.controlCenter.expected} Status: ${scene.controlCenter.status}.`;
    }
    return isRu
      ? `Активных рекомендаций нет — все объекты в целевых диапазонах.`
      : `No active recommendations — all objects within target ranges.`;
  }

  // --- Closed loop concept ---
  if (has("контур", "loop", "замкнут", "closed", "баланс", "balance", "как работает", "how does", "принцип")) {
    return isRu
      ? `Замкнутый контур AgroPulse: одна сторона — теплицы (нагрев), другая — холодные склады (охлаждение). Тепло, отводимое от складов, запасается в термонакопителе и при пике отдаётся теплицам. AI управляет этим балансом, чтобы не поднимать мощность тепловых насосов.`
      : `AgroPulse closed loop: one side heats greenhouses, the other cools cold stores. Heat rejected by the stores is banked in thermal storage and released to greenhouses at peak. AI manages this balance so heat-pump power does not need to rise.`;
  }

  // --- Temperature ---
  if (has("температур", "temperature", "°c", "градус")) {
    return isRu
      ? `Теплица №07: ${scene.gh07Temp.toFixed(1)} °C (цель 23 °C). Статус: ${scene.gh07Status === "warning" ? "внимание" : "норма"}. Остальные теплицы в норме.`
      : `Greenhouse #07: ${scene.gh07Temp.toFixed(1)} °C (target 23 °C). Status: ${scene.gh07Status}. Other greenhouses normal.`;
  }

  // --- Default fallback ---
  return isRu
    ? `Я анализирую данные кластера в реальном времени. Сейчас: Теплица №07 — ${scene.gh07Temp.toFixed(1)} °C, насос ${scene.heatPumpKw} кВт, накопитель ${scene.thermalPct}%, склады ${scene.coldStoreLoadPct}%, солнце ${scene.solarKw} кВт. Спросите про ситуацию, энергию, накопитель, насос или рекомендацию.`
    : `I analyse live cluster data. Now: Greenhouse #07 ${scene.gh07Temp.toFixed(1)} °C, pump ${scene.heatPumpKw} kW, storage ${scene.thermalPct}%, cold stores ${scene.coldStoreLoadPct}%, solar ${scene.solarKw} kW. Ask about status, energy, storage, pump or recommendation.`;
}

function AiScreen({ scene, stage, chatLog, onAsk, onFreeAsk, t, lang, thinking }) {
  const [input, setInput] = useState("");

  const submit = () => {
    const text = input.trim();
    if (!text || thinking) return;
    setInput("");
    onFreeAsk(text);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, color: C.text }}>{t.aiTitle}</div>

      {scene.controlCenter ? (
        <Card style={{ border: `1px solid ${C.ice}44` }}>
          <CcRow label={t.situation} text={scene.controlCenter.situation} />
          <CcRow label={t.prediction} text={scene.controlCenter.prediction} />
          <CcRow label={t.recommendedAction} text={scene.controlCenter.action} highlight />
          <CcRow label={t.expectedResult} text={scene.controlCenter.expected} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 8,
            }}
          >
            <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.dim }}>{t.estimatedSaving}</span>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 16, color: C.primaryGlow }}>
              {scene.controlCenter.saving}
            </span>
          </div>
          <div style={{ marginTop: 6 }}>
            <span
              style={{
                fontSize: 10.5,
                fontFamily: FONT_MONO,
                padding: "3px 8px",
                borderRadius: 999,
                background: `${C.ice}18`,
                color: C.ice,
                border: `1px solid ${C.ice}44`,
              }}
            >
              {scene.controlCenter.status}
            </span>
          </div>
        </Card>
      ) : (
        <Card>
          <span style={{ fontSize: 12.5, color: C.dim }}>{t.noRecommendations}</span>
        </Card>
      )}

      <div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, color: C.text, marginBottom: 8 }}>
          {t.askAi}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
          {chatLog.map((m, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  alignSelf: "flex-end",
                  background: C.primary,
                  color: "#052A1E",
                  fontSize: 12.5,
                  padding: "8px 11px",
                  borderRadius: "12px 12px 2px 12px",
                  maxWidth: "85%",
                  fontFamily: FONT_BODY,
                }}
              >
                {m.q}
              </div>
              <div
                style={{
                  alignSelf: "flex-start",
                  background: C.surface3,
                  color: C.text,
                  fontSize: 12.5,
                  padding: "8px 11px",
                  borderRadius: "12px 12px 12px 2px",
                  maxWidth: "88%",
                  lineHeight: 1.45,
                  fontFamily: FONT_BODY,
                }}
              >
                {m.a}
              </div>
            </div>
          ))}
          {thinking && (
            <div
              style={{
                alignSelf: "flex-start",
                background: C.surface3,
                color: C.dim,
                fontSize: 12.5,
                padding: "8px 11px",
                borderRadius: "12px 12px 12px 2px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontFamily: FONT_BODY,
              }}
            >
              <Loader2 size={14} className="spin" color={C.ice} />
              {t.aiThinking}
            </div>
          )}
        </div>

        {/* Free-text input */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 10,
            background: C.surface2,
            border: `1px solid ${C.border}`,
            borderRadius: 12,
            padding: "6px 8px 6px 12px",
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder={t.aiPlaceholder}
            disabled={thinking}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: C.text,
              fontFamily: FONT_BODY,
              fontSize: 13,
            }}
          />
          <button
            onClick={submit}
            disabled={thinking || !input.trim()}
            style={{
              background: input.trim() && !thinking ? C.primary : C.surface3,
              border: "none",
              borderRadius: 8,
              padding: "8px 14px",
              color: input.trim() && !thinking ? "#052A1E" : C.dim,
              fontFamily: FONT_BODY,
              fontSize: 12,
              fontWeight: 600,
              cursor: input.trim() && !thinking ? "pointer" : "default",
            }}
          >
            {t.aiSend}
          </button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {t.chatPrompts.map((p) => (
            <button key={p.q} onClick={() => onAsk(p)} style={chip} disabled={thinking}>
              {p.q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CcRow({ label, text, highlight }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.dim, textTransform: "uppercase" }}>
        {label}
      </div>
      <div
        style={{
          fontSize: 12.5,
          color: highlight ? C.primaryGlow : C.text,
          lineHeight: 1.4,
          marginTop: 2,
          fontFamily: FONT_BODY,
        }}
      >
        {text}
      </div>
    </div>
  );
}

function AlertsScreen({ scene, t }) {
  return (
    <div>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, color: C.text, marginBottom: 10 }}>
        {t.alertsTitle}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {scene.alerts.map((a) => {
          const sevColor =
            a.severity === "high" ? C.amber : a.severity === "resolved" ? C.primary : C.ice;
          return (
            <Card key={a.id} style={{ border: `1px solid ${sevColor}44` }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 10,
                    color: sevColor,
                    textTransform: "uppercase",
                  }}
                >
                  {t.severity[a.severity]}
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.dim }}>{a.time}</span>
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: C.text,
                  marginTop: 6,
                  lineHeight: 1.4,
                  fontFamily: FONT_BODY,
                }}
              >
                {a.message}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pipeline bar                                                        */
/* ------------------------------------------------------------------ */
function Pipeline({ stage, t }) {
  return (
    <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
      {t.pipeline.map((node, i) => {
        const state = i < stage ? "done" : i === stage ? "active" : "future";
        const color = state === "future" ? C.dim2 : state === "active" ? C.ice : C.primary;
        return (
          <React.Fragment key={node.key}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 64 }}>
              <div
                style={{
                  width: 13,
                  height: 13,
                  borderRadius: 99,
                  background: state === "future" ? "transparent" : color,
                  border: `2px solid ${color}`,
                  boxShadow: state === "active" ? `0 0 12px 3px ${color}88` : "none",
                  transition: "all 0.4s ease",
                }}
              />
              <span
                style={{
                  marginTop: 6,
                  fontSize: 9.5,
                  fontFamily: FONT_MONO,
                  textAlign: "center",
                  color: state === "future" ? C.dim2 : C.text,
                  whiteSpace: "pre-line",
                  lineHeight: 1.2,
                }}
              >
                {node.label}
              </span>
            </div>
            {i < t.pipeline.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: 2,
                  background: i < stage ? C.primary : C.border,
                  marginBottom: 18,
                  transition: "background 0.4s ease",
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* App shell                                                           */
/* ------------------------------------------------------------------ */
const TABS = [
  { key: "dashboard", icon: LayoutDashboard },
  { key: "objects", icon: Boxes },
  { key: "energy", icon: Zap },
  { key: "ai", icon: Bot },
  { key: "alerts", icon: Bell },
];

const btnGhost = {
  marginTop: 10,
  width: "100%",
  padding: "9px 0",
  borderRadius: 9,
  background: "transparent",
  border: `1px solid ${C.amber}66`,
  color: C.amber,
  fontFamily: FONT_BODY,
  fontSize: 12,
  cursor: "pointer",
};
const iconBtn = {
  background: C.surface2,
  border: `1px solid ${C.border}`,
  borderRadius: 999,
  width: 30,
  height: 30,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};
const chip = {
  fontSize: 11.5,
  fontFamily: FONT_BODY,
  padding: "7px 11px",
  borderRadius: 999,
  background: C.surface3,
  color: C.text,
  border: `1px solid ${C.border}`,
  cursor: "pointer",
};

export default function AgroPulseDemo() {
  const [lang, setLang] = useState("en"); // English is primary
  const t = TRANSLATIONS[lang];
  const [authed, setAuthed] = useState(false);
  const [stage, setStage] = useState(0);
  const [tab, setTab] = useState("dashboard");
  const [detailOpen, setDetailOpen] = useState(false);
  const [chatLog, setChatLog] = useState([]);
  const [thinking, setThinking] = useState(false);
  const scene = useScene(stage, t);

  const next = useCallback(() => setStage((s) => Math.min(MAX_STAGE, s + 1)), []);
  const prev = useCallback(() => setStage((s) => Math.max(0, s - 1)), []);
  const reset = useCallback(() => {
    setStage(0);
    setTab("dashboard");
    setDetailOpen(false);
    setChatLog([]);
    setThinking(false);
  }, []);
  const logout = useCallback(() => {
    setAuthed(false);
    reset();
  }, [reset]);

  const onSelectGreenhouse = (id) => {
    if (id === "gh07") setDetailOpen(true);
  };
  const goToGh07 = () => {
    setTab("objects");
    setDetailOpen(true);
  };
  const onAsk = (p) => {
    if (thinking) return;
    setChatLog((log) => [...log, { q: p.q, a: p.a(stage) }]);
  };
  const onFreeAsk = useCallback(
    (text) => {
      if (thinking) return;
      setThinking(true);
      // Simulate brief analysis delay for realism
      setTimeout(() => {
        const answer = localAIReply(text, scene, stage, lang);
        setChatLog((log) => [...log, { q: text, a: answer }]);
        setThinking(false);
      }, 600 + Math.random() * 500);
    },
    [thinking, scene, stage, lang]
  );

  return (
    <div
      style={{
        minHeight: "100%",
        width: "100%",
        background: `radial-gradient(1200px 600px at 50% -10%, #14261F 0%, ${C.bg} 55%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "28px 16px 40px",
        fontFamily: FONT_BODY,
        boxSizing: "border-box",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 0; height: 0; }
        .spin { animation: apspin 1s linear infinite; }
        @keyframes apspin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      {/* Presenter panel */}
      {authed && (
        <div style={{ width: "100%", maxWidth: 880, marginBottom: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, color: C.text, letterSpacing: 0.2 }}>
                {t.demoTitle}
              </div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 11.5,
                  color: C.dim,
                  marginTop: 3,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Radio size={12} color={C.primary} /> {t.stageLabel} {stage + 1} {t.of}{" "}
                {t.stages.length} — {t.stages[stage].caption}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button
                onClick={() => setLang(lang === "en" ? "ru" : "en")}
                style={{
                  ...iconBtn,
                  width: "auto",
                  height: 34,
                  padding: "0 12px",
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  color: C.text,
                }}
                title="Switch language"
              >
                {t.langSwitch}
              </button>
              <button onClick={logout} style={{ ...iconBtn, width: 34, height: 34 }} title={t.logout}>
                <LogOut size={14} color={C.dim} />
              </button>
              <button onClick={reset} style={{ ...iconBtn, width: 34, height: 34 }} title={t.reset}>
                <RotateCcw size={15} color={C.dim} />
              </button>
              <button
                onClick={prev}
                disabled={stage === 0}
                style={{ ...iconBtn, width: 34, height: 34, opacity: stage === 0 ? 0.4 : 1 }}
              >
                <ChevronLeft size={16} color={C.text} />
              </button>
              <button
                onClick={next}
                disabled={stage === MAX_STAGE}
                style={{
                  ...iconBtn,
                  width: "auto",
                  height: 34,
                  padding: "0 16px",
                  gap: 6,
                  background: stage === MAX_STAGE ? C.surface2 : C.primary,
                  border: "none",
                  opacity: stage === MAX_STAGE ? 0.5 : 1,
                }}
              >
                <span
                  style={{
                    color: stage === MAX_STAGE ? C.dim : "#052A1E",
                    fontFamily: FONT_BODY,
                    fontSize: 12.5,
                    fontWeight: 600,
                  }}
                >
                  {t.next}
                </span>
                <ChevronRight size={15} color={stage === MAX_STAGE ? C.dim : "#052A1E"} />
              </button>
            </div>
          </div>
          <div style={{ marginTop: 6, fontSize: 12, color: C.dim, fontStyle: "italic" }}>
            {t.stages[stage].narration}
          </div>

          <div
            style={{
              marginTop: 16,
              padding: "14px 18px",
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 14,
            }}
          >
            <Pipeline stage={stage} t={t} />
          </div>
        </div>
      )}

      {/* Phone mockup */}
      <div
        style={{
          width: 358,
          height: 726,
          background: "#000",
          borderRadius: 44,
          padding: 12,
          boxShadow: `0 30px 80px -20px rgba(0,0,0,0.7), 0 0 0 1px ${C.border}`,
          position: "relative",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            background: C.bg,
            borderRadius: 32,
            overflow: "hidden",
            position: "relative",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* status bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px 18px 0",
              fontFamily: FONT_MONO,
              fontSize: 11,
              color: C.dim,
            }}
          >
            <span>09:41</span>
            {authed && (
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 99,
                    background: C.primary,
                    boxShadow: `0 0 6px ${C.primary}`,
                  }}
                />
                ONLINE
              </span>
            )}
          </div>

          {!authed ? (
            <LoginScreen onSuccess={() => setAuthed(true)} lang={lang} setLang={setLang} t={t} />
          ) : (
            <>
              <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px 90px", position: "relative" }}>
                {tab === "dashboard" && <DashboardScreen scene={scene} goToGh07={goToGh07} t={t} />}
                {tab === "objects" && (
                  <ObjectsScreen scene={scene} onSelect={onSelectGreenhouse} t={t} lang={lang} />
                )}
                {tab === "energy" && <EnergyScreen scene={scene} t={t} />}
                {tab === "ai" && (
                  <AiScreen
                    scene={scene}
                    stage={stage}
                    chatLog={chatLog}
                    onAsk={onAsk}
                    onFreeAsk={onFreeAsk}
                    t={t}
                    lang={lang}
                    thinking={thinking}
                  />
                )}
                {tab === "alerts" && <AlertsScreen scene={scene} t={t} />}
                {detailOpen && (
                  <GreenhouseDetail scene={scene} onClose={() => setDetailOpen(false)} t={t} lang={lang} />
                )}
              </div>

              {/* bottom navigation */}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 78,
                  background: `${C.surface}EE`,
                  backdropFilter: "blur(8px)",
                  borderTop: `1px solid ${C.border}`,
                  display: "flex",
                  alignItems: "flex-start",
                  paddingTop: 10,
                }}
              >
                {TABS.map((tabItem) => {
                  const Icon = tabItem.icon;
                  const active = tab === tabItem.key;
                  const badge =
                    tabItem.key === "alerts"
                      ? scene.alerts.filter((a) => a.severity !== "resolved").length
                      : 0;
                  return (
                    <div
                      key={tabItem.key}
                      onClick={() => {
                        setTab(tabItem.key);
                        setDetailOpen(false);
                      }}
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                        cursor: "pointer",
                        position: "relative",
                      }}
                    >
                      <Icon size={19} color={active ? C.primary : C.dim} />
                      {badge > 0 && (
                        <span
                          style={{
                            position: "absolute",
                            top: -3,
                            right: "28%",
                            width: 14,
                            height: 14,
                            borderRadius: 99,
                            background: C.coral,
                            fontSize: 8.5,
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: FONT_MONO,
                          }}
                        >
                          {badge}
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: 9.5,
                          color: active ? C.primary : C.dim,
                          fontFamily: FONT_BODY,
                        }}
                      >
                        {t.tabs[tabItem.key]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      <div
        style={{
          marginTop: 18,
          fontSize: 11,
          color: C.dim2,
          fontFamily: FONT_MONO,
          textAlign: "center",
          maxWidth: 360,
        }}
      >
        {t.demoFooter}
      </div>
    </div>
  );
}

import type {
  OrderProcessingStatus,
  OrderScenario,
  PaymentStatus,
  PaymentStatusMeta,
  StepDefinition,
} from '../types/order';

export const SUPPLIER_INFO = {
  name: 'ООО Учебный поставщик',
  brand: 'ТрубСнаб',
  subtitle: 'Поставки инженерных систем',
  bankNote: 'Банковские реквизиты не указаны: документ учебный.',
  vatNote: 'Учебная сумма; отдельное начисление НДС не предусмотрено.',
  disclaimer: 'Вымышленные учебные данные. Счёт не предназначен для реальных платежей.',
};

export const ORDER_STEPS: StepDefinition[] = [
  {
    id: 'received',
    title: 'Принята',
    shortTitle: 'Принята',
    description: 'Заявка зарегистрирована и передана менеджеру',
  },
  {
    id: 'matching',
    title: 'Подбор позиций',
    shortTitle: 'Подбор',
    description: 'Поиск товаров поставщиков, расчёт цен и сроков',
  },
  {
    id: 'approval',
    title: 'Согласование и счёт',
    shortTitle: 'Согласование',
    description: 'Проверка состава, подтверждение и итоговый счёт',
  },
  {
    id: 'fulfillment',
    title: 'Комплектация и отгрузка',
    shortTitle: 'Отгрузка',
    description: 'Сборка заказа на складе и передача в доставку',
  },
  {
    id: 'completed',
    title: 'Выполнена',
    shortTitle: 'Выполнена',
    description: 'Заказ отгружен, документы переданы',
  },
];

/**
 * Used ONLY in synthetic preview states (`awaiting_confirmation`, `fulfillment`,
 * `completed`) so reviewers can see how the UI behaves after item #10 is priced.
 * Never used in the default `partial_ready` state or `clarification_needed`.
 */
export const SYNTHETIC_DEMO_ITEM_10 = {
  supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010',
  unitPriceKopecks: 165000,
  lineTotalKopecks: 660000, // 4 × 1 650,00 ₽
  shippingEta: '5-7 рабочих дней после оплаты',
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, PaymentStatusMeta> = {
  not_issued: {
    id: 'not_issued',
    label: 'Счёт не выставлен',
    shortLabel: 'Нет счёта',
    description: 'Счёт сформируется после расценки позиций.',
    tone: 'neutral',
  },
  unpaid: {
    id: 'unpaid',
    label: 'Не оплачено',
    shortLabel: 'Не оплачено',
    description: 'Ожидается оплата по счёту. Обработка заявки идёт независимо от оплаты.',
    tone: 'warn',
  },
  verifying: {
    id: 'verifying',
    label: 'Проверка оплаты',
    shortLabel: 'Проверка',
    description: 'Банковский перевод получен в обработку бухгалтерией.',
    tone: 'accent',
  },
  paid: {
    id: 'paid',
    label: 'Оплачено',
    shortLabel: 'Оплачено',
    description: 'Оплата подтверждена (демо-состояние).',
    tone: 'ok',
  },
};

export const PAYMENT_STATUS_ORDER: PaymentStatus[] = [
  'not_issued',
  'unpaid',
  'verifying',
  'paid',
];

export const DEFAULT_PROCESSING_STATUS: OrderProcessingStatus = 'partial_ready';
export const DEFAULT_PAYMENT_STATUS: PaymentStatus = 'unpaid';

export const SCENARIO_ORDER: OrderProcessingStatus[] = [
  'received',
  'partial_ready',
  'clarification_needed',
  'awaiting_confirmation',
  'fulfillment',
  'completed',
];

export const ORDER_SCENARIOS: Record<OrderProcessingStatus, OrderScenario> = {
  received: {
    id: 'received',
    label: 'Принята в обработку',
    shortLabel: 'Принята',
    stepIndex: 0,
    stepState: 'active',
    tone: 'neutral',
    defaultPaymentStatus: 'not_issued',
    headline: 'Заявка получена и стоит в очереди на подбор',
    currentExplanation:
      'Все 10 позиций из вашей заявки зафиксированы в системе. Менеджер ещё не начал подбор предложений поставщиков.',
    nextStepExplanation:
      'После проверки наличия и цен появятся названия товаров поставщика, сроки отгрузки и предварительный счёт.',
    buyerActionRequired: 'none',
    buyerActionLabel: 'Действий не требуется',
    buyerActionDescription: 'Ожидайте обновления статуса от менеджера.',
    invoiceAvailable: false,
    invoiceCaption: 'Счёт появится после подбора товаров и расчёта стоимости.',
    hasSyntheticItem10: false,
    summaryNote:
      'Сумма пока не рассчитана — цены станут известны после подбора поставщиков.',
    allowedTransitions: ['partial_ready', 'clarification_needed'],
    history: [
      {
        id: 'rec-1',
        timeLabel: 'Этап 1',
        title: 'Заявка №853933 принята в систему',
        detail: 'Загружен перечень из 10 товарных позиций и реквизиты плательщика.',
        tone: 'accent',
      },
    ],
  },

  partial_ready: {
    id: 'partial_ready',
    label: 'Частично подобрана',
    shortLabel: 'Частично подобрана',
    stepIndex: 1,
    stepState: 'active',
    tone: 'warn',
    defaultPaymentStatus: 'unpaid',
    headline: 'Подобрано 9 из 10 позиций — 1 позиция ожидает ответа поставщика',
    currentExplanation:
      'По 9 позициям готовы предложения, цены и сроки отгрузки. Также сформирован учебный счёт DEMO-853933 на эти 9 позиций. По позиции №10 «Тройник DN160/110 45°» менеджер ещё подбирает предложение.',
    nextStepExplanation:
      'Когда поступит цена по позиции №10, сумма обновится и заявка перейдёт на финальное согласование перед отгрузкой.',
    buyerActionRequired: 'optional',
    buyerActionLabel: 'Действие не обязательно',
    buyerActionDescription:
      'Можно уже скачать предварительный счёт DEMO-853933 на 9 позиций или дождаться расценки №10.',
    invoiceAvailable: true,
    invoiceCaption: 'Учебный PDF включает только 9 подобранных позиций (131 786,00 ₽).',
    hasSyntheticItem10: false,
    summaryNote:
      'Итог рассчитан только по 9 подобранным позициям. Позиция №10 («Тройник DN160/110 45°», 4 шт.) не включена в сумму и счёт — после её подбора итоговая стоимость изменится.',
    allowedTransitions: ['clarification_needed', 'awaiting_confirmation'],
    history: [
      {
        id: 'part-3',
        timeLabel: 'Сейчас',
        title: 'Позиция №10 ожидает подбора',
        detail: 'Запрошены наличие и цена на «Тройник DN160/110 45°», 4 шт.',
        tone: 'warn',
      },
      {
        id: 'part-2',
        timeLabel: 'Этап 2',
        title: 'Сформирован счёт DEMO-853933 на 9 позиций',
        detail: 'Сумма по подобранным строкам — 131 786,00 ₽. Статус оплаты ведётся отдельно.',
        tone: 'ok',
      },
      {
        id: 'part-1',
        timeLabel: 'Этап 1',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получено 10 позиций от ООО Учебный покупатель.',
        tone: 'neutral',
      },
    ],
  },

  clarification_needed: {
    id: 'clarification_needed',
    label: 'Требуется уточнение',
    shortLabel: 'Нужно уточнение',
    stepIndex: 1,
    stepState: 'paused',
    tone: 'action',
    defaultPaymentStatus: 'unpaid',
    headline: 'Нужно уточнение по позиции №10, чтобы завершить подбор',
    currentExplanation:
      'Первые 9 позиций согласованы и оценены на 131 786,00 ₽. По позиции №10 «Тройник DN160/110 45°» поставщик предложил два исполнения — нужно выбрать подходящее.',
    nextStepExplanation:
      'Сразу после вашего ответа менеджер обновит предложение и итоговый счёт по всем 10 позициям.',
    buyerActionRequired: 'required',
    buyerActionLabel: 'Требуется ваше действие',
    buyerActionDescription: 'Выберите вариант исполнения для позиции №10 ниже.',
    invoiceAvailable: true,
    invoiceCaption: 'Доступен предварительный счёт на 9 позиций (131 786,00 ₽).',
    hasSyntheticItem10: false,
    summaryNote:
      'Сумма указана только по 9 подобранным позициям. После уточнения параметров позиции №10 итог пересчитается.',
    allowedTransitions: ['partial_ready', 'awaiting_confirmation'],
    history: [
      {
        id: 'clar-3',
        timeLabel: 'Сейчас',
        title: 'Запрос уточнения по позиции №10',
        detail: 'Требуется выбрать вариант соединения для «Тройник DN160/110 45°».',
        tone: 'action',
      },
      {
        id: 'clar-2',
        timeLabel: 'Этап 2',
        title: 'Подобрано 9 позиций, выставлен счёт DEMO-853933',
        detail: 'Предварительная сумма — 131 786,00 ₽.',
        tone: 'ok',
      },
      {
        id: 'clar-1',
        timeLabel: 'Этап 1',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получено 10 позиций от ООО Учебный покупатель.',
        tone: 'neutral',
      },
    ],
  },

  awaiting_confirmation: {
    id: 'awaiting_confirmation',
    label: 'Ожидает подтверждения',
    shortLabel: 'Согласование',
    stepIndex: 2,
    stepState: 'active',
    tone: 'accent',
    defaultPaymentStatus: 'unpaid',
    headline: 'Все 10 позиций подобраны — проверьте и подтвердите предложение',
    currentExplanation:
      'Подбор завершён. Проверьте соответствие предложенных товаров вашей заявке, цены и сроки отгрузки (2–3 и 5–7 рабочих дней после оплаты).',
    nextStepExplanation:
      'После подтверждения и поступления оплаты заказ перейдёт в комплектацию на складе.',
    buyerActionRequired: 'required',
    buyerActionLabel: 'Требуется подтверждение',
    buyerActionDescription: 'Согласуйте подобранный состав или запросите замену.',
    invoiceAvailable: true,
    invoiceCaption:
      'Учебный PDF DEMO-853933 по-прежнему содержит 9 исходных позиций (131 786,00 ₽).',
    hasSyntheticItem10: true,
    summaryNote:
      'Демо-режим: для показа финального этапа к 9 позициям из order.json условно добавлена расценка позиции №10 (+6 600,00 ₽).',
    allowedTransitions: ['fulfillment', 'clarification_needed'],
    history: [
      {
        id: 'conf-4',
        timeLabel: 'Сейчас',
        title: 'Подготовлено полное предложение (демо-состояние)',
        detail: 'Позиция №10 условно расценена (+6 600,00 ₽). Ожидаем подтверждение покупателя.',
        tone: 'accent',
      },
      {
        id: 'conf-3',
        timeLabel: 'Этап 2',
        title: 'Подобраны 9 исходных позиций',
        detail: 'Стоимость по order.json — 131 786,00 ₽.',
        tone: 'ok',
      },
      {
        id: 'conf-1',
        timeLabel: 'Этап 1',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получено 10 позиций от ООО Учебный покупатель.',
        tone: 'neutral',
      },
    ],
  },

  fulfillment: {
    id: 'fulfillment',
    label: 'В комплектации / к отгрузке',
    shortLabel: 'Отгрузка',
    stepIndex: 3,
    stepState: 'active',
    tone: 'accent',
    defaultPaymentStatus: 'paid',
    headline: 'Заказ комплектуется и готовится к отгрузке двумя партиями',
    currentExplanation:
      'Состав заявки подтверждён. Склад собирает товары со сроком 2–3 рабочих дня (7 позиций) и ожидает поступления крупногабаритных позиций со сроком 5–7 рабочих дней (3 позиции).',
    nextStepExplanation:
      'Когда заказ будет готов к выдаче или передан перевозчику, статус сменится на «Выполнена».',
    buyerActionRequired: 'none',
    buyerActionLabel: 'Действий не требуется',
    buyerActionDescription: 'Менеджер сообщит, когда партия будет готова к отгрузке.',
    invoiceAvailable: true,
    invoiceCaption:
      'Скачивается исходный учебный PDF DEMO-853933 (9 позиций · 131 786,00 ₽).',
    hasSyntheticItem10: true,
    summaryNote:
      'Демо-режим: сумма включает условную расценку позиции №10 (+6 600,00 ₽). Оплата отображается отдельно от статуса сборки.',
    allowedTransitions: ['completed'],
    history: [
      {
        id: 'ful-4',
        timeLabel: 'Сейчас',
        title: 'Передано на комплектацию',
        detail: 'Первая партия (2–3 раб. дня) в сборке, вторая (5–7 раб. дней) в резерве.',
        tone: 'accent',
      },
      {
        id: 'ful-3',
        timeLabel: 'Этап 3',
        title: 'Предложение согласовано покупателем',
        detail: 'Состав из 10 позиций зафиксирован.',
        tone: 'ok',
      },
      {
        id: 'ful-1',
        timeLabel: 'Этап 1',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получено 10 позиций от ООО Учебный покупатель.',
        tone: 'neutral',
      },
    ],
  },

  completed: {
    id: 'completed',
    label: 'Выполнена',
    shortLabel: 'Выполнена',
    stepIndex: 5,
    stepState: 'done',
    tone: 'ok',
    defaultPaymentStatus: 'paid',
    headline: 'Заказ выполнен — все 10 позиций отгружены',
    currentExplanation:
      'Обработка заявки полностью завершена. Все позиции собраны и отгружены покупателю.',
    nextStepExplanation:
      'При необходимости вы можете сохранить счёт и спецификацию заявки в архив.',
    buyerActionRequired: 'none',
    buyerActionLabel: 'Заказ завершён',
    buyerActionDescription: 'Все этапы пройдены, дополнительных действий не требуется.',
    invoiceAvailable: true,
    invoiceCaption:
      'Скачивается исходный учебный PDF DEMO-853933 (9 позиций · 131 786,00 ₽).',
    hasSyntheticItem10: true,
    summaryNote:
      'Демо-режим: итоговая сумма включает условную расценку позиции №10 (+6 600,00 ₽).',
    allowedTransitions: [],
    history: [
      {
        id: 'done-5',
        timeLabel: 'Сейчас',
        title: 'Заявка выполнена',
        detail: 'Все позиции отгружены покупателю (демо-состояние).',
        tone: 'ok',
      },
      {
        id: 'done-4',
        timeLabel: 'Этап 4',
        title: 'Комплектация завершена',
        detail: 'Обе партии по срокам 2–3 и 5–7 раб. дней готовы.',
        tone: 'ok',
      },
      {
        id: 'done-3',
        timeLabel: 'Этап 3',
        title: 'Предложение согласовано',
        detail: 'Состав зафиксирован, оплата отмечена отдельно.',
        tone: 'ok',
      },
      {
        id: 'done-1',
        timeLabel: 'Этап 1',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получено 10 позиций от ООО Учебный покупатель.',
        tone: 'neutral',
      },
    ],
  },
};

export function isValidProcessingStatus(value: string | null): value is OrderProcessingStatus {
  return Boolean(value && value in ORDER_SCENARIOS);
}

export function isValidPaymentStatus(value: string | null): value is PaymentStatus {
  return Boolean(value && value in PAYMENT_STATUS_META);
}

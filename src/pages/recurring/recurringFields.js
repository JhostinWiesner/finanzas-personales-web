import { RECURRING_FREQUENCIES, RECURRING_STATUSES } from '../../constants/domainCodes';
import { todayInBogota } from '../../utils/format';
import {
  AMOUNT_FIELD, catalogFields, categoryTypeOf, codeOptions, DATE_FIELD, DESCRIPTION_FIELD, RECEIPT_FIELD,
} from '../transactions/transactionFields';

const OCCURRENCE = { name: 'occurrence', label: 'Ocurrencia programada', type: 'date', required: true };
export const CONFIRM_FIELDS = [AMOUNT_FIELD, DATE_FIELD, OCCURRENCE, DESCRIPTION_FIELD, RECEIPT_FIELD];

export function recurringFields(accounts, categories, row) {
  const fields = [
    ...catalogFields(accounts, categories, row?.financialAccountId),
    { name: 'name', label: 'Nombre', required: true },
    DESCRIPTION_FIELD,
    AMOUNT_FIELD,
    { name: 'frequency', label: 'Frecuencia', options: codeOptions(RECURRING_FREQUENCIES), required: true },
    // cutoffDate no se pide: en el backend es solo informativa (no tiene reglas ni cambia al confirmar).
    { name: 'nextDate', label: 'Próximo cobro', type: 'date', required: true },
  ];
  if (row) {
    fields.push({ name: 'status', label: 'Estado', options: codeOptions(RECURRING_STATUSES), required: true });
  }
  return fields;
}

export function recurringValues(row, categories = []) {
  const defaults = {
    financialAccountId: '',
    categoryId: '',
    name: '',
    description: '',
    amount: '',
    frequency: 'M',
    cutoffDate: '',
    nextDate: todayInBogota(),
    categoryType: categoryTypeOf(categories, row),
  };
  if (!row) {
    return defaults;
  }
  Object.keys(defaults).forEach((key) => {
    defaults[key] = row[key] ?? defaults[key];
  });
  return { ...defaults, status: row.status };
}
export function recurringBody(values) {
  const { categoryType, ...rest } = values;
  return {
    ...rest,
    financialAccountId: Number(values.financialAccountId) || null,
    categoryId: Number(values.categoryId) || null,
    name: values.name.trim(),
    description: values.description.trim() || null,
    amount: values.amount === '' ? null : Number(values.amount),
    // Al crear, la fecha informativa toma el primer cobro; al editar se conserva la que ya tenía.
    cutoffDate: values.cutoffDate || values.nextDate || null,
    nextDate: values.nextDate || null,
  };
}

export function confirmValues(row) {
  return { amount: row.amount, date: todayInBogota(), occurrence: row.nextDate, description: row.description ?? '', receiptImage: '' };
}

export function confirmBody(values) {
  return {
    ...values,
    amount: values.amount === '' ? null : Number(values.amount),
    date: values.date || null,
    occurrence: values.occurrence || null,
    description: values.description.trim() || null,
    receiptImage: values.receiptImage.trim() || null,
  };
}

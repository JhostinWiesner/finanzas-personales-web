import { todayInBogota } from '../../utils/format';

// Responsable: Persona B.
export const toOptions = (items) => items.map(({ id, name }) => ({ value: id, label: name }));
export const codeOptions = (codes) => Object.entries(codes).map(([value, { label }]) => ({ value, label }));

export function accountOptions(accounts, selectedId) {
  return toOptions(accounts.filter((account) => account.status === 'A' || account.id === selectedId));
}

// Opciones de categoría con su tipo (I/G), para que el formulario las filtre por Gasto / Ingreso.
const categoryOptions = (categories) => categories.map(({ id, name, type }) => ({ value: id, label: name, type }));

export function catalogFields(accounts, categories, selectedId) {
  return [
    TYPE_FIELD,
    { name: 'financialAccountId', label: 'Cuenta', required: true, options: accountOptions(accounts, selectedId) },
    { name: 'categoryId', label: 'Categoría', required: true, options: categoryOptions(categories), byType: true },
  ];
}

// Tipo inicial: el de la categoría que ya tiene la fila; si no, Gasto.
export function categoryTypeOf(categories, row) {
  return row?.categoryType ?? categories.find((category) => category.id === row?.categoryId)?.type ?? 'G';
}

export const TYPE_FIELD = { name: 'categoryType', kind: 'categoryType' };
export const AMOUNT_FIELD = { name: 'amount', label: 'Monto', type: 'money', required: true };
export const DATE_FIELD = { name: 'date', label: 'Fecha', type: 'date', required: true };
export const DESCRIPTION_FIELD = { name: 'description', label: 'Descripción' };
export const RECEIPT_FIELD = { name: 'receiptImage', label: 'Referencia del comprobante' };

export function transactionValues(row = {}) {
  return {
    financialAccountId: row.financialAccountId ?? '',
    categoryId: row.categoryId ?? '',
    amount: row.amount ?? '',
    date: row.date ?? todayInBogota(),
    description: row.description ?? '',
    receiptImage: row.receiptImage ?? '',
  };
}

export function transactionBody(values) {
  // categoryType solo filtra el formulario: el backend deduce el tipo de la categoría.
  const { categoryType, ...rest } = values;
  return {
    ...rest,
    financialAccountId: Number(values.financialAccountId) || null,
    categoryId: Number(values.categoryId) || null,
    amount: values.amount === '' ? null : Number(values.amount),
    date: values.date || null,
    description: values.description.trim() || null,
    receiptImage: values.receiptImage.trim() || null,
  };
}

import { MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';

import MoneyField from '../../../components/MoneyField';

const SLOT_PROPS_BY_TYPE = {
  date: { inputLabel: { shrink: true } },
};

// Gasto / Ingreso: filtra las categorías y deja vacía la elegida si ya no corresponde.
function CategoryTypeToggle({ form, disabled }) {
  const handleChange = (_event, next) => {
    if (next) {
      form.setValues((prev) => ({ ...prev, categoryType: next, categoryId: '' }));
    }
  };
  return (
    <ToggleButtonGroup exclusive fullWidth value={form.values.categoryType} onChange={handleChange}
      disabled={disabled} aria-label="Tipo de movimiento">
      <ToggleButton value="G" color="error">Gasto</ToggleButton>
      <ToggleButton value="I" color="success">Ingreso</ToggleButton>
    </ToggleButtonGroup>
  );
}

function visibleOptions(field, values) {
  return field.byType ? field.options.filter((option) => option.type === values.categoryType) : field.options;
}

function FieldControl({ field, form, disabled }) {
  const { name, label, type, options, required, kind } = field;
  if (kind === 'categoryType') {
    return <CategoryTypeToggle form={form} disabled={disabled} />;
  }
  const common = {
    name, label, required, disabled,
    value: form.values[name] ?? '',
    onChange: form.handleChange,
    error: Boolean(form.errors[name]),
    helperText: form.errors[name],
  };
  if (type === 'money') {
    return <MoneyField {...common} />;
  }
  return (
    <TextField {...common} type={type} select={Boolean(options)} slotProps={SLOT_PROPS_BY_TYPE[type]}>
      {options ? visibleOptions(field, form.values).map(({ value, label: optionLabel }) => (
        <MenuItem key={value} value={value}>{optionLabel}</MenuItem>
      )) : null}
    </TextField>
  );
}

// Responsable: Persona B.
export default function FinanceFields({ fields, form, disabled }) {
  return (
    <Stack spacing={2}>
      {fields.map((field) => <FieldControl key={field.name} field={field} form={form} disabled={disabled} />)}
    </Stack>
  );
}
